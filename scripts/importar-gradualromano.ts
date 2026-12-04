/**
 * Importa os cantos (melodias) das antífonas do gradualromano.com.br e os vídeos dos
 * salmos do Pocket Terço para os dias da 1ª semana do Advento.
 *
 * - Lê os JSONs de trabalho em `data/liturgia/conteudo/dias/<slug>.json`:
 *   - antífonas de entrada/ofertório/comunhão (variante gradual) → `melodia` (gradualromano);
 *   - salmo → `video` (YouTube do PT).
 * - Busca cada página do gradualromano, extrai as melodias (YouTube, compositores,
 *   partitura, cifra) do JSON SSR (Next.js).
 * - Busca metadados/descrição do YouTube (yt-dlp) e aproveita links de partitura/cifra.
 * - Cria/enriquece os cantos e vincula ao dia (`CantoDia`), à semana (`advento-1`, para o
 *   Gradual do domingo que vale nas férias) e ao item de conteúdo (`CantoConteudo`).
 * - Novos cantos entram com `naoListar=true`, `rascunho=true`, `sugestao=true`.
 *
 * Uso (container):
 *   npx tsx scripts/importar-gradualromano.ts [--dias=slug1,slug2] [--apply]
 */
import { PrismaClient } from '@prisma/client'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const prisma = new PrismaClient()
const args = process.argv.slice(2)
const arg = (n: string) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1]
const apply = args.includes('--apply')
const DIR = resolve('data/liturgia/conteudo/dias')
const DIAS = (arg('dias') ||
  'adv-s1-dom,adv-s1-seg,adv-s1-ter,adv-s1-qua,adv-s1-qui,adv-s1-sex,adv-s1-sab')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const WEEKDAY: Record<string, string> = {
  'segunda-feira': 'adv-s1-seg',
  'terca-feira': 'adv-s1-ter',
  'terça-feira': 'adv-s1-ter',
  'quarta-feira': 'adv-s1-qua',
  'quinta-feira': 'adv-s1-qui',
  'sexta-feira': 'adv-s1-sex',
  'sabado': 'adv-s1-sab',
  'sábado': 'adv-s1-sab',
}
const MOMENTO: Record<string, string> = {
  entrada: 'Abertura',
  ofertorio: 'Ofertório',
  comunhao: 'Comunhão',
}
const SLOT: Record<string, string> = {
  entrada: 'antifona_entrada',
  ofertorio: 'antifona_ofertorio',
  comunhao: 'antifona_comunhao',
}

function norm(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
function videoId(url: string): string | null {
  const m = (url || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/)
  return m?.[1] || null
}
function tipoDoUrl(url: string): string | null {
  if (/-entrada(-|$)/.test(url)) return 'entrada'
  if (/-ofertorio(-|$)/.test(url)) return 'ofertorio'
  if (/-comunhao(-|$)/.test(url)) return 'comunhao'
  if (/\/entrada/.test(url)) return 'entrada'
  if (/\/ofertorio/.test(url)) return 'ofertorio'
  if (/\/comunhao/.test(url)) return 'comunhao'
  return null
}
function cicloDoUrl(url: string): string | null {
  const m = url.match(/-(a|b|c)$/)
  return m ? m[1].toUpperCase() : null
}
function slugDoUrl(url: string): string | null {
  for (const [k, v] of Object.entries(WEEKDAY)) {
    if (url.includes(`-${k}-`)) return v
  }
  return null
}

function extrairObjeto(s: string, start: number): string | null {
  let depth = 0
  let inStr = false
  let esc = false
  for (let i = start; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      if (esc) esc = false
      else if (ch === '\\') esc = true
      else if (ch === '"') inStr = false
    } else if (ch === '"') inStr = true
    else if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) return s.slice(start, i + 1)
    }
  }
  return null
}

type Melodia = {
  youtubeVideoId: string
  youtubeUrl: string
  composers: string[]
  scoreUrl?: string | null
  chordSheetUrl?: string | null
  languageVersion?: string
}

