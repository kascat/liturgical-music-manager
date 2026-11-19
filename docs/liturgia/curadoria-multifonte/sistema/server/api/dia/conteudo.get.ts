import { prisma } from '~/server/utils/prisma'
import { anoLiturgico, anoParImpar } from '~/utils/liturgia'
import {
  comumPadrao,
  SLOTS_FALLBACK,
  slotKey,
  comparar,
  substituirNome,
  parseArr,
} from '~/server/utils/liturgia-motor'

// Motor de conteúdo da tela do dia.
//
// Query:
//   data=YYYY-MM-DD  (obrigatório)
//   dia=<slug>       (opcional) resolve a liturgia DESTE dia litúrgico da data (com suas
//                    heranças/fallbacks), em vez do merge por prioridade.
//   usarComum=<slug> (opcional) força outro Comum para o dia (validado em `categorias`).
//
// Regras: I (féria→domingo), II (santo→Comum), III (leituras ferais).
// Ver `server/utils/liturgia-motor.ts` e docs/liturgia/arquitetura-conteudo-liturgico.md §4.
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const data = String(q.data || '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
  }
  const usarComum = String(q.usarComum || '')
  const diaParam = String(q.dia || '')

  const ciclo = anoLiturgico(data)
  const paridade = anoParImpar(data) === 'Par' ? 'II' : 'I'

  const entradas = await prisma.calendario.findMany({
    where: { data },
    select: {
      diaLiturgico: {
        select: {
          id: true,
          slug: true,
          nome: true,
          grau: true,
          ordemDestaque: true,
          cor: true,
          tipo: true,
          tempo: true,
          diaSemana: true,
          semanaSlug: true,
          categorias: true,
          conteudos: true,
        },
      },
    },
  })
  const diasRaw = entradas.map((e) => e.diaLiturgico).sort((a, b) => b.ordemDestaque - a.ordemDestaque)

  // Filtra por ciclo/ferial e dedup por `slot|variante|ordem` (específico > universal).
  const filtrar = (conteudos: any[]) => {
    const mapa = new Map<string, any>()
    for (const c of conteudos) {
      const okCiclo = c.ciclo === '*' || c.ciclo === ciclo
      const okFerial = c.ferial === '*' || c.ferial === paridade
      if (!okCiclo || !okFerial) continue
      const k = `${slotKey(c)}|${c.variante}|${c.ordem}|${c.opcao}`
      const atual = mapa.get(k)
      const maisEspecifico =
        !atual || (atual.ciclo === '*' && c.ciclo !== '*') || (atual.ferial === '*' && c.ferial !== '*')
      if (maisEspecifico) mapa.set(k, c)
    }
    return [...mapa.values()].sort(comparar)
  }

  const cache = new Map<string, any[]>()
  const conteudosDoSlug = async (slug: string): Promise<any[]> => {
    if (cache.has(slug)) return cache.get(slug)!
    const d = await prisma.diasLiturgicos.findUnique({ where: { slug }, select: { conteudos: true } })
    const itens = d ? filtrar(d.conteudos as any[]) : []
    cache.set(slug, itens)
    return itens
  }

  // Resolve um dia aplicando as heranças (Regra I/II) nos slots de antífonas/orações.
  const resolverDia = async (dia: any) => {
    const itens = filtrar(dia.conteudos)
    // Herança por `slot|variante`: permite ter o **gradual próprio** da féria e **herdar** o
    // missal do domingo (e vice-versa), sem que um anule o outro.
    const tem = new Set(itens.map((c) => `${slotKey(c)}|${c.variante}`))
    const cats = parseArr(dia.categorias)

    let fonteSlug = ''
    let origem = ''
    let fallback: any[] = []
    if (cats.length) {
      const alvo = (usarComum && cats.includes(usarComum)) ? usarComum : comumPadrao(cats)
      if (alvo) { fallback = await conteudosDoSlug(alvo); fonteSlug = alvo; origem = 'comum' }
    } else if (
      dia.tipo === 'estrutural' && dia.tempo === 'tempo_comum' &&
      dia.diaSemana != null && dia.diaSemana >= 1 && dia.diaSemana <= 6 && dia.semanaSlug
    ) {
      const m = String(dia.semanaSlug).match(/^tempo-comum-(\d+)$/)
      if (m) { const dom = `tc-s${m[1]}-dom`; fallback = await conteudosDoSlug(dom); fonteSlug = dom; origem = 'domingo' }
    }

    for (const f of fallback) {
      const s = slotKey(f)
      const k = `${s}|${f.variante}`
      if (SLOTS_FALLBACK.has(s) && !tem.has(k)) {
        itens.push({ ...f, origem, fonte_reaproveitada_slug: fonteSlug })
        tem.add(k)
      }
    }
    return { dia, itens }
  }

  const limpar = (c: any) => ({
    id: c.id,
    tipo: c.tipo,
    ordem: c.ordem,
    opcao: c.opcao || 0,
    variante: c.variante,
    uso: c.uso || '',
    slot: c.slot || '',
    referencia: c.referencia,
    titulo: c.titulo,
    refrao: c.refrao,
    texto: c.texto,
    textoLatim: c.textoLatim,
    origem: c.origem || '',
    fonte_reaproveitada_slug: c.fonte_reaproveitada_slug || '',
  })
  const saidaItem = (c: any, dia: any) => {
    const daComum = c.origem === 'comum'
    return {
      ...limpar({
        ...c,
        texto: daComum ? substituirNome(c.texto, dia.nome) : c.texto,
        textoLatim: daComum ? substituirNome(c.textoLatim, dia.nome) : c.textoLatim,
      }),
      diaId: dia.id,
      diaNome: dia.nome,
      diaOrdemDestaque: dia.ordemDestaque,
    }
  }

  const diasResolvidos: { dia: any; itens: any[] }[] = []
  for (const d of diasRaw) diasResolvidos.push(await resolverDia(d))

  let mesclado: any[] = []
  if (diaParam) {
    const alvo = diasResolvidos.find((x) => x.dia.slug === diaParam)
    if (!alvo) throw createError({ statusCode: 404, statusMessage: 'Dia litúrgico não encontrado nesta data.' })
    mesclado = alvo.itens.map((c) => saidaItem(c, alvo.dia))
  } else {
    // Merge por prioridade: para cada `slot`, vence o dia de maior `ordemDestaque` que o tenha.
    const vencedorPorSlot = new Map<string, { dia: any; itens: any[] }>()
    for (const { dia, itens } of diasResolvidos) {
      const porSlot = new Map<string, any[]>()
      for (const c of itens) {
        const s = slotKey(c)
        if (!porSlot.has(s)) porSlot.set(s, [])
        porSlot.get(s)!.push(c)
      }
      for (const [s, arr] of porSlot) if (!vencedorPorSlot.has(s)) vencedorPorSlot.set(s, { dia, itens: arr })
    }
    for (const { dia, itens } of vencedorPorSlot.values()) for (const c of itens) mesclado.push(saidaItem(c, dia))
  }
  mesclado.sort(comparar)

  // Opções alternativas: ad libitum gerais + outros Comuns do(s) dia(s) em foco.
  const diasFoco = diaParam ? diasResolvidos.filter((x) => x.dia.slug === diaParam) : diasResolvidos
  const alternativas: any[] = []
  for (const g of await conteudosDoSlug('comum-geral-tempo-comum')) {
    alternativas.push({ ...limpar(g), origem: 'ad_libitum', fonte_reaproveitada_slug: '' })
  }
  for (const { dia } of diasFoco) {
    const cats = parseArr(dia.categorias)
    if (!cats.length) continue
    const padrao = comumPadrao(cats)
    for (const c of cats) {
      if (c === padrao) continue
      for (const it of await conteudosDoSlug(c)) {
        alternativas.push({
          ...limpar(it),
          texto: substituirNome(it.texto, dia.nome),
          textoLatim: substituirNome(it.textoLatim, dia.nome),
          origem: 'comum',
          fonte_reaproveitada_slug: c,
          diaNome: dia.nome,
        })
      }
    }
  }

  return {
    data,
    ciclo,
    ferial: anoParImpar(data),
    dias: diasRaw.map((d) => ({
      id: d.id,
      slug: d.slug,
      nome: d.nome,
      grau: d.grau,
      ordemDestaque: d.ordemDestaque,
      cor: d.cor,
      categorias: parseArr(d.categorias),
    })),
    mesclado,
    alternativas,
  }
})
