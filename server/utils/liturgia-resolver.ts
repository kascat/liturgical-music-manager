/**
 * Resolve a liturgia de uma data a partir do banco (DiaConteudo + DiasLiturgicos + Calendario).
 * Regras: próprio do dia > Comum (categorias) > herança féria→domingo (só antífonas/orações).
 */
import { prisma } from './prisma'
import { gerarCalendarioAno, obterQueryDiaLiturgico } from './liturgical-calendar'
import { anoLiturgico, anoParImpar } from '../../utils/liturgia'
import {
  comumPadrao,
  compararSlot,
  nomeCurto,
  parseArray,
  slotKey,
  substituirNome,
} from './liturgia-motor'

type Dia = {
  slug: string
  nome: string
  tipo: string | null
  semanaSlug: string | null
  diaSemana: number | null
  tempo: string | null
  ordemDestaque: number
  cor: string | null
  categorias: string
  nomeLiturgicoCurto: string | null
}

type Conteudo = {
  id: number
  diaSlug: string
  slot: string
  tipo: string
  ordem: number
  opcao: number
  variante: string
  uso: string
  forma: string
  contextoTempo: string
  ciclo: string
  ferial: string
  referencia: string | null
  titulo: string | null
  refrao: string | null
  texto: string | null
  textoLatim: string | null
  fonte: string | null
  observacao: string | null
}

export type ItemLiturgiaResolvido = Conteudo & {
  diaSlug: string
  diaNome: string
  origem: 'proprio' | 'comum' | 'domingo' | 'principal' | 'ferial' | 'ad_libitum'
  fonte_reaproveitada_slug: string | null
  textoOriginal?: string | null
}

const FALLBACK_TIPOS = new Set([
  'antifona_entrada',
  'coleta',
  'antifona_ofertorio',
  'sobre_oferendas',
  'antifona_comunhao',
  'apos_comunhao',
  'oracao',
])

function filtrarDimensao(itens: Conteudo[], ciclo: string, ferial: string, tempo: string): Conteudo[] {
  return itens.filter((i) => {
    if (i.ciclo !== '*' && i.ciclo !== ciclo) return false
    if (i.ferial !== '*' && i.ferial !== ferial) return false
    if (i.contextoTempo && i.contextoTempo !== tempo) return false
    return true
  })
}

function unicoPorContexto(itens: Conteudo[], tempo: string): Conteudo[] {
  if (tempo !== 'pascal') return itens.filter((i) => !i.contextoTempo)
  const chaveSemCtx = (i: Conteudo) => [i.slot, i.variante, i.ordem, i.opcao, i.forma].join('|')
  const grupos = new Map<string, Conteudo[]>()
  for (const i of itens) {
    const k = chaveSemCtx(i)
    const arr = grupos.get(k) || []
    arr.push(i)
    grupos.set(k, arr)
  }
  const out: Conteudo[] = []
  for (const arr of grupos.values()) {
    const pascal = arr.filter((i) => i.contextoTempo === 'pascal')
    out.push(...(pascal.length ? pascal : arr.filter((i) => !i.contextoTempo)))
  }
  return out
}

async function carregarConteudo(dia: Dia, ciclo: string, ferial: string, tempo: string): Promise<Conteudo[]> {
  const brutos = (await prisma.diaConteudo.findMany({ where: { diaSlug: dia.slug } })) as unknown as Conteudo[]
  return unicoPorContexto(filtrarDimensao(brutos, ciclo, ferial, tempo), tempo)
}

async function carregarComum(
  dia: Dia,
  usarComum: string | undefined,
  ciclo: string,
  ferial: string,
  tempo: string
): Promise<{ slug: string | null; itens: Conteudo[]; outros: string[] }> {
  const cats = parseArray(dia.categorias)
  if (!cats.length) return { slug: null, itens: [], outros: [] }
  const slug =
    usarComum && cats.includes(usarComum) ? usarComum : comumPadrao(cats)
  const outros = cats.filter((c) => c !== slug)
  if (!slug) return { slug: null, itens: [], outros }
  const comum = await prisma.diasLiturgicos.findUnique({ where: { slug } })
  if (!comum || comum.tipo !== 'comum') return { slug: null, itens: [], outros }
  const itens = await carregarConteudo(comum as unknown as Dia, ciclo, ferial, tempo)
  return { slug, itens, outros }
}

