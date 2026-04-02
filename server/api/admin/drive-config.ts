import { requireAuth } from '~/server/utils/auth'
import fs from 'fs'
import path from 'path'

const configPath = () => path.resolve(process.cwd(), 'data/drive-config.json')

export default defineEventHandler(async (event) => {
  const method = event.method

  if (method === 'GET') {
    await requireAuth(event)
    const file = configPath()
    if (!fs.existsSync(file)) return null
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch { return null }
  }

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody(event)
    const dataDir = path.resolve(process.cwd(), 'data')
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    fs.writeFileSync(configPath(), JSON.stringify({
      driveUrl: body.driveUrl || '',
      email: body.email || '',
      senha: body.senha || '',
      observacoes: body.observacoes || '',
    }, null, 2))
    return { ok: true }
  }
})
