import { prisma } from '~/server/utils/prisma'

// GET /api/destaques — lista dias em destaque (ordemDestaque > 0)
// PUT /api/destaques — salva nova ordenação completa
export default defineEventHandler(async (event) => {
  const method = event.method

  if (method === 'GET') {
    const dias = await prisma.diasLiturgicos.findMany({
      where: { ordemDestaque: { gt: 0 } },
      orderBy: { ordemDestaque: 'asc' },
      include: { semana: true },
    })
    return dias
  }
  // Métodos administrativos movidos para /api/admin/destaques
  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
