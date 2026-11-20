import { prisma } from '~/server/utils/prisma'
import { normalizarTexto } from '~/server/utils/text'

// GET /api/cantos/artistas?q=texto&limit=20
// Retorna artistas únicos, com busca acento-insensível e limite para o autocomplete.
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const busca = String(query.q ?? query.busca ?? '')
  const limiteBruto = Number(query.limit)
  const limit = Number.isFinite(limiteBruto)
    ? Math.min(Math.max(limiteBruto, 1), 50)
    : 20

  const cantos = await prisma.canto.findMany({
    select: { artistas: true },
  })

  const todosArtistas = new Set<string>()
  for (const canto of cantos) {
    try {
      const arr = JSON.parse(canto.artistas) as unknown
      if (!Array.isArray(arr)) continue
      for (const a of arr) {
        if (typeof a === 'string' && a.trim()) todosArtistas.add(a.trim())
      }
    } catch {}
  }

  const buscaNorm = normalizarTexto(busca)
  const resultado = Array.from(todosArtistas)
    .filter((a) => !buscaNorm || normalizarTexto(a).includes(buscaNorm))
    .sort((a, b) => a.localeCompare(b, 'pt'))
    .slice(0, limit)

  return resultado
})
