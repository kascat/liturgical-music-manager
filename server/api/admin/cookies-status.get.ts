import { requireAuth } from '~/server/utils/auth'
import fs from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const cookiePath = path.resolve(process.cwd(), 'data/youtube-cookies.txt')
  const exists = fs.existsSync(cookiePath)

  let info: { size: number; updatedAt: string } | null = null
  if (exists) {
    const stat = fs.statSync(cookiePath)
    info = {
      size: stat.size,
      updatedAt: stat.mtime.toISOString(),
    }
  }

  return { exists, info, path: cookiePath }
})
