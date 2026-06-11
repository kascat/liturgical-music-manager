import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const method = event.method
  const query = getQuery(event)

  if (method === 'GET') {
    const where: Record<string, unknown> = {}
    if (query.tempo) where.tempo = query.tempo
    if (query.semanaId) where.semanaId = Number(query.semanaId)
    if (query.busca) where.nome = { contains: query.busca as string }

    return prisma.diasLiturgicos.findMany({ where, include: { semana: true }, orderBy: { nome: 'asc' } })
  }
  // Métodos administrativos movidos para /api/admin/dias
  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
