import { prisma } from '~/server/utils/prisma'

// Normaliza para busca insensível a acentos/caixa: "sao" → encontra "São"
function normaliza(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// GET /api/admin/dias/select?busca=texto&limit=50&ids=1,2,3
// Retorna dias cujo nome contém `busca` (insensível a acentos/caixa) e SEMPRE
// inclui os registros dos `ids` informados (mantém selecionados visíveis).
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const busca = (query.busca as string) || ''
  const limit = Math.min(Number(query.limit || 50), 200)
  const idList = String(query.ids || '')
    .split(',')
    .map(Number)
    .filter(Boolean)

  // Pool pequeno (~600 dias) — filtra em memória para permitir busca sem acento
  const pool = await prisma.diasLiturgicos.findMany({ select: { id: true, nome: true } })
  const q = normaliza(busca)
  const dias = q ? pool.filter((d) => normaliza(d.nome).includes(q)) : pool
  const porId = idList.length ? pool.filter((d) => idList.includes(d.id)) : []

  // Os ids (selecionados) sempre retornam por completo; o limite corta só as buscas
  const vistos = new Set(porId.map((d) => d.id))
  const extras = dias.filter((d) => !vistos.has(d.id))
  const resultado = [...porId, ...extras].slice(0, Math.max(limit, porId.length))
  resultado.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))

  return resultado
})