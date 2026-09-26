import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const method = event.method
  const query = getQuery(event)

  if (method === 'GET') {
    const where: Record<string, unknown> = {}
    if (query.tempo) where.tempo = query.tempo
    if (query.semanaId) where.semanaId = Number(query.semanaId)
    if (query.busca) where.nome = { contains: query.busca as string }

    return prisma.diasLiturgicos.findMany({
      where,
      // select: { id: true, nome: true },
      orderBy: { nome: 'asc' },
    })
  }

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody(event)
    return prisma.diasLiturgicos.create({
      data: {
        nome: body.nome,
        semanaId: body.semanaId || null,
        diaSemana: body.diaSemana ?? null,
        tempo: body.tempo || null,
        dataFixa: body.dataFixa || null,
        slug: body.slug || null,
        tipo: body.tipo || null,
        regra: body.regra || null,
        ordemDestaque: body.ordemDestaque ?? 0,
        grau: body.grau || null,
        cor: body.cor || null,
        imagemUrl: body.imagemUrl || null,
      },
      include: { semana: true },
    })
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
