import { requireAuth } from '~/server/utils/auth'
import fs from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const formData = await readMultipartFormData(event)
  if (!formData?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Nenhum arquivo enviado' })
  }

  const file = formData.find((f) => f.name === 'cookies')
  if (!file?.data) {
    throw createError({ statusCode: 400, statusMessage: 'Campo "cookies" não encontrado' })
  }

  // Validação básica: arquivo Netscape cookies começa com comentário específico
  const header = file.data.slice(0, 256).toString('utf8')
  if (!header.includes('Netscape HTTP Cookie File') && !header.includes('# HTTP Cookie File')) {
    throw createError({ statusCode: 400, statusMessage: 'Arquivo inválido — deve ser um cookies.txt no formato Netscape' })
  }

  const dataDir = path.resolve(process.cwd(), 'data')
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

  const cookiePath = path.join(dataDir, 'youtube-cookies.txt')

  // Backup do anterior se existir
  if (fs.existsSync(cookiePath)) {
    fs.copyFileSync(cookiePath, cookiePath + '.bak')
  }

  fs.writeFileSync(cookiePath, file.data)

  return { ok: true, message: 'Cookies enviados com sucesso!' }
})
