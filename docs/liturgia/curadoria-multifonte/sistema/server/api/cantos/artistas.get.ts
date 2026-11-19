import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const busca = (query.q as string) || ''

  const cantos = await prisma.canto.findMany({
    select: { artistas: true },
  })

  // Extrair artistas únicos de todos os cantos
  const todosArtistas = new Set<string>()
  for (const canto of cantos) {
    try {
      const arr = JSON.parse(canto.artistas) as string[]
      for (const a of arr) {
        if (a.trim()) todosArtistas.add(a.trim())
      }
    } catch {}
  }

  const resultado = Array.from(todosArtistas)
    .filter((a) => a.toLowerCase().includes(busca.toLowerCase()))
    .sort()
    .slice(0, 20)

  return resultado
})
