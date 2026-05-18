import { requireAuth } from '~/server/utils/auth'
import { prisma } from '~/server/utils/prisma'

// POST /api/admin/calendario/reset — apaga todos os registros da tabela Calendario
export default defineEventHandler(async (event) => {
  await requireAuth(event)

  try {
    const res = await prisma.calendario.deleteMany({})
    return { ok: true, deleted: res.count }
  } catch (e) {
    throw createError({ statusCode: 500, statusMessage: 'Falha ao resetar calendário' })
  }
})
