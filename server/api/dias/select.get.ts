import { selecionarDias } from '~/server/utils/dias-select'

// GET /api/dias/select?busca=texto&limit=50&ids=1,2,3
// Versão pública para os filtros de dia litúrgico (multi-seleção).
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
