import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico } from '~/server/utils/liturgical-calendar'
import { corEfetiva } from '~/constants/liturgia'

// GET /api/calendario/mes?ano=2025&mes=3
// Retorna dados resumidos de todos os dias do mês para colorir o calendário,
// listar os dias e montar o tooltip (nome + prioridade).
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

  // Agrupa por data, mantendo a entrada de maior prioridade
  const porData = new Map<string, { nome: string; ordemDestaque: number; cor: string | null; grau: string | null }>()
  for (const e of entradas) {
    const ordem = e.diaLiturgico?.ordemDestaque ?? 0
    const atual = porData.get(e.data)
    if (!atual || ordem > atual.ordemDestaque) {
      porData.set(e.data, {
        nome: e.diaLiturgico?.nome ?? '',
        ordemDestaque: ordem,
        cor: e.diaLiturgico?.cor ?? null,
        grau: e.diaLiturgico?.grau ?? null,
      })
    }
  }

  const resultado: Record<string, {
    tempo: string
    nome: string | null
    ordemDestaque: number
    cor: string | null
    isDestaque: boolean
  }> = {}

  for (let dia = 1; dia <= diasNoMes; dia++) {
    const dataStr = `${ano}-${mesStr}-${String(dia).padStart(2, '0')}`
    const q = obterQueryDiaLiturgico(dataStr)
    const isDomingo = new Date(ano, mes - 1, dia).getDay() === 0
    const entrada = porData.get(dataStr)
    const ordemDestaque = entrada?.ordemDestaque ?? 0

    resultado[dataStr] = {
      tempo: q.tempo,
      nome: entrada?.nome || null,
      ordemDestaque,
      cor: corEfetiva(entrada?.cor ?? null, q.tempo, entrada?.grau ?? null),
      // Destaque: domingo ou prioridade >= 45 (Festas)
      isDestaque: isDomingo || ordemDestaque >= 45,
    }
  }

  return resultado
})
