/**
 * Prepara a importação de cantos a partir de um post do Instagram + playlist do YouTube.
 *
 * Lê `extracao.md`, `youtube.json` e `youtube-details.json` de uma pasta de amostra,
 * casa os itens do post com os vídeos (alinhamento monotônico) e gera:
 *   - decisao.draft.json  (rascunho para revisão/edição)
 *   - matches.md          (relatório legível)
 *
 * NÃO grava no banco. Uso:
 *   npx tsx scripts/preparar-cantos-instagram.ts --dir docs/plans/.../dados/2026-tempo-comum-33
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

type Item = {
  ordem: number
  momento: string
  titulo: string
  creditos: string
  textoOriginal: string
  youtube?: Video & { score: number }
}

type Video = {
  id: string
  title: string
  channel: string
  url: string
  duration?: number
  description?: string
  autores?: string[]
  links?: { url: string; tipo: string; rotulo?: string }[]
}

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

function containment(a: string, b: string): number {
  const A = new Set(tokens(a))
  const B = new Set(tokens(b))
  if (!A.size || !B.size) return 0
  let inter = 0
  for (const x of A) if (B.has(x)) inter++
  return inter / Math.min(A.size, B.size)
}

function jaccard(a: string, b: string): number {
  const A = new Set(tokens(a))
  const B = new Set(tokens(b))
  if (!A.size || !B.size) return 0
  let inter = 0
  for (const x of A) if (B.has(x)) inter++
  return inter / (A.size + B.size - inter)
}

function titleSim(a: string, b: string): number {
  const na = norm(a)
  const nb = norm(b)
  if (!na || !nb) return 0
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) {
    const ratio = Math.min(na.length, nb.length) / Math.max(na.length, nb.length)
    return 0.75 + 0.25 * ratio
  }
  return Math.max(jaccard(a, b), containment(a, b))
}

const MOMENT_KEYWORDS: Record<string, string[]> = {
  'Refrão orante': ['refrao orante', 'refrao'],
  Abertura: ['entrada', 'abertura', 'canto de entrada'],
  Perdão: ['perdao', 'ato penitencial'],
  'Glória': ['gloria'],
  Salmo: ['salmo'],
  'Aclam. ao Evangelho': ['aclamacao', 'aleluia'],
  Ofertório: ['ofertorio', 'oferendas', 'apresentacao das oferendas'],
  Santo: ['santo'],
  Cordeiro: ['cordeiro'],
  Velas: ['vela', 'lamparina', 'coroa', 'acendimento'],
  Comunhão: ['comunhao'],
  Final: ['final', 'canto mariano', 'maria'],
}

function momentBonus(momento: string, videoTitle: string): number {
  const vt = norm(videoTitle)
  const keys = MOMENT_KEYWORDS[momento] || []
  return keys.some((k) => vt.includes(norm(k))) ? 1 : 0
}

function parseExtracao(md: string): Item[] {
  const chunks = md.split(/\n## /).slice(1)
  const items: Item[] = []
  let ordem = 0

  const mapping: Record<string, string | null> = {
    'Refrão orante inicial': 'Refrão orante',
    Abertura: 'Abertura',
    'Ato penitencial / Glória': null,
    Aspersão: 'Aspersão',
    'Salmo responsorial': 'Salmo',
    'Aclamação ao Evangelho': 'Aclam. ao Evangelho',
    'Apresentação das oferendas': 'Ofertório',
    'Santo / Cordeiro de Deus': null,
    'Acendimento da vela da coroa': 'Velas',
    Comunhão: 'Comunhão',
    Final: 'Final',
  }

  for (const chunk of chunks) {
    const lines = chunk.split('\n')
    const section = lines[0].trim()
    const momento = mapping[section]
    if (!momento) continue

    if (section === 'Salmo responsorial') {
      const refLine = lines.find((l) => /Refrão:/.test(l)) || ''
      const bold = refLine.match(/\*\*(.+?)\*\*/)?.[1] || ''
      const salmo = refLine.match(/\((Salmo\s+\d+\s*\(\d+\))\)/i)?.[1] || 'Salmo'
      const titulo = `${salmo} - ${bold.replace(/[“”"]/g, '').trim()}`
      for (const l of lines) {
        const m = l.match(/^\s{2,}- Música:\s*(.+)$/)
        if (!m) continue
        items.push({
          ordem: ++ordem,
          momento,
          titulo,
          creditos: `Música: ${m[1].trim()}`,
          textoOriginal: `Refrão: ${bold} (${salmo}) — Música: ${m[1].trim()}`,
        })
      }
      continue
    }

    if (section === 'Aclamação ao Evangelho') {
      const titleLine = lines.find((l) => /Título:/.test(l)) || ''
      const refLine = lines.find((l) => /Refrão:/.test(l)) || ''
      const bold =
        titleLine.match(/\*\*(.+?)\*\*/)?.[1] ||
        refLine.match(/\*\*(.+?)\*\*/)?.[1] ||
        lines.join('\n').match(/\*\*(.+?)\*\*/)?.[1] ||
        ''
      const titulo = bold.replace(/[“”"]/g, '').trim() || 'Aclamação ao Evangelho'
      for (const l of lines) {
        const m = l.match(/^\s{2,}- Música:\s*(.+)$/)
        if (!m) continue
        items.push({
          ordem: ++ordem,
          momento,
          titulo,
          creditos: `Música: ${m[1].trim()}`,
          textoOriginal: `Aclamação — Música: ${m[1].trim()}`,
        })
      }
      continue
    }

    for (const line of lines) {
      const m = line.match(/^- \*\*(.+?)\*\*(.*)$/)
      if (!m) continue
      const titulo = m[1].trim()
      if (/não lista cantos/i.test(titulo)) continue
      const rest = m[2] || ''
      const creditos = rest.includes(' — ') ? rest.split(' — ').pop()!.trim() : ''
      items.push({
        ordem: ++ordem,
        momento,
        titulo,
        creditos,
        textoOriginal: line.replace(/^- /, '').trim(),
      })
    }
  }

  return items
}

