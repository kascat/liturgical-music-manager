import { obterLiturgiaPorData } from '~/server/utils/liturgia-resolver'
import { obterConfiguracoes } from '~/server/utils/configuracoes'

export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const data = String(q.data || '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw createError({ statusCode: 400, statusMessage: 'Parâmetro data inválido (use AAAA-MM-DD)' })
  }
  const [out, config] = await Promise.all([
    obterLiturgiaPorData(data, {
      dia: q.dia ? String(q.dia) : undefined,
      usarComum: q.usarComum ? String(q.usarComum) : undefined,
    }),
    obterConfiguracoes(),
  ])
  const variante = q.variante ? String(q.variante) : ''
  if (variante) {
    out.mesclado = out.mesclado.filter((i) => !i.variante || i.variante === variante)
  }
  return {
    ...out,
    config: { exibirLiturgiaDia: config.exibirLiturgiaDia },
  }
})
