import { requireAuth } from '~/server/utils/auth'
import fs from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const dbUrl = process.env.DATABASE_URL || 'file:./data/liturgy.db'
  const dbPath = dbUrl.replace('file:', '')
  const absolutePath = path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath)

  if (!fs.existsSync(absolutePath)) {
    throw createError({ statusCode: 404, statusMessage: 'Arquivo de banco não encontrado' })
  }

  const fileBuffer = fs.readFileSync(absolutePath)
  const date = new Date().toISOString().split('T')[0]

  setHeader(event, 'Content-Type', 'application/octet-stream')
  setHeader(event, 'Content-Disposition', `attachment; filename="liturgy-backup-${date}.db"`)
  setHeader(event, 'Content-Length', String(fileBuffer.length))

  return fileBuffer
})
