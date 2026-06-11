import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const canto = await prisma.canto.findUnique({
      where: { id },
      include: { links: true, dias: { include: { dia: { include: { semana: true } } } }, semanas: { include: { semana: true } } },
    })
    if (!canto) throw createError({ statusCode: 404, statusMessage: 'Canto não encontrado' })
    return canto
  }

  // Métodos administrativos foram movidos para /api/admin/cantos/[id]
  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
