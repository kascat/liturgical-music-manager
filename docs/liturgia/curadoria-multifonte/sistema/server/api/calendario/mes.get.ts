import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico } from '~/server/utils/liturgical-calendar'
import { corEfetiva } from '~/constants/liturgia'

// GET /api/calendario/mes?ano=2025&mes=3
// Retorna, para cada dia do mês: o tempo litúrgico (fundo do calendário), se é domingo
// e a LISTA de dias litúrgicos associados (nome/cor/grau/prioridade), ordenada por
// prioridade (ordemDestaque desc). O frontend usa a lista para o número do calendário,
// o tooltip e a lista lateral com bolinha de cor (ver `docs/plans/calendario-visual-e-form-dias.md`).
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const ano = Number(query.ano)
  const mes = Number(query.mes) // 1-12

  if (!ano || !mes || mes < 1 || mes > 12) {
    throw createError({ statusCode: 400, statusMessage: 'ano e mes são obrigatórios' })
  }

  const diasNoMes = new Date(ano, mes, 0).getDate()
  const mesStr = String(mes).padStart(2, '0')
  const inicio = `${ano}-${mesStr}-01`
  const fim = `${ano}-${mesStr}-${String(diasNoMes).padStart(2, '0')}`

  // Uma única consulta para todo o mês (evita N+1)
  const entradas = await prisma.calendario.findMany({
    where: { data: { gte: inicio, lte: fim } },
    select: {
      data: true,
      diaLiturgico: { select: { nome: true, ordemDestaque: true, cor: true, grau: true } },
    },
  })

  // Agrupa os dias por data
  const porData = new Map<string, Array<{ nome: string; ordemDestaque: number; cor: string | null; grau: string | null }>>()
  for (const e of entradas) {
    const d = e.diaLiturgico
    if (!d) continue
    if (!porData.has(e.data)) porData.set(e.data, [])
    porData.get(e.data)!.push(d)
  }

  const resultado: Record<string, {
    tempo: string
    isDomingo: boolean
    dias: Array<{ nome: string; cor: string | null; grau: string | null; ordemDestaque: number }>
  }> = {}

  for (let dia = 1; dia <= diasNoMes; dia++) {
    const dataStr = `${ano}-${mesStr}-${String(dia).padStart(2, '0')}`
    const q = obterQueryDiaLiturgico(dataStr)
    const isDomingo = new Date(ano, mes - 1, dia).getDay() === 0

    const dias = (porData.get(dataStr) || [])
      .map((d) => ({
        nome: d.nome,
        // Cor efetiva do dia (memórias em Advento/Quaresma assumem a cor do tempo).
        cor: corEfetiva(d.cor, q.tempo, d.grau),
        grau: d.grau,
        ordemDestaque: d.ordemDestaque,
      }))
      .sort((a, b) => b.ordemDestaque - a.ordemDestaque)

    resultado[dataStr] = { tempo: q.tempo, isDomingo, dias }
  }

  return resultado
})
