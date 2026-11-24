import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const lista = await prisma.listaCantos.findUnique({
      where: { id },
      include: { user: { select: { name: true } } },
    })
    if (!lista) throw createError({ statusCode: 404, statusMessage: 'Lista não encontrada' })
    return lista
  }

  if (method === 'PUT') {
    const auth = await requireAuth(event)
    const body = await readBody(event)

    const lista = await prisma.listaCantos.findUnique({ where: { id } })
    if (!lista) throw createError({ statusCode: 404, statusMessage: 'Lista não encontrada' })

    return prisma.listaCantos.update({
      where: { id },
      data: {
        nome: body.nome?.trim() ?? lista.nome,
        cantos: body.cantos ?? lista.cantos,
        publica: body.publica ?? lista.publica,
        // userId NÃO é alterado no update
      },
    })
  }

  if (method === 'DELETE') {
    await requireAuth(event)
    await prisma.listaCantos.delete({ where: { id } })
    return { ok: true }
  }
})