const SOURCE_NAMES = /^(missal romano|liturgia das horas|gradual romano|lecionario dominical|lecionário dominical|cpd|mr|gr|lh|biblia|bíblia)$/i

function autoresDoItem(creditos: string): string[] {
  const out: string[] = []
  for (const part of (creditos || '').split(';')) {
    const m = part.match(
      /^\s*(Letra e Música|Versão da Letra e Música|Música e arranjo|Música|Letra|Texto|Versão|Adapt\.|Arranjo|Compositor|Autor)\s*:\s*(.+)$/i
    )
    if (!m) {
      const t = part.trim()
      if (t && t.length <= 80 && !SOURCE_NAMES.test(t)) out.push(t)
      continue
    }
    const val = m[2].trim()
    if (SOURCE_NAMES.test(val)) continue
    if (/^(R\.|E\.)?\s*(Sl|Jr|Mt|Mc|Lc|Jo|Is|Gn|Ex|Dt|Rm|1Cor|2Cor|Hb|Ap)\b/i.test(val)) continue
    out.push(val)
  }
  return [...new Set(out)]
}

function scoreItem(item: Item, video: Video): number {
  const t = titleSim(item.titulo, video.title)
  const itemAuthors = autoresDoItem(item.creditos)
  const videoAuthors = [...(video.autores || []), video.channel].join(' ')
  const aJ = jaccard(itemAuthors.join(' '), videoAuthors)
  const aC = containment(item.creditos || item.titulo, `${video.channel} ${video.title} ${(video.autores || []).join(' ')}`)
  const a = Math.max(aJ, 0.8 * aC)
  const m = momentBonus(item.momento, video.title)
  return 0.55 * t + 0.35 * a + 0.1 * m
}

