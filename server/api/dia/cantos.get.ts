import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico } from '~/server/utils/liturgical-calendar'
import { MOMENTOS as ORDEM_MOMENTOS } from '~/constants/liturgia'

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
          semanaId: true,
          semana: { select: { id: true, nome: true } },
          cantos: {
            select: {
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
    semanaId: dia.semanaId,
    semanaNome: dia.semana?.nome || (dia.semanaId ? cantosPorSemana[dia.semanaId]?.semanaNome : undefined),
    cantos: (dia.cantos || []).map((c: any) => ({ canto: c.canto })),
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

  const parseArray = (json: string | null | undefined) => {
    if (!json) return [] as string[]
    try { return JSON.parse(json) } catch { return [] as string[] }
  }

  const adicionar = (canto: any, prioridade: number, tag?: string) => {
    const momentos: string[] = parseArray(canto.momentos)
    const listaMomentos = momentos.length ? momentos : ['_outros']
    for (const m of listaMomentos) {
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
    dias: diasOrdenados,
    grupos: gruposOrdenados,
  }
})

async function gerarCalendarioAno(ano: number) {
  const { obterQueryDiaLiturgico } = await import('~/server/utils/liturgical-calendar')

  for (let mes = 0; mes < 12; mes++) {
    const diasNoMes = new Date(ano, mes + 1, 0).getDate()
    for (let dia = 1; dia <= diasNoMes; dia++) {
      const dataStr = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      const q = obterQueryDiaLiturgico(dataStr)
      const diasLiturgicos: number[] = []

      const mm_dd = `${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      const solenidade = await prisma.diasLiturgicos.findFirst({ where: { dataFixa: mm_dd } })
      if (solenidade) diasLiturgicos.push(solenidade.id)

      if (q.especialNome) {
        const especial = await prisma.diasLiturgicos.findFirst({
          where: { nome: { contains: q.especialNome.substring(0, 20) } },
        })
        if (especial && !diasLiturgicos.includes(especial.id)) diasLiturgicos.push(especial.id)
      }

      if (q.semanaNumero) {
        const diaRegular = await prisma.diasLiturgicos.findFirst({
          where: { semana: { numero: q.semanaNumero, tempo: q.tempo }, diaSemana: q.diaSemana },
        })
        if (diaRegular && !diasLiturgicos.includes(diaRegular.id)) diasLiturgicos.push(diaRegular.id)
      } else if (!q.especialNome && !solenidade) {
        const diaAvulso = await prisma.diasLiturgicos.findFirst({
          where: { semanaId: null, diaSemana: q.diaSemana, tempo: q.tempo },
        })
        if (diaAvulso && !diasLiturgicos.includes(diaAvulso.id)) diasLiturgicos.push(diaAvulso.id)
      }

      for (const diaLiturgicoId of diasLiturgicos) {
        await prisma.calendario.upsert({
          where: { data_diaLiturgicoId: { data: dataStr, diaLiturgicoId } },
          update: {},
          create: { data: dataStr, ano, diaLiturgicoId },
        })
      }
    }
  }
}
