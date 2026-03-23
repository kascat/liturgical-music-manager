import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico } from '~/server/utils/liturgical-calendar'

// GET /api/calendario/mes?ano=2025&mes=3
// Retorna dados resumidos de todos os dias do mês para colorir o calendário
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const ano = Number(query.ano)
  const mes = Number(query.mes) // 1-12

  if (!ano || !mes || mes < 1 || mes > 12) {
    throw createError({ statusCode: 400, statusMessage: 'ano e mes são obrigatórios' })
  }

  // Verificar se ano já existe no mapa
  const existeAno = await prisma.calendario.count({ where: { ano } })

  const resultado: Record<string, {
    tempo: string
    isDestaque: boolean
    diasLiturgicos: { id: number; nome: string; ordemDestaque: number }[]
  }> = {}

  const diasNoMes = new Date(ano, mes, 0).getDate()

  for (let dia = 1; dia <= diasNoMes; dia++) {
    const dataStr = `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
    const q = obterQueryDiaLiturgico(dataStr)

    let diasLiturgicosInfo: { id: number; nome: string; ordemDestaque: number }[] = []
    // Domingo? Usaremos o objeto de data local para evitar ambiguidades de fuso
    const dataObj = new Date(ano, mes - 1, dia)
    const isDomingo = dataObj.getDay() === 0
    let isDestaque = isDomingo

    if (existeAno > 0) {
      const entradas = await prisma.calendario.findMany({
        where: { data: dataStr },
        include: { diaLiturgico: { select: { id: true, nome: true, ordemDestaque: true } } },
      })
      diasLiturgicosInfo = entradas.map((e) => e.diaLiturgico)
      // Marcar como destaque se já for domingo OU se houver ordemDestaque > 0
      if (!isDestaque) {
        isDestaque = diasLiturgicosInfo.some((d) => d.ordemDestaque > 0)
      }
    }

    resultado[dataStr] = {
      tempo: q.tempo,
      isDestaque,
      diasLiturgicos: diasLiturgicosInfo,
    }
  }

  return resultado
})