function align(items: Item[], videos: Video[]) {
  const n = items.length
  const m = videos.length
  const GAP = -0.5
  const MIN = 0.33
  const NEG = -1e9
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0))
  for (let i = 1; i <= n; i++) dp[i][0] = dp[i - 1][0] + GAP
  for (let j = 1; j <= m; j++) dp[0][j] = dp[0][j - 1] + GAP

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const raw = scoreItem(items[i - 1], videos[j - 1])
      const s = raw >= MIN ? raw : NEG
      dp[i][j] = Math.max(
        dp[i - 1][j - 1] + s,
        dp[i - 1][j] + GAP,
        dp[i][j - 1] + GAP
      )
    }
  }

  const pairs: { item: number; video: number; score: number }[] = []
  let i = n
  let j = m
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const raw = scoreItem(items[i - 1], videos[j - 1])
      const s = raw >= MIN ? raw : NEG
      if (s > NEG / 2 && Math.abs(dp[i][j] - (dp[i - 1][j - 1] + s)) < 1e-9) {
        pairs.push({ item: i - 1, video: j - 1, score: s })
        i--
        j--
        continue
      }
    }
    if (i > 0 && Math.abs(dp[i][j] - (dp[i - 1][j] + GAP)) < 1e-9) {
      i--
    } else {
      j--
    }
  }
  pairs.reverse()
  return pairs
}

