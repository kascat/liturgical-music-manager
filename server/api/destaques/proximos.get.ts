import { prisma } from '~/server/utils/prisma'

// GET /api/destaques/proximos
// Retorna dias em destaque dos próximos 30 dias com suas datas reais
export default defineEventHandler(async () => {
  const hoje = new Date()
  // Fix UTC-3
  hoje.setHours(hoje.getHours() - 3)
  const fim = new Date(hoje)
  fim.setDate(fim.getDate() + 30)

  const pad = (n: number) => String(n).padStart(2, '0')
  const toStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

  const dataInicio = toStr(hoje)
  const dataFim = toStr(fim)

  // Buscar entradas do calendário no período que tenham dias em destaque
  const entradas = await prisma.calendario.findMany({
    where: {
      data: { gte: dataInicio, lte: dataFim },
      // Incluir dias em destaque (ordemDestaque > 0) E também todos os domingos (diaSemana = 0)
      diaLiturgico: {
        OR: [
          // 45 = Festas (conferir arquivo constants/liturgia.ts)
          { ordemDestaque: { gte: 45 } },
          { diaSemana: 0 },
        ],
      },
    },
    include: { diaLiturgico: { include: { semana: true } } },
    orderBy: [{ data: 'asc' }, { diaLiturgico: { ordemDestaque: 'asc' } }],
  })

  // Deduplicar por diaLiturgicoId (pegar só a primeira ocorrência)
  const vistos = new Set<number>()
  const resultado = []
  for (const e of entradas) {
    if (!vistos.has(e.diaLiturgicoId)) {
      vistos.add(e.diaLiturgicoId)
      resultado.push({
        id: e.diaLiturgico.id,
        nome: e.diaLiturgico.nome,
        data: e.data,
        imagemUrl: e.diaLiturgico.imagemUrl,
        ordemDestaque: e.diaLiturgico.ordemDestaque,
        tempo: e.diaLiturgico.semana?.tempo || e.diaLiturgico.tempo,
      })
    }
  }

  return resultado
})
