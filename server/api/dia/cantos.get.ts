import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico, gerarCalendarioAno } from '~/server/utils/liturgical-calendar'
import { MOMENTOS as ORDEM_MOMENTOS, corEfetiva, semanaLabel } from '~/constants/liturgia'
import {
  anoLiturgico,
  anoParImpar,
  anosPermitem,
  paridadesPermitem,
  formatarRestricaoAnos,
} from '~/utils/liturgia'
import {
  MOMENTO_GLORIA,
  MOMENTO_CREIO,
  diaPermiteMomento,
  type ContextoDia,
} from '~/server/utils/regras-cantos-dia'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const data = String(query.data || '')

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
  }

  const ano = Number(data.split('-')[0])
  const existeAno = await prisma.calendario.count({ where: { ano } })
  if (existeAno === 0) await gerarCalendarioAno(ano)

  const q = obterQueryDiaLiturgico(data)

  // Buscar dias da data com seleção mínima + nome da semana
  const entradas = await prisma.calendario.findMany({
    where: { data },
    select: {
      diaLiturgico: {
        select: {
          id: true,
          slug: true,
          nome: true,
          imagemUrl: true,
          ordemDestaque: true,
          diaSemana: true,
          dataFixa: true,
          grau: true,
          cor: true,
          semanaSlug: true,
          categorias: true,
          cantos: {
            select: {
              anos: true,
              paridades: true,
              canto: {
                select: {
                  id: true,
                  nome: true,
                  artistas: true,
                  fonteBiblica: true,
                  momentos: true,
                  sugestao: true,
                  naoListar: true,
                  links: {
                    where: { tipo: { in: ['Audio', 'Video'] } },
                    select: { id: true, url: true, tipo: true, descricao: true, exibirVisualizacao: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  })

  const diasRaw = entradas.map((e) => e.diaLiturgico)

  // Ano litúrgico (A/B/C) e paridade do ano civil da data —
  // usados para filtrar os vínculos canto×dia.
  const anoData = anoLiturgico(data)
  const paridadeData = anoParImpar(data)

  // Regra de Glória/Creio: tempo/semana vêm do motor (mais confiáveis que o
  // registro do dia); grau vem do cadastro do dia. A data permite se qualquer
  // um dos dias associados permitir.
  const contextosDia: ContextoDia[] = diasRaw.map((d: any) => ({
    diaSemana: d.diaSemana,
    grau: d.grau,
    tempo: q.tempo,
    semanaNumero: q.semanaNumero,
    dataFixaMM_DD: q.dataFixaMM_DD,
  }))
  const permiteGloria = diaPermiteMomento(MOMENTO_GLORIA, contextosDia)
  const permiteCreio = diaPermiteMomento(MOMENTO_CREIO, contextosDia)

  const parseArray = (json: string | null | undefined) => {
    if (!json) return [] as string[]
    try { return JSON.parse(json) } catch { return [] as string[] }
  }

  // Buscar cantos das semanas relacionadas em um único roundtrip.
  // `Canto.semanas` é um array JSON de slugs; filtra por token contendo as semanas
  // dos dias da data e agrupa em memória por semana.
  const semanaSlugs = Array.from(new Set(diasRaw.map((d: any) => d.semanaSlug).filter(Boolean))) as string[]
  const cantosPorSemana: Record<string, { semanaNome: string; itens: any[] }> = {}
  if (semanaSlugs.length) {
    const possiveis = await prisma.canto.findMany({
      where: { naoListar: false, OR: semanaSlugs.map((s) => ({ semanas: { contains: `"${s}"` } })) },
      select: {
        id: true,
        nome: true,
        artistas: true,
        fonteBiblica: true,
        momentos: true,
        sugestao: true,
        semanas: true,
        links: {
          where: { tipo: { in: ['Audio', 'Video'] } },
          select: { id: true, url: true, tipo: true, descricao: true, exibirVisualizacao: true },
        },
      },
    })
    for (const canto of possiveis) {
      const doCanto: string[] = parseArray(canto.semanas)
      for (const slug of semanaSlugs) {
        if (!doCanto.includes(slug)) continue
        if (!cantosPorSemana[slug]) cantosPorSemana[slug] = { semanaNome: semanaLabel(slug), itens: [] }
        cantosPorSemana[slug].itens.push({ canto })
      }
    }
  }

  // Cantos genéricos do tempo
  const tokenTempo = `"${q.tempo}"`
  const cantosGenericos = await prisma.canto.findMany({
    where: { naoListar: false, genericoTempos: { contains: tokenTempo } },
    select: {
      id: true,
      nome: true,
      artistas: true,
      fonteBiblica: true,
      momentos: true,
      sugestao: true,
      links: {
        where: { tipo: { in: ['Audio', 'Video'] } },
        select: { id: true, url: true, tipo: true, descricao: true, exibirVisualizacao: true },
      },
    },
  })

  // Cantos dos Comuns (dias sintéticos) referenciados por `categorias`
  const commonSlugs = Array.from(
    new Set(diasRaw.flatMap((d: any) => parseArray(d.categorias)).filter(Boolean))
  ) as string[]
  const comunsRaw = commonSlugs.length
    ? await prisma.diasLiturgicos.findMany({
        where: { slug: { in: commonSlugs }, tipo: 'comum' },
        select: {
          id: true,
          slug: true,
          nome: true,
          cantos: {
            select: {
              anos: true,
              paridades: true,
              canto: {
                select: {
                  id: true,
                  nome: true,
                  artistas: true,
                  fonteBiblica: true,
                  momentos: true,
                  sugestao: true,
                  naoListar: true,
                  links: {
                    where: { tipo: { in: ['Audio', 'Video'] } },
                    select: { id: true, url: true, tipo: true, descricao: true, exibirVisualizacao: true },
                  },
                },
              },
            },
          },
        },
      })
    : []

  // Cantos ligados a um item de conteúdo (antífona/salmo/etc.)
  const conteudoSlugs = Array.from(new Set([...diasRaw.map((d: any) => d.slug), ...commonSlugs]))
  const cantosConteudo = conteudoSlugs.length
    ? await prisma.cantoConteudo.findMany({
        where: { diaConteudo: { diaSlug: { in: conteudoSlugs } } },
        select: {
          observacao: true,
          diaConteudo: { select: { diaSlug: true, slot: true, titulo: true, tipo: true, ordem: true, ciclo: true, ferial: true } },
          canto: {
            select: {
              id: true,
              nome: true,
              artistas: true,
              fonteBiblica: true,
              momentos: true,
              sugestao: true,
              naoListar: true,
              links: {
                where: { tipo: { in: ['Audio', 'Video'] } },
                select: { id: true, url: true, tipo: true, descricao: true, exibirVisualizacao: true },
              },
            },
          },
        },
      })
    : []

  // Montar dias com campos mínimos + nome da semana
  const dias = diasRaw.map((dia: any) => ({
    id: dia.id,
    nome: dia.nome,
    imagemUrl: dia.imagemUrl,
    ordemDestaque: dia.ordemDestaque,
    diaSemana: dia.diaSemana,
    dataFixa: dia.dataFixa,
    grau: dia.grau,
    cor: corEfetiva(dia.cor, q.tempo, dia.grau),
    categorias: parseArray(dia.categorias),
    semanaSlug: dia.semanaSlug,
    semanaNome: semanaLabel(dia.semanaSlug) || undefined,
    cantos: (dia.cantos || [])
      .filter((c: any) => {
        if (!c.canto || c.canto.naoListar) return false
        const anos: string[] = parseArray(c.anos)
        const paridades: string[] = parseArray(c.paridades)
        // vazio/todos = aparece em todos; caso contrário, filtra pela data.
        return anosPermitem(anos, anoData) && paridadesPermitem(paridades, paridadeData)
      })
      .map((c: any) => ({
        canto: c.canto,
        anos: parseArray(c.anos),
        paridades: parseArray(c.paridades),
      })),
    cantosSemana: dia.semanaSlug ? (cantosPorSemana[dia.semanaSlug]?.itens || []) : [],
  }))

  // Ordenar dias: data fixa primeiro (solenidades)
  const diasOrdenados = [...dias].sort((a, b) => {
    if (a.dataFixa && !b.dataFixa) return -1
    if (!a.dataFixa && b.dataFixa) return 1
    return 0
  })

  // Agrupar por momento com prioridade: 0 = dia/conteúdo, 1 = Comum, 2 = semana, 3 = genérico
  type Item = { canto: any; prioridade: number; tags: string[] }
  const grupos: Record<string, { nome: string; cantos: Item[] }> = {}
  const multiDia = diasOrdenados.length > 1

  const adicionar = (canto: any, prioridade: number, tag?: string) => {
    const momentos: string[] = parseArray(canto.momentos)
    const listaMomentos = momentos.length ? momentos : ['_outros']
    for (const m of listaMomentos) {
      // Glória/Creio: só entram se o dia permitir. Cantos vinculados ao dia
      // (prioridade 0) são exceção e sempre passam.
      if (prioridade > 0) {
        if (m === MOMENTO_GLORIA && !permiteGloria) continue
        if (m === MOMENTO_CREIO && !permiteCreio) continue
      }
      const nome = m === '_outros' ? 'Outros' : m
      if (!grupos[nome]) grupos[nome] = { nome, cantos: [] }
      const existente = grupos[nome].cantos.find((c) => c.canto.id === canto.id)
      if (existente) {
        if (prioridade < existente.prioridade) existente.prioridade = prioridade
        if (tag && !existente.tags.includes(tag)) existente.tags.push(tag)
      } else {
        grupos[nome].cantos.push({ canto, prioridade, tags: tag ? [tag] : [] })
      }
    }
  }

  // 1) Cantos do(s) dia(s)
  for (const dia of diasOrdenados) {
    for (const item of dia.cantos || []) {
      const restricao = formatarRestricaoAnos(item.anos, item.paridades)
      const partes: string[] = []
      // Mostra o nome do dia quando há mais de um dia ou quando há restrição
      // de ano (para o vínculo ficar explícito: "Dia X - Ano: Par").
      if (multiDia || restricao) partes.push(dia.nome)
      if (restricao) partes.push(restricao)
      adicionar(item.canto, 0, partes.length ? partes.join(' - ') : undefined)
    }
  }

  // 2) Cantos da(s) semana(s)
  for (const dia of diasOrdenados) {
    const semanaTag = dia.semanaNome ? dia.semanaNome : 'da semana'
    for (const item of dia.cantosSemana || []) adicionar(item.canto, 2, semanaTag)
  }

  // 2) Cantos dos Comuns (prioridade 1, acima da semana)
  for (const comum of comunsRaw) {
    for (const item of comum.cantos || []) {
      if (!item.canto || item.canto.naoListar) continue
      const anos = parseArray(item.anos)
      const paridades = parseArray(item.paridades)
      if (!anosPermitem(anos, anoData) || !paridadesPermitem(paridades, paridadeData)) continue
      adicionar(item.canto, 1, `Comum: ${comum.nome}`)
    }
  }

  // 3) Cantos ligados a conteúdo específico (antífona/salmo) — prioridade 0
  // O vínculo é feito no item de conteúdo; respeitar ciclo/ferial do item para
  // não exibir, por exemplo, um canto do Ano C no domingo do Ano A.
  const ferialData = q.ferial || ''
  for (const item of cantosConteudo) {
    if (!item.canto || item.canto.naoListar) continue
    const ciclo = item.diaConteudo?.ciclo || '*'
    const ferial = item.diaConteudo?.ferial || '*'
    if (ciclo !== '*' && ciclo !== anoData) continue
    if (ferial !== '*' && ferialData && ferial !== ferialData) continue
    const rotulo = item.diaConteudo?.titulo || item.diaConteudo?.slot || 'conteúdo'
    adicionar(item.canto, 0, `Conteúdo: ${rotulo}`)
  }

  // 4) Genéricos do tempo
  for (const canto of cantosGenericos) adicionar(canto, 3)

  // Ordenações
  const gruposOrdenados = Object.values(grupos)
    .map((g) => ({ ...g, cantos: [...g.cantos].sort((a, b) => a.prioridade - b.prioridade) }))
    .sort((a, b) => {
      const ia = ORDEM_MOMENTOS.indexOf(a.nome)
      const ib = ORDEM_MOMENTOS.indexOf(b.nome)
      if (ia === -1 && ib === -1) return a.nome.localeCompare(b.nome)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })

  return {
    data,
    tempo: q.tempo,
    // Apenas os campos usados pela tela (os demais servem só para montar `grupos`)
    dias: diasOrdenados.map((d: any) => ({
      id: d.id,
      nome: d.nome,
      imagemUrl: d.imagemUrl,
      ordemDestaque: d.ordemDestaque,
      diaSemana: d.diaSemana,
      grau: d.grau,
      cor: d.cor,
      categorias: d.categorias,
      slug: d.slug,
    })),
    grupos: gruposOrdenados,
  }
})
