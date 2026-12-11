import { prisma } from '~/server/utils/prisma'

function normaliza(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export async function selecionarDias(opts: {
  busca?: string
  limit?: number
  ids?: number[]
}) {
  const busca = opts.busca || ''
  const limit = Math.min(Math.max(1, opts.limit || 50), 200)
  const idList = (opts.ids || []).filter((n) => Number.isInteger(n) && n > 0)

  // Pool pequeno (~600 dias) — filtra em memória para permitir busca sem acento.
  const pool = await prisma.diasLiturgicos.findMany({ select: { id: true, nome: true } })
  const q = normaliza(busca)
  const dias = q ? pool.filter((d) => normaliza(d.nome).includes(q)) : pool
  const porId = idList.length ? pool.filter((d) => idList.includes(d.id)) : []

  // Os ids (selecionados) sempre retornam por completo; o limite corta só as buscas.
  const vistos = new Set(porId.map((d) => d.id))
  const extras = dias.filter((d) => !vistos.has(d.id))
  const resultado = [...porId, ...extras].slice(0, Math.max(limit, porId.length))
  resultado.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'))
  return resultado
}
