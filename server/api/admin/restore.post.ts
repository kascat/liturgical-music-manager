import { requireAuth } from '~/server/utils/auth'
import fs from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const dbUrl = process.env.DATABASE_URL || 'file:./data/liturgy.db'
  const dbPath = dbUrl.replace('file:', '')
  const absolutePath = path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath)

  // Ler o arquivo enviado como multipart
  const formData = await readMultipartFormData(event)
  if (!formData || formData.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Nenhum arquivo enviado' })
  }

  const file = formData.find((f) => f.name === 'db')
  if (!file || !file.data) {
    throw createError({ statusCode: 400, statusMessage: 'Campo "db" não encontrado no upload' })
  }

  // Validação básica: arquivo SQLite começa com "SQLite format 3"
  const header = file.data.slice(0, 16).toString('utf8')
  if (!header.startsWith('SQLite format 3')) {
    throw createError({ statusCode: 400, statusMessage: 'Arquivo inválido — não é um banco SQLite' })
  }

  // Backup do arquivo atual antes de substituir
  if (fs.existsSync(absolutePath)) {
    const backupPath = absolutePath + '.bak'
    fs.copyFileSync(absolutePath, backupPath)
  }

  // Substituir o banco
  fs.writeFileSync(absolutePath, file.data)

  return { ok: true, message: 'Banco restaurado com sucesso. Reinicie o servidor para aplicar.' }
})