async function carregarDomingo(dia: Dia, ciclo: string, ferial: string, tempo: string): Promise<{ slug: string | null; itens: Conteudo[] }> {
  if (parseArray(dia.categorias).length) return { slug: null, itens: [] }
  if (dia.tempo !== 'tempo_comum' || dia.diaSemana === 0 || !dia.semanaSlug) return { slug: null, itens: [] }
  const domingo = await prisma.diasLiturgicos.findFirst({
    where: { semanaSlug: dia.semanaSlug, diaSemana: 0, tipo: { not: 'comum' } },
  })
  if (!domingo) return { slug: null, itens: [] }
  const itens = await carregarConteudo(domingo as unknown as Dia, ciclo, ferial, tempo)
  return { slug: domingo.slug, itens }
}

async function carregarAdLibitum(dia: Dia, ciclo: string, ferial: string, tempo: string): Promise<ItemLiturgiaResolvido[]> {
  const comum = await prisma.diasLiturgicos.findFirst({ where: { slug: 'comum-geral-tempo-comum', tipo: 'comum' } })
  if (!comum) return []
  const itens = await carregarConteudo(comum as unknown as Dia, ciclo, ferial, tempo)
  return itens
    .filter((i) => FALLBACK_TIPOS.has(i.tipo) || i.uso === 'ad_libitum')
    .map((i) => ({
      ...i,
      diaSlug: comum.slug,
      diaNome: comum.nome,
      origem: 'ad_libitum' as const,
      fonte_reaproveitada_slug: comum.slug,
      texto: i.texto ? substituirNome(i.texto, dia.nome) : i.texto,
      textoOriginal: i.texto,
    }))
}

