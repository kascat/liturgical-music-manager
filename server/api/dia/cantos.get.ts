import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico, gerarCalendarioAno } from '~/server/utils/liturgical-calendar'
import { MOMENTOS as ORDEM_MOMENTOS, corEfetiva } from '~/constants/liturgia'
import { anoLiturgico } from '~/utils/liturgia'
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
          nome: true,
          imagemUrl: true,
          ordemDestaque: true,
          diaSemana: true,
          dataFixa: true,
          grau: true,
          cor: true,
          semanaId: true,
          semana: { select: { id: true, nome: true } },
          cantos: {
            select: {
              anos: true,
              canto: {
                select: {
                  id: true,
                  nome: true,
                  artistas: true,
                  fonteBiblica: true,
                  momentos: true,
                  sugestao: true,
                },
              },
            },
          },
        },
      },
    },
  })

  const diasRaw = entradas.map((e) => e.diaLiturgico)

  // Ano litúrgico (A/B/C) da data — usado para filtrar os vínculos canto×dia
  const anoData = anoLiturgico(data)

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

  // Buscar cantos das semanas relacionadas em um único roundtrip
  const semanaIds = Array.from(new Set(diasRaw.map((d: any) => d.semanaId).filter(Boolean))) as number[]
  const cantosPorSemana: Record<number, { semanaNome: string; itens: any[] }> = {}
  if (semanaIds.length) {
    const semanas = await prisma.semanasLiturgicas.findMany({
      where: { id: { in: semanaIds } },
      select: { id: true, nome: true },
    })
    const mapaSemanaNome = new Map(semanas.map((s) => [s.id, s.nome]))
    const semanaCantos = await prisma.cantoSemana.findMany({
      where: { semanaId: { in: semanaIds } },
      select: {
        semanaId: true,
        canto: {
          select: {
            id: true,
            nome: true,
            artistas: true,
            fonteBiblica: true,
            momentos: true,
            sugestao: true,
          },
        },
      },
    })
    for (const sc of semanaCantos) {
      const nome = mapaSemanaNome.get(sc.semanaId) || 'Semana'
      if (!cantosPorSemana[sc.semanaId]) cantosPorSemana[sc.semanaId] = { semanaNome: nome, itens: [] }
      cantosPorSemana[sc.semanaId].itens.push(sc)
    }
  }

  // Cantos genéricos do tempo
  const tokenTempo = `"${q.tempo}"`
  const cantosGenericos = await prisma.canto.findMany({
    where: { rascunho: false, genericoTempos: { contains: tokenTempo } },
    select: { id: true, nome: true, artistas: true, fonteBiblica: true, momentos: true, sugestao: true },
  })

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
    semanaId: dia.semanaId,
    semanaNome: dia.semana?.nome || (dia.semanaId ? cantosPorSemana[dia.semanaId]?.semanaNome : undefined),
    cantos: (dia.cantos || [])
      .filter((c: any) => {
        const anos: string[] = parseArray(c.anos)
        // anos vazio = aparece em todos os anos
        return anos.length === 0 || anos.includes(anoData)
      })
      .map((c: any) => ({ canto: c.canto })),
    cantosSemana: dia.semanaId ? (cantosPorSemana[dia.semanaId]?.itens || []) : [],
  }))

  // Ordenar dias: data fixa primeiro (solenidades)
  const diasOrdenados = [...dias].sort((a, b) => {
    if (a.dataFixa && !b.dataFixa) return -1
    if (!a.dataFixa && b.dataFixa) return 1
    return 0
  })

  // Agrupar por momento com prioridade: 0 = dia, 1 = semana, 2 = genérico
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
    const tag = multiDia ? dia.nome : undefined
    for (const item of dia.cantos || []) adicionar(item.canto, 0, tag)
  }

  // 2) Cantos da(s) semana(s)
  for (const dia of diasOrdenados) {
    const semanaTag = dia.semanaNome ? dia.semanaNome : 'da semana'
    for (const item of dia.cantosSemana || []) adicionar(item.canto, 1, semanaTag)
  }

  // 3) Genéricos do tempo
  for (const canto of cantosGenericos) adicionar(canto, 2)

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
    })),
    grupos: gruposOrdenados,
  }
})
