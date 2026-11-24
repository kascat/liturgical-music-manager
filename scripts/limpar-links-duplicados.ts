/**
 * Remove links duplicados do mesmo canto, comparando URL normalizada:
 *  - YouTube: mesmo videoId (youtu.be vs youtube.com/watch)
 *  - Drive/Docs: mesmo fileId/folderId (ignora ?usp=sharing etc.)
 *  - Demais: host + path sem query/hash
 * O tipo (Video/Partitura/Cifra/Audio) faz parte da chave (links de tipos
 * diferentes para a mesma URL são preservados).
 *
 * Preserva a flag exibirVisualizacao/exibirPartitura: se o duplicado tiver a
 * flag ligada e o mantido não, a flag é transferida para o mantido.
 *
 * Uso (container):
 *   npx tsx scripts/limpar-links-duplicados.ts          # dry-run
 *   npx tsx scripts/limpar-links-duplicados.ts --apply
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function videoIdFromUrl(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/)
  return m?.[1] || null
}

function linkKey(url: string, tipo: string): string {
  const vid = videoIdFromUrl(url)
  if (vid) return `yt:${vid}:${tipo}`
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return `${tipo}:${url.trim()}`
  }
  const h = u.hostname.replace(/^www\./, '')
  if (h === 'drive.google.com' || h === 'docs.google.com') {
    const m =
      u.pathname.match(/\/(?:file\/)?d\/([^/]+)/) || u.pathname.match(/\/folders\/([^/]+)/)
    if (m) return `drive:${m[1]}:${tipo}`
  }
  return `${tipo}:${h}${u.pathname.replace(/\/+$/, '')}`.toLowerCase()
}

async function main() {
  const apply = process.argv.includes('--apply')
  const cantos = await prisma.canto.findMany({
    include: { links: { orderBy: { id: 'asc' } } },
  })

  let totalDuplicados = 0
  const detalhes: string[] = []

  for (const canto of cantos) {
    const vistos = new Map<string, (typeof canto.links)[number]>()
    const remover: number[] = []
    for (const link of canto.links) {
      const key = linkKey(link.url, link.tipo)
      const mantido = vistos.get(key)
      if (!mantido) {
        vistos.set(key, link)
        continue
      }
      remover.push(link.id)
      const ligarVis = link.exibirVisualizacao && !mantido.exibirVisualizacao
      const ligarPart = link.exibirPartitura && !mantido.exibirPartitura
      if (ligarVis || ligarPart) {
        if (apply) {
          await prisma.link.update({
            where: { id: mantido.id },
            data: {
              exibirVisualizacao: mantido.exibirVisualizacao || link.exibirVisualizacao,
              exibirPartitura: mantido.exibirPartitura || link.exibirPartitura,
            },
          })
        }
        mantido.exibirVisualizacao = mantido.exibirVisualizacao || link.exibirVisualizacao
        mantido.exibirPartitura = mantido.exibirPartitura || link.exibirPartitura
      }
    }
    if (remover.length) {
      totalDuplicados += remover.length
      detalhes.push(`#${canto.id} ${canto.nome}: remover ${remover.length} link(s) [${remover.join(', ')}]`)
      if (apply) {
        await prisma.link.deleteMany({ where: { id: { in: remover } } })
      }
    }
  }

  console.log(JSON.stringify({ modo: apply ? 'apply' : 'dry-run', cantos: cantos.length, duplicados: totalDuplicados }, null, 2))
  for (const d of detalhes) console.log(d)
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
