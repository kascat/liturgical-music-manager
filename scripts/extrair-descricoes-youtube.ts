/**
 * Extrai descrições/metadados dos vídeos de uma playlist já listada.
 *
 * Entrada: `youtube.json` (ou `youtube.jsonl`) na pasta `--dir`.
 * Saída: `youtube-details.json` com autores, referências bíblicas e links
 * classificados (Cifra/Partitura/Audio/Video/Social/Outro).
 *
 * Requer `yt-dlp` no ambiente (já existe na imagem Docker).
 *
 * Uso:
 *   npx tsx scripts/extrair-descricoes-youtube.ts --dir=<pasta> [--limit=5]
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

type Video = { id: string; title: string; channel: string; url: string; duration?: number }
type Link = { url: string; tipo: string; rotulo: string }
type Detail = {
  id: string
  title: string
  channel: string
  desc_len: number
  descricao: string
  autores: string[]
  referencias: string[]
  links: Link[]
}

const BOOKS =
  'Gn|Ex|Lv|Nm|Dt|Js|Jz|Rt|1Sm|2Sm|1Rs|2Rs|1Cr|2Cr|Esd|Ne|Tb|Jt|Est|1Mc|2Mc|Jó|Sl|Pr|Ecl|Ct|Sb|Eclo|Is|Jr|Lm|Br|Ez|Dn|Os|Jl|Am|Ab|Jn|Mq|Na|Hab|Sf|Ag|Zc|Ml|Mt|Mc|Lc|Jo|At|Rm|1Cor|2Cor|Gl|Ef|Fl|Cl|1Ts|2Ts|1Tm|2Tm|Tt|Fm|Hb|Tg|1Pd|2Pd|1Jo|2Jo|3Jo|Jd|Ap'
const REF_RE = new RegExp(
  `\\b(?:${BOOKS})\\s*\\d+(?:\\s*[.,]\\s*\\d+(?:[a-z])?)*(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?(?:[a-z])?)?`,
  'gi'
)

function norm(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function cleanUrl(u: string): string {
  let url = u.trim().replace(/[.,;:]+$/, '')
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtube.com') && parsed.pathname === '/redirect') {
      const q = parsed.searchParams.get('q')
      if (q) url = q
    }
  } catch {}
  return url
}

function labelFor(desc: string, rawUrl: string): string {
  const lines = desc.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.includes(rawUrl)) continue
    const before = line.split(rawUrl)[0].replace(/^[\s:–—-•👉]+/, '').trim()
    if (before.length >= 4) return before.slice(0, 140)
    for (let j = i - 1; j >= 0; j--) {
      const prev = lines[j].replace(/^[\s:–—-•👉]+/, '').trim()
      if (prev) return prev.slice(-140)
    }
    return ''
  }
  return ''
}

function hostOf(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return ''
  }
}

function classify(u: string, label: string): string {
  const h = hostOf(u)
  const s = label.toLowerCase()
  if (h === 'datacifra.com') return 'Cifra'
  if (h === 'musescore.com') return 'Partitura'
  if (h.startsWith('partituras.paulinas')) return 'Partitura'
  if (h.startsWith('hinariocatolico')) return 'Partitura'
  if (h.includes('arquidiocesedegoiania')) return 'Partitura'
  if (h === 'drive.google.com' || h === 'docs.google.com') {
    const p = ['partitura', 'score', 'mscz', 'msc'].some((k) => s.includes(k))
    const c = ['cifra', 'cifrado'].some((k) => s.includes(k))
    if (p && c) return 'Partitura+Cifra'
    if (p) return 'Partitura'
    if (c) return 'Cifra'
    return 'Drive (indefinido)'
  }
  if (h === 'mega.nz') return s.includes('partitura') || s.includes('score') ? 'Partitura' : 'Outro (avaliar)'
  if (h.includes('a12.com')) return 'Cifra'
  if (h === 'musicocatolico.org') {
    if (s.includes('cifra') && s.includes('partitura')) return 'Partitura+Cifra'
    return s.includes('cifra') ? 'Cifra' : s.includes('partitura') ? 'Partitura' : 'Outro (avaliar)'
  }
  if (h === 'cantodiario.com.br' || h === 'williandamasceno.com.br') {
    return s.includes('cifra') || !s.includes('partitura') ? 'Cifra' : 'Partitura+Cifra'
  }
  if (['bfan.link', 'spotify.link', 'spoti.fi'].includes(h)) return 'Audio/Playback'
  if (['youtube.com', 'youtu.be', 'm.youtube.com'].includes(h)) return 'Video'
  if (
    ['instagram.com', 'facebook.com', 'tiktok.com', 'twitter.com', 'x.com', 'apoia.se', 'linktr.ee', 't.me', 'wa.me', 'whatsapp.com'].some(
      (x) => h.includes(x)
    )
  ) {
    return 'Social (ignorar)'
  }
  if (h === 'amzn.to') return 'Afiliado (ignorar)'
  if (h === 'bit.ly' || h === 'wp.me') {
    if (s.includes('cifra')) return 'Cifra'
    if (s.includes('partitura')) return 'Partitura'
    return 'Outro (avaliar)'
  }
  if (s.includes('cifra') && s.includes('partitura')) return 'Partitura+Cifra'
  if (s.includes('cifra')) return 'Cifra'
  if (s.includes('partitura') || s.includes('apostila') || s.includes('score')) return 'Partitura'
  return 'Outro (avaliar)'
}

const GENERIC =
  /(provided to|released on|auto-generated|paulus digital|direitos reservados|℗|^liturgia|^salmos|^cantos do hinário|^coral |^coro |^edições cnbb|^cnbb|^lecionário|^missal|^gradual|^liturgia das horas)/i

function extractAuthors(desc: string, title: string): string[] {
  const names: string[] = []
  const labels = [
    'Composer:',
    'Lyricist:',
    'Compositor:',
    'Música:',
    'Letra:',
    'Autor:',
    'Autoria:',
    'Música e Reflexão:',
    'Versão:',
    'Arranjo:',
    'Adapt.:',
  ]
  for (const line of desc.split('\n')) {
    for (const lab of labels) {
      if (!line.toLowerCase().includes(lab.toLowerCase())) continue
      const val = line.includes(':') ? line.split(':').slice(1).join(':') : line
      for (const part of val.split(/\s*[/;]\s*/)) {
        const p = part.trim().replace(/^[\s:–—-•👉]+/, '')
        if (p && !GENERIC.test(p)) names.push(p)
      }
    }
    if (line.includes('·')) {
      for (const part of line.split('·')) {
        const p = part.trim().replace(/^[\s:–—-•👉]+/, '')
        if (!p || GENERIC.test(p)) continue
        if (/^\d{4}-\d{2}-\d{2}$/.test(p)) continue
        names.push(p)
      }
    }
  }
  const out: string[] = []
  const nt = norm(title)
  for (const n of names) {
    const clean = n.replace(/\s+/g, ' ').trim()
    if (!clean) continue
    const nn = norm(clean)
    if (nn && nt.includes(nn) && nn.length > nt.length * 0.7) continue
    if (out.some((x) => norm(x) === nn)) continue
    out.push(clean)
  }
  return out.slice(0, 12)
}

