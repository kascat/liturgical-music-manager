import { requireAuth } from '~/server/utils/auth'
import fs from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const cookiePath = path.resolve(process.cwd(), 'data/youtube-cookies.txt')

  if (fs.existsSync(cookiePath)) {
    fs.unlinkSync(cookiePath)
  }

  return { ok: true }
})
