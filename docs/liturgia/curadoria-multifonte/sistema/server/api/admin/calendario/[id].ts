import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

// PUT /api/admin/calendario/:id
// DELETE /api/admin/calendario/:id
export default defineEventHandler(async (event) => {
  const method = event.method
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 400, statusMessage: 'id inválido' })

  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody<{
      data?: string
      ano?: number
      diaLiturgicoId?: number
    }>(event)

    const data: any = {}
    if (body.data !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(body.data)) {
        throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
      }
      data.data = body.data
    }
    if (body.ano !== undefined) {
      if (!Number.isInteger(body.ano)) throw createError({ statusCode: 400, statusMessage: 'ano inválido' })
      data.ano = body.ano
    }
    if (body.diaLiturgicoId !== undefined) {
      if (!Number.isInteger(body.diaLiturgicoId)) throw createError({ statusCode: 400, statusMessage: 'diaLiturgicoId inválido' })
      data.diaLiturgicoId = body.diaLiturgicoId
    }

    const updated = await prisma.calendario.update({
      where: { id },
      data,
      select: {
        id: true,
        data: true,
        ano: true,
        diaLiturgicoId: true,
        diaLiturgico: { select: { nome: true } },
      },
    })
    return updated
  }

  if (method === 'DELETE') {
    await requireAuth(event)
    await prisma.calendario.delete({ where: { id } })
    return { ok: true }
  }
})
