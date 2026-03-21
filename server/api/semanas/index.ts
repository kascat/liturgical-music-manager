import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const method = event.method
  const query = getQuery(event)

  if (method === 'GET') {
    const where: Record<string, unknown> = {}
    if (query.tempo) where.tempo = query.tempo

    const semanas = await prisma.semanasLiturgicas.findMany({
      where,
      orderBy: [{ tempo: 'asc' }, { numero: 'asc' }],
    })
    return semanas
  }

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody(event)
    return prisma.semanasLiturgicas.create({
      data: {
        nome: body.nome,
        numero: body.numero ?? null,
        tempo: body.tempo,
      },
    })
  }
})
