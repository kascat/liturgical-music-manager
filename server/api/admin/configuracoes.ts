import { requireAuth } from '~/server/utils/auth'
import { obterConfiguracoes, salvarConfiguracoes, type ConfiguracaoParcial } from '~/server/utils/configuracoes'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const method = event.method

  if (method === 'GET') {
    return obterConfiguracoes()
  }

  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    const body = await readBody(event)
    const dados: ConfiguracaoParcial = {}

    if (body?.exibirLiturgiaDia !== undefined) {
      if (typeof body.exibirLiturgiaDia !== 'boolean') {
        throw createError({ statusCode: 400, statusMessage: 'exibirLiturgiaDia deve ser booleano' })
      }
      dados.exibirLiturgiaDia = body.exibirLiturgiaDia
    }
    if (body?.driveUrl !== undefined) {
      if (body.driveUrl !== null && typeof body.driveUrl !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'driveUrl inválido' })
      }
      dados.driveUrl = body.driveUrl
    }
    if (body?.driveEmail !== undefined) {
      if (body.driveEmail !== null && typeof body.driveEmail !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'driveEmail inválido' })
      }
      dados.driveEmail = body.driveEmail
    }

    return salvarConfiguracoes(dados)
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
