import { requireAuth } from '~/server/utils/auth'
import { prisma } from '~/server/utils/prisma'

// POST /api/admin/calendario/reset — apaga registros da tabela Calendario
// Body opcional: { ano?: number } — quando informado, apaga somente do ano indicado
export default defineEventHandler(async (event) => {
  await requireAuth(event)

  try {
    const body = await readBody<{ ano?: number } | null>(event).catch(() => null)
    const ano = body && typeof body.ano === 'number' ? body.ano : undefined

    const where = ano !== undefined ? { ano } : {}
    const res = await prisma.calendario.deleteMany({ where })
    return { ok: true, deleted: res.count }
  } catch (e) {
    throw createError({ statusCode: 500, statusMessage: 'Falha ao resetar calendário' })
  }
})
