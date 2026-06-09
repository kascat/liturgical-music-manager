import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

// GET /api/admin/calendario?ano=2026
// POST /api/admin/calendario
export default defineEventHandler(async (event) => {
  const method = event.method
  const query = getQuery(event)

  if (method === 'GET') {
    const ano = Number(query.ano || new Date().getFullYear())
    if (!Number.isInteger(ano)) {
      throw createError({ statusCode: 400, statusMessage: 'Parâmetro ano inválido' })
    }

    const itens = await prisma.calendario.findMany({
      where: { ano },
      select: {
        id: true,
        data: true,
        ano: true,
        diaLiturgicoId: true,
        diaLiturgico: { select: { nome: true } },
      },
      orderBy: { data: 'asc' },
    })
    return itens
  }

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody<{
      data: string
      ano: number
      diaLiturgicoId: number
    }>(event)

    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.data)) {
      throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
    }
    if (!Number.isInteger(body.ano)) {
      throw createError({ statusCode: 400, statusMessage: 'ano inválido' })
    }
    if (!Number.isInteger(body.diaLiturgicoId)) {
      throw createError({ statusCode: 400, statusMessage: 'diaLiturgicoId inválido' })
    }

    const created = await prisma.calendario.create({
      data: {
        data: body.data,
        ano: body.ano,
        diaLiturgicoId: body.diaLiturgicoId,
      },
      select: {
        id: true,
        data: true,
        ano: true,
        diaLiturgicoId: true,
        diaLiturgico: { select: { nome: true } },
      },
    })
    return created
  }
})
