import { requireAuth } from '~/server/utils/auth'
import { obterConfiguracoes, salvarConfiguracoes } from '~/server/utils/configuracoes'

// Compatibilidade com a tela antiga de Drive. As informações agora ficam no
// banco (model Configuracao); o antigo data/drive-config.json é migrado na
// primeira leitura por obterConfiguracoes().
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const method = event.method

  if (method === 'GET') {
    const cfg = await obterConfiguracoes()
    return { driveUrl: cfg.driveUrl, email: cfg.driveEmail }
  }

  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    const body = await readBody(event)
    await salvarConfiguracoes({
      driveUrl: body?.driveUrl,
      driveEmail: body?.email,
    })
    return { ok: true }
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