function extractRefs(desc: string): string[] {
  const out: string[] = []
  for (const m of desc.matchAll(REF_RE)) {
    const r = m[0].replace(/\s+/g, ' ').replace(/[.;,\s]+$/, '').trim()
    if (r && !out.includes(r)) out.push(r)
  }
  return out.slice(0, 12)
}

function loadVideos(dir: string): { videos: Video[]; meta: any } {
  const json = join(dir, 'youtube.json')
  const jsonl = join(dir, 'youtube.jsonl')
  if (existsSync(json)) {
    const d = JSON.parse(readFileSync(json, 'utf8'))
    return { videos: d.videos || [], meta: d }
  }
  if (existsSync(jsonl)) {
    const rows = readFileSync(jsonl, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l))
    return {
      meta: {
        playlist_id: rows[0]?.playlist_id,
        playlist_title: rows[0]?.playlist_title,
        playlist_channel: rows[0]?.playlist_channel,
      },
      videos: rows.map((r: any) => ({
        id: r.id,
        title: r.title,
        channel: r.channel,
        duration: r.duration,
        url: r.url || `https://www.youtube.com/watch?v=${r.id}`,
      })),
    }
  }
  throw new Error(`Não encontrei youtube.json nem youtube.jsonl em ${dir}`)
}

function main() {
  const dirArg =
    process.argv.find((a) => a.startsWith('--dir='))?.split('=')[1] ||
    'docs/plans/cadastro-automatico-cantos/dados/2026-tempo-comum-33'
  const dir = resolve(dirArg)
  const limitArg = process.argv.find((a) => a.startsWith('--limit='))?.split('=')[1]
  const limit = limitArg ? Number(limitArg) : null

  const { videos, meta } = loadVideos(dir)
  const alvo = limit ? videos.slice(0, limit) : videos
  const itens: Detail[] = []
  const indisponiveis: { id: string; motivo: string }[] = []

  for (let i = 0; i < alvo.length; i++) {
    const v = alvo[i]
    const url = v.url || `https://www.youtube.com/watch?v=${v.id}`
    const p = spawnSync(
      'yt-dlp',
      ['--skip-download', '--dump-json', '--no-warnings', '--socket-timeout', '15', url],
      { encoding: 'utf8', timeout: 60000, maxBuffer: 20 * 1024 * 1024 }
    )
    if (p.status !== 0 || !p.stdout?.trim()) {
      indisponiveis.push({ id: v.id, motivo: (p.stderr || 'falha').slice(0, 160) })
      continue
    }
    let d: any
    try {
      d = JSON.parse(p.stdout)
    } catch {
      indisponiveis.push({ id: v.id, motivo: 'JSON inválido' })
      continue
    }
    const desc = d.description || ''
    const urls = [...new Set([...desc.matchAll(/https?:\/\/[^\s<>")\]]+/g)].map((m) => cleanUrl(m[0])))]
    const links: Link[] = []
    for (const raw of urls) {
      const rotulo = labelFor(desc, raw)
      links.push({ url: raw, tipo: classify(raw, rotulo), rotulo })
    }
    itens.push({
      id: v.id,
      title: d.title || v.title,
      channel: d.channel || v.channel,
      desc_len: desc.length,
      descricao: desc,
      autores: extractAuthors(desc, d.title || v.title),
      referencias: extractRefs(desc),
      links,
    })
    if ((i + 1) % 10 === 0) console.log(`progresso ${i + 1}/${alvo.length}`)
  }

  const out = {
    fonte: 'yt-dlp --skip-download --dump-json',
    playlist: meta,
    videos: itens.length,
    indisponiveis,
    itens,
  }
  writeFileSync(join(dir, 'youtube-details.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify({ videos: itens.length, indisponiveis: indisponiveis.length, arquivo: join(dir, 'youtube-details.json') }, null, 2))
}

try {
  main()
} catch (e: any) {
  console.error(e?.message || e)
  process.exitCode = 1
}