function main() {
  const arg = process.argv.find((a) => a.startsWith('--dir=')) || ''
  const dirArg = arg ? arg.split('=')[1] : 'docs/plans/cadastro-automatico-cantos/dados/2026-tempo-comum-33'
  const dir = resolve(dirArg)

  const md = readFileSync(join(dir, 'extracao.md'), 'utf8')
  const ytJson = join(dir, 'youtube.json')
  const ytJsonl = join(dir, 'youtube.jsonl')
  let yt: any
  if (existsSync(ytJson)) {
    yt = JSON.parse(readFileSync(ytJson, 'utf8'))
  } else if (existsSync(ytJsonl)) {
    const rows = readFileSync(ytJsonl, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l))
    yt = {
      playlist_id: rows[0]?.playlist_id,
      playlist_title: rows[0]?.playlist_title,
      playlist_channel: rows[0]?.playlist_channel,
      videos: rows.map((r: any) => ({
        id: r.id,
        title: r.title,
        channel: r.channel,
        duration: r.duration,
        url: r.url || `https://www.youtube.com/watch?v=${r.id}`,
      })),
    }
  } else {
    throw new Error(`Não encontrei youtube.json nem youtube.jsonl em ${dir}`)
  }
  const details = JSON.parse(readFileSync(join(dir, 'youtube-details.json'), 'utf8'))

  const items = parseExtracao(md)
  const detailsById = new Map<string, any>((details.itens || []).map((d: any) => [d.id, d]))
  const videos: Video[] = (yt.videos || []).map((v: any) => ({
    id: v.id,
    title: v.title,
    channel: v.channel,
    url: v.url || `https://www.youtube.com/watch?v=${v.id}`,
    duration: v.duration,
    description: detailsById.get(v.id)?.descricao,
    autores: detailsById.get(v.id)?.autores || [],
    links: detailsById.get(v.id)?.links || [],
  }))

  const pairs = align(items, videos)

  const assigned = new Map<number, number>()
  for (const p of pairs) assigned.set(p.item, p.video)

  const ovPath = join(dir, 'overrides.json')
  const overrides: Record<string, string | null> = existsSync(ovPath)
    ? JSON.parse(readFileSync(ovPath, 'utf8'))
    : {}
  const itemByOrdem = new Map(items.map((it, idx) => [String(it.ordem), idx]))
  const videoById = new Map(videos.map((v, idx) => [v.id, idx]))
  for (const [ordem, vid] of Object.entries(overrides)) {
    const itemIdx = itemByOrdem.get(String(ordem))
    if (itemIdx == null) {
      console.warn(`Override ignorado: item ${ordem} não existe`)
      continue
    }
    if (vid === null) {
      assigned.delete(itemIdx)
      continue
    }
    const videoIdx = videoById.get(String(vid))
    if (videoIdx == null) {
      console.warn(`Override ignorado: vídeo ${vid} não existe`)
      continue
    }
    for (const [it, v] of [...assigned]) {
      if (v === videoIdx && it !== itemIdx) assigned.delete(it)
    }
    assigned.set(itemIdx, videoIdx)
  }

  for (const [itemIdx, videoIdx] of assigned) {
    const item = items[itemIdx]
    const video = videos[videoIdx]
    const raw = pairs.find((p) => p.item === itemIdx && p.video === videoIdx)?.score ?? scoreItem(item, video)
    item.youtube = { ...video, score: Number(raw.toFixed(3)) }
  }

  const usedItems = new Set(assigned.keys())
  const usedVideos = new Set(assigned.values())
  const naoCasados = items.filter((_, idx) => !usedItems.has(idx))
  const sobraram = videos.filter((_, idx) => !usedVideos.has(idx))

  const out = {
    meta: {
      geradoEm: new Date().toISOString(),
      fonte: dir,
      totalItens: items.length,
      totalVideos: videos.length,
      casados: pairs.length,
      naoCasados: naoCasados.length,
      videosSobrando: sobraram.length,
    },
    itens: items.map((it) => ({
      ordem: it.ordem,
      momento: it.momento,
      extraido: {
        titulo: it.titulo,
        creditos: it.creditos,
        autores: autoresDoItem(it.creditos),
        textoOriginal: it.textoOriginal,
      },
      youtube: it.youtube
        ? {
            videoId: it.youtube.id,
            titulo: it.youtube.title,
            canal: it.youtube.channel,
            url: it.youtube.url,
            score: it.youtube.score,
            links: it.youtube.links,
          }
        : null,
    })),
    naoCasados: naoCasados.map((it) => ({
      ordem: it.ordem,
      momento: it.momento,
      titulo: it.titulo,
      creditos: it.creditos,
    })),
    videosSobrando: sobraram.map((v) => ({ id: v.id, title: v.title, channel: v.channel })),
  }

  writeFileSync(join(dir, 'decisao.draft.json'), JSON.stringify(out, null, 2))

  const lines: string[] = [
    '# Casamento post ↔ playlist (rascunho)',
    '',
    `- Itens: **${items.length}** · vídeos: **${videos.length}** · casados: **${pairs.length}**`,
    `- Não casados: **${naoCasados.length}** · vídeos sobrando: **${sobraram.length}**`,
    '',
    '| # | Momento | Item do post | Vídeo | Score |',
    '|---|---|---|---|---|',
  ]
  for (const it of items) {
    const ytCell = it.youtube ? `${it.youtube.title} — ${it.youtube.channel}` : '—'
    const score = it.youtube ? it.youtube.score.toFixed(2) : ''
    lines.push(`| ${it.ordem} | ${it.momento} | ${it.titulo} | ${ytCell} | ${score} |`)
  }
  lines.push('', '## Não casados', '')
  for (const it of naoCasados) lines.push(`- #${it.ordem} [${it.momento}] **${it.titulo}** — ${it.creditos}`)
  lines.push('', '## Vídeos sobrando', '')
  for (const v of sobraram) lines.push(`- \`${v.id}\` — ${v.title} (${v.channel})`)
  writeFileSync(join(dir, 'matches.md'), lines.join('\n') + '\n')

  console.log(JSON.stringify(out.meta, null, 2))
  console.log(`\nGerado: ${join(dir, 'decisao.draft.json')}`)
  console.log(`Relatório: ${join(dir, 'matches.md')}`)
}

main()