export async function obterLiturgiaPorData(
  data: string,
  opts: { dia?: string; usarComum?: string } = {}
) {
  const ano = Number(data.slice(0, 4))
  const existe = await prisma.calendario.count({ where: { ano } })
  if (existe === 0) await gerarCalendarioAno(ano)

  const ciclo = anoLiturgico(data)
  const ferial = anoParImpar(data) === 'Par' ? 'II' : 'I'
  const q = obterQueryDiaLiturgico(data)
  const tempo = q.tempo

  const doDia = await prisma.calendario.findMany({
    where: { data },
    include: { diaLiturgico: true },
    orderBy: { diaLiturgico: { ordemDestaque: 'desc' } },
  })
  let dias = doDia.map((c) => c.diaLiturgico as unknown as Dia).filter((d) => d.tipo !== 'comum')
  if (!dias.length) {
    const dia = await prisma.diasLiturgicos.findUnique({ where: { slug: opts.dia || '' } })
    if (dia && dia.tipo !== 'comum') dias = [dia as unknown as Dia]
  }

  // Dia de maior prioridade da data (título) e dia selecionado (pode ser outro)
  const principalReal: Dia | null = dias[0] || null
  let selecionado: Dia | null = opts.dia ? dias.find((d) => d.slug === opts.dia) || null : principalReal
  if (!selecionado && opts.dia) {
    const dia = await prisma.diasLiturgicos.findUnique({ where: { slug: opts.dia } })
    if (dia && dia.tipo !== 'comum') selecionado = dia as unknown as Dia
  }
  if (!selecionado) {
    return {
      data,
      ciclo,
      ferial,
      tempo,
      diaPrincipal: null,
      principal: null,
      principalNome: null,
      dimensoes: { ciclo: false, ferial: false },
      dias: [],
      mesclado: [],
      alternativas: { outrosComuns: [], adLibitum: [] },
    }
  }

  const modo = opts.dia ? 'proprio' : 'dia'
  const proprio = await carregarConteudo(selecionado, ciclo, ferial, tempo)
  const comum = await carregarComum(selecionado, opts.usarComum, ciclo, ferial, tempo)
  const domingo = await carregarDomingo(selecionado, ciclo, ferial, tempo)
  const adLibitum = await carregarAdLibitum(selecionado, ciclo, ferial, tempo)

  const map = new Map<string, ItemLiturgiaResolvido>()
  for (const i of proprio) {
    map.set(slotKey(i), {
      ...i,
      diaSlug: selecionado.slug,
      diaNome: selecionado.nome,
      origem: 'proprio',
      fonte_reaproveitada_slug: null,
    })
  }
  const aplicar = (
    itens: Conteudo[],
    origem: 'comum' | 'domingo' | 'principal' | 'ferial',
    slug: string,
    somenteFallback: boolean,
    alvo: Dia = selecionado!
  ) => {
    for (const i of itens) {
      if (somenteFallback && !FALLBACK_TIPOS.has(i.tipo)) continue
      // Fallback (Comum/domingo) só entra se o dia selecionado não tiver NENHUM item
      // próprio daquele slot. Assim um santo com antífonas/orações próprias não recebe
      // também as do Comum (evita duplicar Missal/Gradual/opções).
      if (somenteFallback && [...map.values()].some((v) => v.slot === i.slot && v.origem === 'proprio')) continue
      const k = slotKey(i)
      if (map.has(k)) continue
      map.set(k, {
        ...i,
        diaSlug: alvo.slug,
        diaNome: alvo.nome,
        origem,
        fonte_reaproveitada_slug: slug,
        texto:
          origem === 'principal' || origem === 'ferial'
            ? i.texto
            : i.texto
              ? substituirNome(i.texto, alvo.nomeLiturgicoCurto || alvo.nome)
              : i.texto,
        textoOriginal: i.texto,
      })
    }
  }
  if (comum.slug) aplicar(comum.itens, 'comum', comum.slug, true)
  if (domingo.slug) aplicar(domingo.itens, 'domingo', domingo.slug, true)

  // Modo "dia" (primeiro item do seletor): reproduz a Missa do dia.
  // Quando o dia principal é uma memória obrigatória e existe uma féria na mesma data,
  // as antífonas/orações vêm do dia principal (próprio/Comum) e as leituras/salmo/
  // aclamação/evangelho vêm da féria — como o Pocket Terço faz. Para solenidade/festa/
  // domingo, tudo vem do principal. O modo "próprio" (quando o usuário escolhe um dia)
  // não faz essa mistura.
  const ehLeitura = (slot: string) => slot === 'primeira_leitura' || slot === 'segunda_leitura' || slot.startsWith('salmo_') || slot === 'aclamacao' || slot === 'evangelho'
  const ferialReal = dias.find((d) => d.tipo === 'estrutural' && d.diaSemana !== null && d.diaSemana > 0) || null
  const principalMemorial = !!principalReal && /mem[oó]ria/i.test(principalReal.grau || '') && !/facultativa/i.test(principalReal.grau || '')
  const misturarLeituras = modo === 'dia' && !!ferialReal && principalMemorial && selecionado.slug !== ferialReal.slug
  if (misturarLeituras && ferialReal) {
    const leiturasFeriais = (await carregarConteudo(ferialReal, ciclo, ferial, tempo)).filter((i) => ehLeitura(i.slot))
    const slotsFeriais = new Set(leiturasFeriais.map((i) => i.slot))
    for (const [k, v] of [...map.entries()]) {
      if (ehLeitura(v.slot) && slotsFeriais.has(v.slot)) map.delete(k)
    }
    aplicar(leiturasFeriais, 'ferial', ferialReal.slug, false, ferialReal)
  }

  const mesclado = [...map.values()].sort(compararSlot)
  const contagens = await prisma.diaConteudo.groupBy({
    by: ['diaSlug'],
    where: { diaSlug: { in: dias.map((d) => d.slug) } },
    _count: { _all: true },
  })
  const qtdConteudo = new Map(contagens.map((c) => [c.diaSlug, c._count._all]))
  const dimensoes = {
    ciclo: mesclado.some((i) => i.ciclo !== '*'),
    ferial: mesclado.some((i) => i.ferial !== '*'),
  }
  if (!dimensoes.ciclo && !dimensoes.ferial && principalReal) {
    if (principalReal.diaSemana === 0) dimensoes.ciclo = true
    else if (principalReal.tipo === 'estrutural' && principalReal.diaSemana !== null) dimensoes.ferial = true
  }

  return {
    data,
    ciclo,
    ferial,
    tempo,
    modo,
    diaPrincipal: selecionado.slug,
    principal: principalReal?.slug || null,
    principalNome: principalReal?.nome || null,
    mistura: misturarLeituras && ferialReal
      ? { leiturasSlug: ferialReal.slug, leiturasNome: ferialReal.nome }
      : null,
    dimensoes,
    dias: dias.map((d) => ({
      slug: d.slug,
      nome: d.nome,
      tipo: d.tipo,
      ordemDestaque: d.ordemDestaque,
      cor: d.cor,
      categorias: parseArray(d.categorias),
      comumPadrao: comumPadrao(parseArray(d.categorias)),
      nomeCurto: nomeCurto(d.nome),
      itens: qtdConteudo.get(d.slug) || 0,
    })),
    mesclado,
    alternativas: {
      outrosComuns: comum.outros,
      adLibitum,
    },
  }
}
