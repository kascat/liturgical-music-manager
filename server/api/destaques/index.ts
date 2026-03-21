import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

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

  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)
    // body.ordem: Array de { id, ordemDestaque }
    await Promise.all(
      body.ordem.map(({ id, ordemDestaque }: { id: number; ordemDestaque: number }) =>
        prisma.diasLiturgicos.update({ where: { id }, data: { ordemDestaque } })
      )
    )
    return { ok: true }
  }

  if (method === 'POST') {
    // Adicionar dia ao destaque (ordemDestaque = 1)
    await requireAuth(event)
    const body = await readBody(event)
    const dia = await prisma.diasLiturgicos.update({
      where: { id: body.id },
      data: { ordemDestaque: 1 },
    })
    return dia
  }

  if (method === 'DELETE') {
    await requireAuth(event)
    const body = await readBody(event)
    await prisma.diasLiturgicos.update({
      where: { id: body.id },
      data: { ordemDestaque: 0 },
    })
    return { ok: true }
  }
})
