/**
 * Importa cantos de um post do Instagram (já preparado por preparar-cantos-instagram.ts).
 *
 * Lê `decisao.draft.json` + `overrides.json` + `post.json` e grava em:
 *   - `decisao.final.json` (o que será/será feito)
 *   - `relatorio.md` (resumo legível)
 *
 * Seguro por padrão: **dry-run**. Use `--apply` para gravar.
 * Idempotente e aditivo (não deleta vínculos/links/flags).
 *
 * Uso (dentro do container):
 *   npx tsx scripts/importar-cantos-instagram.ts --dir=docs/.../dados/2026-tempo-comum-33
 *   npx tsx scripts/importar-cantos-instagram.ts --dir=... --apply
 */
import { PrismaClient } from '@prisma/client'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

type LinkIn = { url: string; tipo: string; rotulo?: string }
type Item = {
  ordem: number
  momento: string
  extraido: { titulo: string; creditos: string; autores?: string[]; textoOriginal: string }
  youtube: {
    videoId: string
    titulo: string
    canal: string
    url: string
    score: number
    links?: LinkIn[]
  } | null
}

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

function parseJsonArray(s: string | null | undefined): string[] {
  if (!s) return []
  try {
    const v = JSON.parse(s)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function isSourceName(s: string): boolean {
  const n = norm(s)
  if (!n) return true
  if (/^(g r|l h|mr|gr|lh|cpd|sp|vinhedo|vinhedo sp|vinhedo\/sp)$/.test(n)) return true
  if (
    n.includes('missal romano') ||
    n.includes('liturgia das horas') ||
    n.includes('gradual romano') ||
    n.includes('lecionario') ||
    n.includes('livro dos salmos') ||
    n.includes('salmos em sua essencia') ||
    n.includes('portal a12')
  ) {
    return true
  }
  const raw = s.trim()
  if (raw.startsWith('(') || /^r\.?:/i.test(raw) || /^e\.?:/i.test(raw)) return true
  if (/\b(Sl|Jr|Mt|Mc|Lc|Jo|Is|Gn|Ex|Dt|Rm|1Cor|2Cor|Hb|Ap)\s*\d/i.test(raw)) return true
  return false
}

function cleanArtistName(name: string): string {
  let n = name
    .replace(/^\s*[:\-–—•]+\s*/, '')
    .replace(/^(Adapt\.?|Arranjo|Versão)\s*:\s*/i, '')
    .replace(/\s*\([^)]*[“”"][^)]*\)/g, '')
    .trim()
  if (/^mosteiro de s[aã]o bento/i.test(n)) n = 'Mosteiro de São Bento'
  return n
}

function parseArtistas(creditos: string): string[] {
  const out: string[] = []
  for (const part of (creditos || '').split(';')) {
    const m = part.match(
      /^\s*(Letra e Música|Versão da Letra e Música|Música e arranjo|Música|Letra|Texto|Versão|Adapt\.|Arranjo|Compositor|Autor)\s*:\s*(.+)$/i
    )
    if (!m) {
      const t = cleanArtistName(part)
      if (t && t.length <= 80 && !isSourceName(t)) out.push(t)
      continue
    }
    const val = m[2]
      .replace(/\((refrão|estrofe)\)/gi, '')
      .replace(/^\s*[:\-–—]+\s*/, '')
      .trim()
    for (const name of val.split(/\s+\/\s+|\s+-\s+/)) {
      const n = cleanArtistName(name)
      if (n && !isSourceName(n)) out.push(n)
    }
  }
  return [...new Set(out)]
}

const BOOKS =
  'Gn|Ex|Lv|Nm|Dt|Js|Jz|Rt|1Sm|2Sm|1Rs|2Rs|1Cr|2Cr|Esd|Ne|Tb|Jt|Est|1Mc|2Mc|Jó|Sl|Pr|Ecl|Ct|Sb|Eclo|Is|Jr|Lm|Br|Ez|Dn|Os|Jl|Am|Ab|Jn|Mq|Na|Hab|Sf|Ag|Zc|Ml|Mt|Mc|Lc|Jo|At|Rm|1Cor|2Cor|Gl|Ef|Fl|Cl|1Ts|2Ts|1Tm|2Tm|Tt|Fm|Hb|Tg|1Pd|2Pd|1Jo|2Jo|3Jo|Jd|Ap'
const REF_RE = new RegExp(
  `\\b(?:${BOOKS})\\s*\\d+(?:\\s*[.,]\\s*\\d+(?:[a-z])?)*(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?(?:[a-z])?)?`,
  'gi'
)

function parseFonteBiblica(text: string): string | null {
  const refs: string[] = []
  for (const m of text.matchAll(REF_RE)) {
    const r = m[0].replace(/\s+/g, ' ').replace(/[.;,\s]+$/, '').trim()
    if (r && !refs.includes(r)) refs.push(r)
  }
  return refs.length ? refs.slice(0, 4).join('; ') : null
}


function extrairCifraDaDescricao(desc?: string): string | null {
  if (!desc) return null
  const linhas = desc.replace(/\r/g, '').split('\n')
  const CHORD =
    /^[A-G](#|b)?(m|maj|min|dim|aug|sus|add|°|º)?\d*(\/[A-G](#|b)?)?(\([^)]*\))?$/i
  const isAcorde = (l: string) => {
    const t = l.replace(/[\[\]|]/g, ' ').trim()
    if (!t) return false
    const toks = t.split(/\s+/)
    if (!toks.length || toks.length > 8) return false
    const n = toks.filter((x) => CHORD.test(x)).length
    return n >= 2 && n >= Math.ceil(toks.length * 0.6)
  }
  const inicio = linhas.findIndex(
    (l) => /^\s*(cifra|letra e cifra|tom)\s*[:\-]/i.test(l) || isAcorde(l)
  )
  if (inicio < 0) return null
  const stop =
    /^(siga|inscreva|acesse|ou[cç]a|spotify|apple music|playlist|instagram|facebook|whatsapp|contato|partitura|cifra|http|www\.|©|℗|provided to youtube|link|links|composi[cç][aã]o|autor|letra\s*:|@|#)/i
  const bloco: string[] = []
  for (let i = inicio; i < linhas.length; i++) {
    const l = linhas[i]
    if (i > inicio && stop.test(l.trim())) break
    bloco.push(l)
  }
  const texto = bloco.join('\n').trim()
  const nAcordes = bloco.filter(isAcorde).length
  if (nAcordes < 3 || texto.length < 80) return null
  return texto
}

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
    const m = u.pathname.match(/\/(?:file\/)?d\/([^/]+)/) || u.pathname.match(/\/folders\/([^/]+)/)
    if (m) return `drive:${m[1]}:${tipo}`
  }
  return `${tipo}:${h}${u.pathname.replace(/\/+$/, '')}`.toLowerCase()
}

function isSpecificLink(l: LinkIn): boolean {
  let u: URL
  try {
    u = new URL(l.url)
  } catch {
    return false
  }
  const h = u.hostname.replace(/^www\./, '')
  if (h === 'drive.google.com' || h === 'docs.google.com') {
    return /\/(file|drive\/folders)\//.test(u.pathname)
  }
  if (h === 'datacifra.com') return u.pathname.length > 1
  if (h === 'musescore.com') return /\/scores\//.test(u.pathname)
  if (h === 'partituras.paulinas.com.br') return /\.pdf$/i.test(u.pathname)
  if (h === 'mega.nz') return /\/file\//.test(u.pathname)
  if (h === 'musicocatolico.org') return /\/musicas\//.test(u.pathname)
  if (h === 'wp.me') return true
  return false
}

function linkTipoParaDb(l: LinkIn): 'Partitura' | 'Cifra' | 'Audio' | null {
  if (l.tipo === 'Partitura') return 'Partitura'
  if (l.tipo === 'Cifra') return 'Cifra'
  if (l.tipo === 'Partitura+Cifra') return 'Partitura'
  if (l.tipo === 'Audio/Playback' || l.tipo === 'Audio') return 'Audio'
  return null
}

function linkDescricao(l: LinkIn): string {
  const t = l.tipo
  if (t === 'Partitura+Cifra') return 'Partitura (também contém cifra)'
  if (t === 'Audio/Playback') return 'Playback/álbum (descrição do vídeo)'
  if (t === 'Cifra') return 'Cifra (descrição do vídeo)'
  if (t === 'Partitura') {
    const r = (l.rotulo || '').toLowerCase()
    if (r.includes('pdf')) return 'Partitura (PDF)'
    if (r.includes('msc')) return 'Partitura (MSC)'
    return 'Partitura (descrição do vídeo)'
  }
  return 'Link'
}

function specificLinks(item: Item): LinkIn[] {
  const out: LinkIn[] = []
  const seen = new Set<string>()
  for (const l of item.youtube?.links || []) {
    if (!isSpecificLink(l)) continue
    const tipo = linkTipoParaDb(l)
    if (!tipo) continue
    if (item.youtube && l.url === item.youtube.url) continue
    if (seen.has(l.url)) continue
    seen.add(l.url)
    out.push({ ...l })
  }
  // Partitura em PDF primeiro (para exibirPartitura)
  const ordemLink = (l: LinkIn) => {
    if (!l.tipo.startsWith('Partitura')) return 2
    if (/\.pdf($|\?)/i.test(l.url) || /pdf/i.test(l.rotulo || '')) return 0
    if (/msc/i.test(l.rotulo || '')) return 1
    return 0
  }
  out.sort((a, b) => ordemLink(a) - ordemLink(b))
  return out.slice(0, 5)
}

type ExistingCanto = Awaited<ReturnType<typeof loadExisting>>[number]

async function loadExisting() {
  return prisma.canto.findMany({
    include: {
      links: true,
      dias: { include: { dia: true } },
    },
  })
}

function creditoDoCanto(c: ExistingCanto): string {
  const lines = ((c.nota || c.observacoes) || '').split('\n').map((l) => l.trim())
  const found = [...lines].reverse().find((l) => /^Créditos:\s*/i.test(l))
  return found ? found.replace(/^Créditos:\s*/i, '') : ''
}

function findExisting(
  item: Item,
  artistas: string[],
  existing: ExistingCanto[],
  byVideoId: Map<string, ExistingCanto>,
  byTitle: Map<string, ExistingCanto[]>
): { canto: ExistingCanto | null; motivo: string; candidatos: number[] } {
  const vid = item.youtube?.videoId
  if (vid && byVideoId.has(vid)) {
    return { canto: byVideoId.get(vid)!, motivo: 'vídeo já vinculado', candidatos: [] }
  }
  const sameTitle = byTitle.get(norm(item.extraido.titulo)) || []
  if (!sameTitle.length) return { canto: null, motivo: 'novo', candidatos: [] }

  const itemCredito = item.extraido.creditos || ''
  const ranked = sameTitle
    .map((c) => {
      const credito = creditoDoCanto(c)
      const exactCredit = !!norm(itemCredito) && !!norm(credito) && norm(itemCredito) === norm(credito)
      return {
        c,
        credito,
        exactCredit,
        author: jaccard(artistas.join(' '), parseJsonArray(c.artistas).join(' ')),
        credit: jaccard(itemCredito, credito),
      }
    })
    .sort(
      (a, b) =>
        Number(b.exactCredit) - Number(a.exactCredit) ||
        b.credit - a.credit ||
        b.author - a.author
    )

  const best = ranked[0]
  if (best.exactCredit || best.credit >= 0.7) {
    return {
      canto: best.c,
      motivo: `título + créditos (${best.credit.toFixed(2)})`,
      candidatos: [],
    }
  }
  if (best.author >= 0.5 && (!norm(itemCredito) || !norm(best.credito))) {
    return {
      canto: best.c,
      motivo: `título + autores (${best.author.toFixed(2)}, sem créditos para comparar)`,
      candidatos: [],
    }
  }
  if (best.author >= 0.5) {
    return {
      canto: null,
      motivo: 'mesma obra/autoria, versão/gravação diferente',
      candidatos: sameTitle.map((c) => c.id),
    }
  }
  if (sameTitle.length === 1 && (!artistas.length || !parseJsonArray(best.c.artistas).length)) {
    return { canto: best.c, motivo: 'título único (sem autores para comparar)', candidatos: [] }
  }
  return {
    canto: null,
    motivo: 'mesmo título, autores diferentes',
    candidatos: sameTitle.map((c) => c.id),
  }
}

function anosDoItem(item: Item): string[] {
  const m = item.momento
  if (m === 'Salmo' || m === 'Aclam. ao Evangelho') return ['A']
  if (m === 'Comunhão') {
    const t = `${item.extraido.titulo} ${item.extraido.creditos}`
    if (/evangelho|\bMt\s*25\b/i.test(t)) return ['A']
  }
  return []
}

function semanasDoItem(item: Item): string[] {
  if (item.youtube && /durante a semana/i.test(item.youtube.titulo)) return ['tempo-comum-33']
  return []
}

function buildObservacoes(opts: {
  item: Item
  postUrl: string
  data: string
  diasInfo: { slug: string; nome: string }[]
  semanaSlug: string
  outroDia: string | null
  notaVinculo?: string
  genericoTempos: string[]
  existing: ExistingCanto | null
  motivo: string
  candidatos: number[]
  matchManual: boolean
  temVideo: boolean
  anos: string[]
  semanas: string[]
}): string {
  const lines: string[] = []
  lines.push(`[auto ${new Date().toISOString().slice(0, 10)}] Fonte: ${opts.postUrl}`)
  lines.push(`Momento: ${opts.item.momento}`)
  lines.push(`Créditos: ${opts.item.extraido.creditos || '—'}`)
  lines.push(
    `Vínculo: ${opts.diasInfo.map((d) => `${d.nome} (${d.slug})`).join(' + ')}.`
  )
  if (opts.diasInfo.some((d) => d.slug === 'tc-s34-dom')) {
    lines.push(
      'Este canto é da 34ª semana/34º Domingo do Tempo Comum, NÃO da Solenidade de Cristo Rei.'
    )
  }
  if (opts.semanas.length) {
    lines.push(`Semana: ${opts.semanas.join(', ')} (34ª do Tempo Comum).`)
  } else {
    lines.push(`Avaliar se vale para a semana (${opts.semanaSlug}).`)
  }
  if (opts.genericoTempos.length) {
    lines.push(`Genérico do(s) tempo(s): ${opts.genericoTempos.join(', ')}.`)
  }
  if (opts.notaVinculo) lines.push(`Nota de vínculo: ${opts.notaVinculo}`)
  if (opts.anos.length) {
    lines.push(`Ano litúrgico A (restrição aplicada em CantoDia.anos). Avaliar se serve para B/C.`)
  } else {
    lines.push(`Sugestão do post para o Ano A; sem restrição de ano neste canto.`)
  }
  if (opts.outroDia) {
    if (
      opts.diasInfo.some((d) => d.slug === 'tc-s34-dom') &&
      !opts.diasInfo.some((d) => d.slug === 'cristo-rei')
    ) {
      lines.push(
        `Data ${opts.data} também tem ${opts.outroDia}; este canto foi vinculado intencionalmente ao 34º Domingo do TC/semana, NÃO à Solenidade de Cristo Rei.`
      )
    } else {
      lines.push(
        `Data ${opts.data} também tem ${opts.outroDia}; este post foi vinculado ao dia de maior prioridade litúrgica.`
      )
    }
  }
  if (!opts.temVideo) {
    lines.push('Vídeo não encontrado na playlist; conferir e associar manualmente.')
  } else if (opts.matchManual) {
    lines.push('Vídeo associado manualmente (conferir se é a versão correta).')
  } else if (opts.item.youtube && opts.item.youtube.score < 0.55) {
    lines.push(
      `Vídeo associado por aproximação (score ${opts.item.youtube.score.toFixed(2)}); conferir.`
    )
  }
  if (opts.existing) {
    lines.push(`Já existia (id ${opts.existing.id}); enriquecido sem alterar flags.`)
  } else if (opts.candidatos.length) {
    lines.push(
      `Atenção: mesmo título de canto(s) existente(s) ${opts.candidatos
        .map((i) => `#${i}`)
        .join(', ')} com autores diferentes; cadastrado como versão separada.`
    )
  }
  return lines.join('\n')
}

async function main() {
  const dirArg =
    process.argv.find((a) => a.startsWith('--dir='))?.split('=')[1] ||
    'docs/plans/cadastro-automatico-cantos/dados/2026-tempo-comum-33'
  const dir = resolve(dirArg)
  const apply = process.argv.includes('--apply')
  const data = process.argv.find((a) => a.startsWith('--data='))?.split('=')[1] || '2026-11-15'
  const diaSlug =
    process.argv.find((a) => a.startsWith('--dia='))?.split('=')[1] || 'tc-s33-dom'
  const semanaSlug =
    process.argv.find((a) => a.startsWith('--semana='))?.split('=')[1] || 'tempo-comum-33'

  const draft = JSON.parse(readFileSync(join(dir, 'decisao.draft.json'), 'utf8'))
  const post = JSON.parse(readFileSync(join(dir, 'post.json'), 'utf8'))
  const details = JSON.parse(readFileSync(join(dir, 'youtube-details.json'), 'utf8'))
  const detailsById = new Map<string, any>((details.itens || []).map((d: any) => [d.id, d]))
  const overrides: Record<string, string | null> = existsSync(join(dir, 'overrides.json'))
    ? JSON.parse(readFileSync(join(dir, 'overrides.json'), 'utf8'))
    : {}

  const dia = await prisma.diasLiturgicos.findUnique({ where: { slug: diaSlug } })
  if (!dia) throw new Error(`Dia não encontrado no banco: ${diaSlug}`)
  const semana = await prisma.diasLiturgicos.findFirst({ where: { semanaSlug } })
  if (!semana) throw new Error(`Semana não encontrada no banco: ${semanaSlug}`)

  const vinculos: Record<string, { dias?: string[]; semanas?: string[]; genericoTempos?: string[]; anos?: string[]; paridades?: string[]; nota?: string }> =
    existsSync(join(dir, 'vinculos.json'))
      ? JSON.parse(readFileSync(join(dir, 'vinculos.json'), 'utf8'))
      : {}
  const slugsNecessarios = new Set<string>([
    diaSlug,
    ...Object.values(vinculos).flatMap((v) => v.dias || []),
  ])
  const diasPorSlug = new Map(
    (
      await prisma.diasLiturgicos.findMany({
        where: { slug: { in: [...slugsNecessarios] } },
        select: { id: true, slug: true, nome: true },
      })
    ).map((d) => [d.slug, d])
  )

  const ano = Number(data.slice(0, 4))
  const existeAno = await prisma.calendario.count({ where: { ano } })
  if (existeAno === 0) {
    try {
      const { gerarCalendarioAno } = await import('../server/utils/liturgical-calendar')
      await gerarCalendarioAno(ano)
    } catch (e) {
      console.warn(
        `Aviso: não foi possível gerar o calendário de ${ano} (motor indisponível). ` +
          'Seguindo com o dia informado; abra o dia/calendário no app para gerar a lista de dias da data.'
      )
    }
  }
  const doDia = await prisma.calendario.findMany({
    where: { data },
    include: { diaLiturgico: true },
    orderBy: { diaLiturgico: { ordemDestaque: 'desc' } },
  })
  const outros = doDia.filter((c) => c.diaLiturgico.slug !== diaSlug)
  const outroDia = outros.length
    ? `${outros.map((c) => `${c.diaLiturgico.nome} (ordem ${c.diaLiturgico.ordemDestaque})`).join(', ')}`
    : null

  const existing = await loadExisting()
  const byVideoId = new Map<string, ExistingCanto>()
  for (const c of existing) {
    for (const l of c.links) {
      const id = videoIdFromUrl(l.url)
      if (id) byVideoId.set(id, c)
    }
  }
  const byTitle = new Map<string, ExistingCanto[]>()
  for (const c of existing) {
    const k = norm(c.nome)
    const arr = byTitle.get(k) || []
    arr.push(c)
    byTitle.set(k, arr)
  }

  const finalItens: any[] = []
  const relatorio: string[] = []
  let criados = 0
  let enriquecidos = 0
  let semVideo = 0
  let comPendencia = 0
  let comCifra = 0

  for (const item of draft.itens as Item[]) {
    const artistas = parseArtistas(item.extraido.creditos)
    const { canto: existingCanto, motivo, candidatos } = findExisting(
      item,
      artistas,
      existing,
      byVideoId,
      byTitle
    )
    const matchManual = item.youtube && String(item.ordem) in overrides
    const vinculoItem = vinculos[String(item.ordem)] || {}
    const anos = vinculoItem.anos ?? anosDoItem(item)
    const paridades = vinculoItem.paridades ?? []
    const diasSlugs =
      vinculoItem.dias && vinculoItem.dias.length ? vinculoItem.dias : [diaSlug]
    const diasInfo = diasSlugs.map((slug) => {
      const d = diasPorSlug.get(slug)
      if (!d) throw new Error(`Dia de vínculo não encontrado no banco: ${slug}`)
      return { slug, nome: d.nome, id: d.id }
    })
    const semanas = vinculoItem.semanas ?? semanasDoItem(item)
    const genericoTempos = vinculoItem.genericoTempos ?? []
    const outrosItem = doDia.filter((c) => !diasSlugs.includes(c.diaLiturgico.slug))
    const outroDiaItem = outrosItem.length
      ? outrosItem
          .map((c) => `${c.diaLiturgico.nome} (ordem ${c.diaLiturgico.ordemDestaque})`)
          .join(', ')
      : null
    const observacoes = buildObservacoes({
      item,
      postUrl: post.url,
      data,
      diasInfo,
      semanaSlug,
      outroDia: outroDiaItem,
      notaVinculo: vinculoItem.nota,
      genericoTempos,
      existing: existingCanto,
      motivo,
      candidatos,
      matchManual: !!matchManual,
      temVideo: !!item.youtube,
      anos,
      semanas,
    })

    const links = specificLinks(item)
    const cifra = item.youtube
      ? extrairCifraDaDescricao(detailsById.get(item.youtube.videoId)?.descricao)
      : null
    const youtubeLink = item.youtube
      ? {
          url: item.youtube.url,
          tipo: 'Video',
          descricao: 'Vídeo (YouTube)',
          exibirVisualizacao: true,
          exibirPartitura: false,
        }
      : null

    const acao = existingCanto ? 'enriquecer' : 'criar'
    if (acao === 'criar') criados++
    else enriquecidos++
    if (!item.youtube) semVideo++
    if (cifra) comCifra++
    if (candidatos.length || !item.youtube || (item.youtube && item.youtube.score < 0.55)) {
      comPendencia++
    }

    finalItens.push({
      ordem: item.ordem,
      acao,
      cantoId: existingCanto?.id || null,
      motivo,
      candidatos,
      nome: item.extraido.titulo,
      artistas,
      fonteBiblica: (() => {
        const doPost = parseFonteBiblica(
          `${item.extraido.titulo} ${item.extraido.creditos} ${item.extraido.textoOriginal}`
        )
        const doVideo: string[] = item.youtube
          ? detailsById.get(item.youtube.videoId)?.referencias || []
          : []
        const postRefs = doPost ? doPost.split(/;\s*/).filter(Boolean) : []
        const chave = (r: string) =>
          (r.match(new RegExp(`(?:${BOOKS})\\s*\\d+`, 'i'))?.[0] || r)
            .toLowerCase()
            .replace(/\s+/g, '')
        const chaves = new Set(postRefs.map(chave))
        const refs = [...postRefs]
        for (const r of doVideo) {
          const k = chave(r)
          if (chaves.has(k)) continue
          chaves.add(k)
          refs.push(r)
        }
        return refs.length ? refs.slice(0, 6).join('; ') : null
      })(),
      momentos: [item.momento],
      vinculos: {
        dias: diasInfo.map((d) => ({ slug: d.slug, diaId: d.id, anos, paridades })),
        semanas,
        genericoTempos,
      },
      flags: existingCanto
        ? {
            rascunho: existingCanto.rascunho,
            sugestao: !(existingCanto.cifra || cifra),
            naoListar: existingCanto.naoListar,
          }
        : { rascunho: true, sugestao: !cifra, naoListar: true },
      video: item.youtube
        ? {
            videoId: item.youtube.videoId,
            titulo: item.youtube.titulo,
            canal: item.youtube.canal,
            url: item.youtube.url,
            score: item.youtube.score,
            manual: !!matchManual,
          }
        : null,
      links: [
        ...(youtubeLink ? [youtubeLink] : []),
        ...links.map((l) => ({
          url: l.url,
          tipo: linkTipoParaDb(l),
          descricao: linkDescricao(l),
          exibirVisualizacao: false,
          exibirPartitura: false,
        })),
      ],
      cifra,
      nota: cifra
        ? `${observacoes}\n\nCifra extraída da descrição do vídeo (conferir formatação/tonalidade).`
        : observacoes,
    })
    relatorio.push(
      `| ${item.ordem} | ${item.momento} | ${item.extraido.titulo} | ${
        item.youtube ? `${item.youtube.titulo} (${item.youtube.videoId})` : '—'
      } | ${item.youtube ? item.youtube.score.toFixed(2) : ''} | ${acao}${
        existingCanto ? ` #${existingCanto.id}` : ''
      } |`
    )
  }

  writeFileSync(join(dir, 'decisao.final.json'), JSON.stringify({ meta: { data, diaSlug, semanaSlug, outroDia }, itens: finalItens }, null, 2))

  const md: string[] = [
    '# Relatório de importação (rascunho)',
    '',
    `- Data: **${data}** · dia: **${diaSlug}** · semana: **${semanaSlug}**`,
    `- Modo: **${apply ? 'APPLY (grava)' : 'dry-run (não grava)'}**`,
    `- Itens: **${finalItens.length}** · criar: **${criados}** · enriquecer: **${enriquecidos}**`,
    `- Sem vídeo: **${semVideo}** · com pendência: **${comPendencia}** · com cifra: **${comCifra}**`,
    outroDia ? `- Outro dia na data: ${outroDia}` : '',
    '',
    '| # | Momento | Canto | Vídeo | Score | Ação |',
    '|---|---|---|---|---|---|',
    ...relatorio,
    '',
  ]
  writeFileSync(join(dir, 'relatorio.md'), md.join('\n'))

  if (!apply) {
    console.log(JSON.stringify({ modo: 'dry-run', data, diaSlug, semanaSlug, itens: finalItens.length, criados, enriquecidos, semVideo, comPendencia, comCifra, outroDia }, null, 2))
    return
  }

  const dbUrl = process.env.DATABASE_URL || 'file:./data/liturgy.db'
  const dbPath = dbUrl.replace(/^file:/, '')
  if (existsSync(dbPath)) {
    const backup = `${dbPath}.bak-pre-import-${new Date().toISOString().replace(/[:.]/g, '-')}`
    copyFileSync(dbPath, backup)
    console.log(`Backup: ${backup}`)
  }

  for (const it of finalItens) {
    await prisma.$transaction(async (tx) => {
      let cantoId = it.cantoId as number | null
      if (!cantoId) {
        const c = await tx.canto.create({
          data: {
            nome: it.nome,
            artistas: JSON.stringify(it.artistas),
            fonteBiblica: it.fonteBiblica,
            rascunho: it.flags.rascunho,
            sugestao: it.flags.sugestao,
            naoListar: it.flags.naoListar,
            momentos: JSON.stringify(it.momentos),
            semanas: JSON.stringify(it.vinculos.semanas),
            genericoTempos: JSON.stringify(it.vinculos.genericoTempos || []),
            tempos: '[]',
            cifra: it.cifra || null,
            nota: it.nota,
          },
        })
        cantoId = c.id
      } else {
        const atual = await tx.canto.findUnique({ where: { id: cantoId } })
        if (!atual) throw new Error(`Canto ${cantoId} não existe`)
        const semanasAtuais = parseJsonArray(atual.semanas)
        for (const s of it.vinculos.semanas) if (!semanasAtuais.includes(s)) semanasAtuais.push(s)
        const genericosAtuais = parseJsonArray(atual.genericoTempos)
        for (const t of it.vinculos.genericoTempos || [])
          if (!genericosAtuais.includes(t)) genericosAtuais.push(t)
        await tx.canto.update({
          where: { id: cantoId },
          data: {
            artistas: parseJsonArray(atual.artistas).length
              ? atual.artistas
              : JSON.stringify(it.artistas),
            fonteBiblica: atual.fonteBiblica || it.fonteBiblica,
            momentos: parseJsonArray(atual.momentos).length
              ? atual.momentos
              : JSON.stringify(it.momentos),
            semanas: JSON.stringify(semanasAtuais),
            genericoTempos: JSON.stringify(genericosAtuais),
            cifra: atual.cifra || it.cifra || null,
            nota: (atual.nota || '').includes(`Fonte: ${post.url}`)
              ? atual.nota
              : atual.nota
                ? `${atual.nota}\n\n${it.nota}`
                : it.nota,
          },
        })
      }

      for (const d of it.vinculos.dias) {
        const key = { cantoId: cantoId!, diaId: d.diaId }
        const cd = await tx.cantoDia.findUnique({
          where: { cantoId_diaId: key },
        })
        if (!cd) {
          await tx.cantoDia.create({
            data: {
              ...key,
              anos: JSON.stringify(d.anos),
              paridades: JSON.stringify(d.paridades),
            },
          })
        } else {
          const anos = new Set([...parseJsonArray(cd.anos), ...d.anos])
          const par = new Set([...parseJsonArray(cd.paridades), ...d.paridades])
          await tx.cantoDia.update({
            where: { cantoId_diaId: key },
            data: { anos: JSON.stringify([...anos]), paridades: JSON.stringify([...par]) },
          })
        }
      }

      const atuais = await tx.link.findMany({ where: { cantoId: cantoId! } })
      const chaves = new Set(atuais.map((l) => linkKey(l.url, l.tipo)))
      let temVideoMarcado = atuais.some((l) => l.tipo === 'Video' && l.exibirVisualizacao)
      let temPartituraMarcada = atuais.some((l) => l.tipo === 'Partitura' && l.exibirPartitura)
      for (const l of it.links) {
        if (chaves.has(linkKey(l.url, l.tipo))) continue
        const exibirVis = l.tipo === 'Video' && !temVideoMarcado
        const exibirPart = l.tipo === 'Partitura' && !temPartituraMarcada
        await tx.link.create({
          data: {
            cantoId: cantoId!,
            url: l.url,
            tipo: l.tipo,
            descricao: l.descricao,
            exibirVisualizacao: exibirVis,
            exibirPartitura: exibirPart,
          },
        })
        chaves.add(linkKey(l.url, l.tipo))
        if (exibirVis) temVideoMarcado = true
        if (exibirPart) temPartituraMarcada = true
      }
    })
  }

  console.log(JSON.stringify({ modo: 'apply', data, diaSlug, semanaSlug, itens: finalItens.length, criados, enriquecidos, semVideo, comPendencia, comCifra, outroDia }, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
