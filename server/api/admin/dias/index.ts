import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const method = event.method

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
        ordemDestaque: body.ordemDestaque ?? 0,
        imagemUrl: body.imagemUrl || null,
      },
      include: { semana: true },
    })
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
