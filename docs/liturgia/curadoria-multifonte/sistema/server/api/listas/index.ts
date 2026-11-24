import { prisma } from '~/server/utils/prisma'
import { requireAuth, getAuthUser } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const method = event.method

  // GET — listas públicas (para página pública)
  if (method === 'GET') {
    const query = getQuery(event)
    const where: any = {}
    if (query.publica === 'true') where.publica = true

    return prisma.listaCantos.findMany({
      where,
      include: { user: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
    })
  }

  // POST — criar nova lista
  if (method === 'POST') {
    const auth = await requireAuth(event)
    const body = await readBody(event)

    if (!body.nome?.trim()) throw createError({ statusCode: 400, statusMessage: 'Nome é obrigatório' })
    if (!body.cantos?.trim()) throw createError({ statusCode: 400, statusMessage: 'Cantos são obrigatórios' })

    const lista = await prisma.listaCantos.create({
      data: {
        nome: body.nome.trim(),
        cantos: body.cantos,
        publica: body.publica ?? false,
        userId: auth.userId,
      },
    })
    return lista
  }
})
