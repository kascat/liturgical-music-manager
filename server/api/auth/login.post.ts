import { prisma } from '~/server/utils/prisma'
import { verifyPassword, createToken, setAuthCookie } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password } = body

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Email e senha são obrigatórios' })
  }

  const user = await prisma.user.findUnique({ where: { email } })

  if (!user || !(await verifyPassword(password, user.password))) {
    throw createError({ statusCode: 401, statusMessage: 'Email ou senha inválidos' })
  }

  const token = await createToken({ userId: user.id, email: user.email })
  setAuthCookie(event, token)

  return { ok: true, user: { id: user.id, name: user.name, email: user.email } }
})
