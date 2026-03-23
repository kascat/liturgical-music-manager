import { prisma } from '~/server/utils/prisma'

// GET /api/admin/stats — retorna contagens para a dashboard do admin
export default defineEventHandler(async () => {
  const [totalCantos, rascunhos, totalDias, destaques] = await Promise.all([
    prisma.canto.count(),
    prisma.canto.count({ where: { rascunho: true } }),
    prisma.diasLiturgicos.count(),
    prisma.diasLiturgicos.count({ where: { ordemDestaque: { gt: 0 } } }),
  ])

  return { totalCantos, rascunhos, totalDias, destaques }
})
