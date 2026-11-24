/**
 * Auditoria de cantos parecidos no banco (QA de deduplicação).
 *
 * Não grava nada. Lista:
 *  - duplicatas prováveis (mesmo vídeo ou título+autor muito próximos);
 *  - possíveis duplicatas editadas (título parecido + autor parecido);
 *  - versões com mesmo título e autores diferentes (normalmente intencionais).
 *
 * Uso (container):
 *   npx tsx scripts/auditar-cantos-similares.ts [--min-title=0.6] [--min-author=0.4]
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const STOP = new Set(
  'a o as os de da do das dos e em para com que um uma no na nos nas por ao aos se seu sua'.split(' ')
)

function norm(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function tokens(s: string): string[] {
  return norm(s)
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
}

function jaccard(a: string, b: string): number {
  const A = new Set(tokens(a))
  const B = new Set(tokens(b))
  if (!A.size || !B.size) return 0
  let inter = 0
  for (const x of A) if (B.has(x)) inter++
  return inter / (A.size + B.size - inter)
}

function parseArray(s: string | null | undefined): string[] {
  if (!s) return []
  try {
    const v = JSON.parse(s)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function extractCredito(obs: string | null | undefined): string {
  if (!obs) return ''
  const lines = obs.split('\n').map((l) => l.trim())
  const found = [...lines].reverse().find((l) => /^Créditos:\s*/i.test(l))
  return found ? found.replace(/^Créditos:\s*/i, '') : ''
}

function videoIds(urls: string[]): Set<string> {
  const out = new Set<string>()
  for (const u of urls) {
    const m = u.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/)
    if (m) out.add(m[1])
  }
  return out
}

function intersects(a: Set<string>, b: Set<string>): boolean {
  for (const x of a) if (b.has(x)) return true
  return false
}

async function main() {
  const minTitle =
    Number(process.argv.find((a) => a.startsWith('--min-title='))?.split('=')[1]) || 0.6
  const minAuthor =
    Number(process.argv.find((a) => a.startsWith('--min-author='))?.split('=')[1]) || 0.4
  const onlyNew =
    Number(process.argv.find((a) => a.startsWith('--only-new='))?.split('=')[1]) || 0

  const cantos = await prisma.canto.findMany({
    include: {
      links: { select: { url: true, tipo: true } },
      dias: { include: { dia: { select: { slug: true } } } },
    },
    orderBy: { id: 'asc' },
  })

  const rows = cantos.map((c) => {
    const artistas = parseArray(c.artistas)
    return {
      c,
      artistas,
      vids: videoIds(c.links.map((l) => l.url)),
      nome: c.nome,
      fonte: norm(c.fonteBiblica || ''),
      credito: norm(extractCredito(c.observacoes)),
    }
  })

  const duplicatas: any[] = []
  const compartilhado: any[] = []
  const editadas: any[] = []
  const versoes: any[] = []

  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i]
      const b = rows[j]
      const t = jaccard(a.nome, b.nome)
      const au = jaccard(a.artistas.join(' '), b.artistas.join(' '))
      const sameVideo = intersects(a.vids, b.vids)
      if (onlyNew && a.c.id < onlyNew && b.c.id < onlyNew) continue
      if (sameVideo) {
        if (t >= 0.8) duplicatas.push({ tipo: 'mesmo vídeo + título', t, au, a, b })
        else compartilhado.push({ tipo: 'vídeo compartilhado', t, au, a, b })
        continue
      }
      if (t >= 0.95) {
        const creditosDiferentes = !!a.credito && !!b.credito && a.credito !== b.credito
        const fontesDiferentes = !!a.fonte && !!b.fonte && a.fonte !== b.fonte
        if (creditosDiferentes || fontesDiferentes) {
          versoes.push({ t, au, a, b })
          continue
        }
        if (au >= 0.6) {
          duplicatas.push({ tipo: 'título+autor+versão', t, au, a, b })
          continue
        }
        versoes.push({ t, au, a, b })
        continue
      }
      if (t >= minTitle && au >= minAuthor) {
        editadas.push({ t, au, a, b })
      }
    }
  }

  const fmt = (x: any) =>
    `#${x.a.c.id} “${x.a.c.nome}” [${x.a.artistas.join('; ') || '—'}] × #${x.b.c.id} “${x.b.c.nome}” [${x.b.artistas.join('; ') || '—'}]` +
    ` · título ${x.t.toFixed(2)} / autor ${x.au.toFixed(2)}` +
    ` · vídeos ${[...x.a.vids].join(',') || '—'} / ${[...x.b.vids].join(',') || '—'}` +
    ` · refs ${x.a.c.fonteBiblica || '—'} / ${x.b.c.fonteBiblica || '—'}` +
    ` · dias ${x.a.c.dias.map((d) => d.dia.slug).join(',') || '—'} / ${x.b.c.dias.map((d) => d.dia.slug).join(',') || '—'}`

  console.log(
    JSON.stringify(
      {
        cantos: cantos.length,
        duplicatas: duplicatas.length,
        videos_compartilhados: compartilhado.length,
        possiveis_editadas: editadas.length,
        versoes_mesmo_titulo: versoes.length,
        minTitle,
        minAuthor,
        onlyNew,
      },
      null,
      2
    )
  )

  if (duplicatas.length) {
    console.log('\n## Duplicatas prováveis')
    for (const x of duplicatas) console.log(`- [${x.tipo}] ${fmt(x)}`)
  }
  if (compartilhado.length) {
    console.log('\n## Vídeos compartilhados (mesmo vídeo, títulos diferentes — pode ser genérico/compilação)')
    for (const x of compartilhado.slice(0, 50)) console.log(`- ${fmt(x)}`)
  }
  if (editadas.length) {
    console.log('\n## Possíveis duplicatas editadas (título/autor parecidos)')
    for (const x of editadas.slice(0, 100)) console.log(`- ${fmt(x)}`)
  }
  if (versoes.length) {
    console.log('\n## Versões com mesmo título e autores diferentes (normalmente intencionais)')
    for (const x of versoes.slice(0, 50)) console.log(`- ${fmt(x)}`)
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