async function fetchGradual(url: string): Promise<{ celebracao: string; itemType: string; variant: string; ref: string; melodias: Melodia[] } | null> {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) return null
  const html = await res.text()
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)]
    .map((m) => {
      try {
        return JSON.parse('"' + m[1] + '"')
      } catch {
        return ''
      }
    })
    .join('\n')
  const i = chunks.indexOf('"selectedItem"')
  if (i < 0) return null
  const start = chunks.indexOf('{', i)
  const raw = extrairObjeto(chunks, start)
  if (!raw) return null
  let obj: any
  try {
    obj = JSON.parse(raw)
  } catch {
    return null
  }
  const ativo = (obj.variants || []).find((v: any) => v.id === obj.activeVariantId) || obj.variants?.[0] || {}
  return {
    celebracao: obj.celebration?.title || '',
    itemType: obj.itemType || '',
    variant: ativo.variantLabel || ativo.cycleScope || '',
    ref: ativo.vernacularReferenceDisplay || ativo.latinReferenceDisplay || '',
    melodias: (obj.melodies || [])
      .filter((m: any) => m.youtubeVideoId)
      .map((m: any) => ({
        youtubeVideoId: m.youtubeVideoId,
        youtubeUrl: m.youtubeUrl || `https://www.youtube.com/watch?v=${m.youtubeVideoId}`,
        composers: (m.composers || []).map((c: any) => String(c.displayName || '').trim()).filter(Boolean),
        scoreUrl: m.scoreUrl || null,
        chordSheetUrl: m.chordSheetUrl || null,
        languageVersion: m.languageVersion || '',
      })),
  }
}

type Yt = { title: string; channel: string; description: string; uploader: string }
function ytMeta(id: string): Yt | null {
  const r = spawnSync(
    'yt-dlp',
    ['--skip-download', '--dump-single-json', '--no-warnings', `https://www.youtube.com/watch?v=${id}`],
    { encoding: 'utf8', maxBuffer: 1024 * 1024 * 20 }
  )
  if (r.status !== 0) return null
  try {
    const d = JSON.parse(r.stdout)
    return {
      title: String(d.title || '').trim(),
      channel: String(d.channel || d.uploader || '').trim(),
      description: String(d.description || ''),
      uploader: String(d.uploader || '').trim(),
    }
  } catch {
    return null
  }
}

function linksDaDescricao(desc: string): { url: string; tipo: string; rotulo: string }[] {
  const out: { url: string; tipo: string; rotulo: string }[] = []
  for (const m of desc.matchAll(/https?:\/\/[^\s)]+/g)) {
    const url = m[0].replace(/[.,;]+$/, '')
    if (/instagram|facebook|youtu\.be|youtube\.com|whatsapp|t\.me/i.test(url)) continue
    const ctx = desc.slice(Math.max(0, (m.index || 0) - 60), (m.index || 0) + 20).toLowerCase()
    if (/partitura|score|pdf|mscz/.test(ctx)) out.push({ url, tipo: 'Partitura', rotulo: 'Partitura (YouTube)' })
    else if (/cifra|chord/.test(ctx)) out.push({ url, tipo: 'Cifra', rotulo: 'Cifra (YouTube)' })
  }
  return out
}

async function cantoPorVideo(id: string) {
  const link = await prisma.link.findFirst({
    where: { tipo: 'Video', OR: [{ url: { contains: id } }, { url: { contains: `v=${id}` } }] },
    include: { canto: true },
  })
  return link?.canto || null
}

