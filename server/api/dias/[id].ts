import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const dia = await prisma.diasLiturgicos.findUnique({
      where: { id },
      include: { semana: true, cantos: { include: { canto: { include: { links: true } } } } },
    })
    if (!dia) throw createError({ statusCode: 404, statusMessage: 'Dia não encontrado' })
    return dia
  }

  // Métodos administrativos movidos para /api/admin/dias/[id]
  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
