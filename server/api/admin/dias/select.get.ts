import { selecionarDias } from '~/server/utils/dias-select'

// GET /api/admin/dias/select?busca=texto&limit=50&ids=1,2,3
// Retorna dias cujo nome contém `busca` (insensível a acentos/caixa) e SEMPRE
// inclui os registros dos `ids` informados (mantém selecionados visíveis).
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const idList = String(query.ids || '')
    .split(',')
    .map(Number)
    .filter(Boolean)

  return selecionarDias({
    busca: (query.busca as string) || '',
    limit: Number(query.limit || 50),
    ids: idList,
  })
})