async function upsertCanto(opts: {
  nome: string
  artistas: string[]
  fonteBiblica: string
  momento: string
  nota: string
  links: { url: string; tipo: string; descricao?: string; exibirVisualizacao?: boolean; exibirPartitura?: boolean }[]
  diaSlug: string
  semana: string | null
  diaConteudoId: number | null
  anos: string[]
  existingId?: number | null
}) {
  const nome = opts.nome.trim() || 'Antífona'
  const artistaStr = JSON.stringify([...new Set(opts.artistas.filter(Boolean))])
  const existing = opts.existingId
    ? await prisma.canto.findUnique({ where: { id: opts.existingId }, include: { links: true } })
    : await prisma.canto.findFirst({ where: { nome, artistas: artistaStr }, include: { links: true } })
  const dataBase = {
    nome,
    artistas: artistaStr,
    fonteBiblica: opts.fonteBiblica || null,
    momentos: JSON.stringify([opts.momento]),
    naoListar: false,
    rascunho: true,
    sugestao: true,
    nota: opts.nota,
  }
  let canto = existing
  if (!canto) {
    canto = await prisma.canto.create({ data: dataBase })
    for (const l of opts.links) {
      await prisma.link.create({
        data: {
          cantoId: canto.id,
          url: l.url,
          tipo: l.tipo,
          descricao: l.descricao || null,
          exibirVisualizacao: l.exibirVisualizacao ?? false,
          exibirPartitura: l.exibirPartitura ?? false,
        },
      })
    }
  } else {
    const existentes = new Set(canto.links.map((l) => `${l.url}|${l.tipo}`))
    for (const l of opts.links) {
      if (existentes.has(`${l.url}|${l.tipo}`)) continue
      await prisma.link.create({
        data: {
          cantoId: canto.id,
          url: l.url,
          tipo: l.tipo,
          descricao: l.descricao || null,
          exibirVisualizacao: l.exibirVisualizacao ?? false,
          exibirPartitura: l.exibirPartitura ?? false,
        },
      })
    }
    const momentos = [...new Set([...JSON.parse(canto.momentos || '[]'), opts.momento])]
    await prisma.canto.update({
      where: { id: canto.id },
      data: {
        momentos: JSON.stringify(momentos),
        naoListar: false,
        rascunho: true,
        sugestao: !canto.cifra,
        nota: (canto.nota || '').includes(opts.nota) ? canto.nota : [canto.nota, opts.nota].filter(Boolean).join('\n\n'),
      },
    })
  }
  const dia = await prisma.diasLiturgicos.findUnique({ where: { slug: opts.diaSlug } })
  if (!dia) throw new Error(`Dia não encontrado: ${opts.diaSlug}`)
  await prisma.cantoDia.upsert({
    where: { cantoId_diaId: { cantoId: canto.id, diaId: dia.id } },
    create: { cantoId: canto.id, diaId: dia.id, anos: JSON.stringify(opts.anos), paridades: '[]' },
    update: {},
  })
  if (opts.semana) {
    const semanas = new Set([...JSON.parse(canto.semanas || '[]'), opts.semana])
    await prisma.canto.update({ where: { id: canto.id }, data: { semanas: JSON.stringify([...semanas]) } })
  }
  if (opts.diaConteudoId) {
    await prisma.cantoConteudo.upsert({
      where: { cantoId_diaConteudoId: { cantoId: canto.id, diaConteudoId: opts.diaConteudoId } },
      create: { cantoId: canto.id, diaConteudoId: opts.diaConteudoId, observacao: opts.nota },
      update: {},
    })
  }
  return canto
}

async function diaConteudoId(diaSlug: string, slot: string, gradual: boolean, ciclo?: string) {
  const dc = await prisma.diaConteudo.findFirst({
    where: {
      diaSlug,
      slot,
      ...(gradual ? { variante: 'gradual' } : {}),
      ...(ciclo ? { ciclo } : {}),
    },
    select: { id: true },
    orderBy: { id: 'asc' },
  })
  return dc?.id || null
}

