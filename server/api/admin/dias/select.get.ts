import { prisma } from '~/server/utils/prisma'

// GET /api/admin/dias/select?busca=texto&limit=20
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const busca = (query.busca as string) || ''
  const limit = Math.min(Number(query.limit || 20), 100)

  const where: any = {}
  if (busca) where.nome = { contains: busca }

  const dias = await prisma.diasLiturgicos.findMany({
    where,
    select: { id: true, nome: true },
    orderBy: { nome: 'asc' },
    take: limit,
  })
  return dias
})