async function main() {
  const urls = new Map<string, { tipo: string; target: string; semana: string | null; ciclo: string | null }>()
  const salmos: { slug: string; item: any }[] = []

  for (const slug of DIAS) {
    const p = resolve(DIR, `${slug}.json`)
    if (!existsSync(p)) {
      console.warn('sem JSON:', slug)
      continue
    }
    const d = JSON.parse(readFileSync(p, 'utf8'))
    for (const i of d.itens || []) {
      if (i.slot === 'salmo_1' && i.video) salmos.push({ slug, item: i })
      const isAnt =
        i.slot === 'antifona_entrada' ||
        i.slot === 'antifona_ofertorio' ||
        i.slot === 'antifona_comunhao'
      if (!isAnt || !i.melodia || !/\/a\//.test(i.melodia)) continue
      const tipo = tipoDoUrl(i.melodia) || (i.slot === 'antifona_ofertorio' ? 'ofertorio' : i.slot.replace('antifona_', ''))
      const slugSemana = slugDoUrl(i.melodia)
      let target = slug
      let semana: string | null = null
      if (slugSemana) {
        target = slugSemana
      } else if (slug !== 'adv-s1-dom' && /1o-domingo-do-advento/.test(i.melodia)) {
        // O Gradual do domingo vale nas férias (extensão): já entra pelo domingo + semana.
        continue
      } else if (slug === 'adv-s1-dom') {
        target = 'adv-s1-dom'
        semana = 'advento-1'
      }
      const ciclo = cicloDoUrl(i.melodia)
      if (!urls.has(i.melodia)) urls.set(i.melodia, { tipo, target, semana, ciclo })
    }
  }

  const resumo = { modo: apply ? 'apply' : 'dry-run', urls: urls.size, salmos: salmos.length, cantos: 0, melodias: 0, erros: [] as string[] }

  for (const [url, meta] of urls) {
    const page = await fetchGradual(url)
    if (!page) {
      resumo.erros.push(`gradualromano: ${url}`)
      continue
    }
    const slot = SLOT[meta.tipo] || 'antifona_entrada'
    for (const m of page.melodias) {
      const yt = ytMeta(m.youtubeVideoId)
      const nome = (yt?.title || `${page.itemType || meta.tipo} — ${page.celebracao}`).split(' | ')[0].trim()
      const artistas = m.composers.length ? m.composers : yt?.channel ? [yt.channel] : []
      const links = [
        { url: m.youtubeUrl, tipo: 'Video', descricao: 'Vídeo (YouTube)', exibirVisualizacao: true },
        ...(m.scoreUrl ? [{ url: m.scoreUrl, tipo: 'Partitura', descricao: 'Partitura (gradualromano)' }] : []),
        ...(m.chordSheetUrl ? [{ url: m.chordSheetUrl, tipo: 'Cifra', descricao: 'Cifra (gradualromano)' }] : []),
      ]
      for (const l of yt ? linksDaDescricao(yt.description) : []) links.push(l as any)
      const nota = `[gradualromano 2026-11-28] Fonte: ${url}\n${page.itemType || meta.tipo} — ${page.celebracao}${page.variant ? ` (${page.variant})` : ''}\nCompositor(es): ${m.composers.join(', ') || '—'}\nCanal: ${yt?.channel || '—'}\nConferir correspondência da antífona.`
      resumo.melodias++
      resumo.cantos++
      const existente = await cantoPorVideo(m.youtubeVideoId)
      if (apply) {
        const dcId = await diaConteudoId(meta.target, slot, meta.tipo !== 'ofertorio', meta.ciclo || undefined)
        await upsertCanto({
          existingId: existente?.id || null,
          nome,
          artistas,
          fonteBiblica: page.ref,
          momento: MOMENTO[meta.tipo] || 'Abertura',
          nota,
          links,
          diaSlug: meta.target,
          semana: meta.semana,
          diaConteudoId: dcId,
          anos: meta.ciclo ? [meta.ciclo] : [],
        })
      }
    }
  }

  // Salmos do PT
  for (const { slug, item } of salmos) {
    const id = videoId(item.video)
    if (!id) continue
    const yt = ytMeta(id)
    const ref = String(item.referencia || 'Salmo').replace(/^Sl\s*/i, '')
    const nome = `Salmo ${ref}${item.refrao ? ` - ${item.refrao}` : ''}`
    const ciclo = item.ciclo && item.ciclo !== '*' ? [item.ciclo] : []
    const nota = `[PT salmo 2026-11-28] Fonte: ${item.video}\nSalmo do dia ${slug}; vídeo do Pocket Terço.\nCanal: ${yt?.channel || '—'}\nConferir.`
    resumo.melodias++
    resumo.cantos++
    const existente = await cantoPorVideo(id)
    if (apply) {
      const dcId = await diaConteudoId(slug, 'salmo_1', false, item.ciclo !== '*' ? item.ciclo : undefined)
      await upsertCanto({
        existingId: existente?.id || null,
        nome,
        artistas: yt?.channel ? [yt.channel] : [],
        fonteBiblica: item.referencia || '',
        momento: 'Salmo',
        nota,
        links: [{ url: `https://www.youtube.com/watch?v=${id}`, tipo: 'Video', descricao: 'Vídeo (PT)', exibirVisualizacao: true }],
        diaSlug: slug,
        semana: null,
        diaConteudoId: dcId,
        anos: ciclo,
      })
    }
  }

  console.log(JSON.stringify(resumo, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
