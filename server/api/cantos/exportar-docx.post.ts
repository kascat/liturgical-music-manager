import {
  Document, Packer, Paragraph, TextRun, AlignmentType,
} from 'docx'

interface LinkData { url: string; tipo: string; descricao?: string }
interface CantoData {
  id: number
  nome: string
  artistas: string
  cifra?: string | null
  fonteBiblica?: string | null
  ritmo?: string | null
  momentos: string
  links?: LinkData[]
}

interface OpcoesPrint {
  cifra: boolean
  ritmo: boolean
  momento: boolean
  artista: boolean
  fonteBiblica: boolean
  links: boolean
}

const parseArr = (json: string): string[] => { try { return JSON.parse(json) } catch { return [] } }

// Converte HTML do contenteditable em array de TextRun preservando negrito multi-linha
function htmlParaTextRuns(html: string): TextRun[] {
  if (!html) return []

  const runs: TextRun[] = []

  // Normaliza <br> para \n
  let normalized = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')

  // Tokenizar: encontrar abertura/fechamento de bold e texto entre tags
  const tokens: { type: 'bold_open' | 'bold_close' | 'text'; value: string }[] = []

  // Reset regex
  const combined = /<(\/?)(?:strong|b)(?:\s[^>]*)?>/gi
  let m: RegExpExecArray | null
  let lastIndex = 0

  while ((m = combined.exec(normalized)) !== null) {
    const before = normalized.slice(lastIndex, m.index)
    if (before) tokens.push({ type: 'text', value: before })
    if (m[1] === '/') tokens.push({ type: 'bold_close', value: '' })
    else tokens.push({ type: 'bold_open', value: '' })
    lastIndex = m.index + m[0].length
  }
  const remaining = normalized.slice(lastIndex)
  if (remaining) tokens.push({ type: 'text', value: remaining })

  let isBold = false
  for (const token of tokens) {
    if (token.type === 'bold_open') { isBold = true; continue }
    if (token.type === 'bold_close') { isBold = false; continue }
    // Strip remaining HTML tags from text segment
    const clean = token.value.replace(/<[^>]+>/g, '')
    if (!clean) continue

    // Split por \n para criar runs separados por quebra de linha
    const parts = clean.split('\n')
    parts.forEach((part, idx) => {
      if (idx > 0) {
        // Quebra de linha — adiciona run com break
        runs.push(new TextRun({ text: '', break: 1, font: 'Courier New', size: 21 }))
      }
      if (part) {
        runs.push(new TextRun({ text: part, bold: isBold, font: 'Courier New', size: 21 }))
      }
    })
  }

  return runs.length ? runs : [new TextRun({ text: '', font: 'Courier New', size: 21 })]
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const cantos: CantoData[] = body.cantos || []
  const opcoes: OpcoesPrint = body.opcoes || { cifra: true, ritmo: true, momento: true, artista: true, fonteBiblica: true, links: false }
  const cifrasEditadas: Record<number, string | undefined> = body.cifrasEditadas || {}
  const nomeListaRaw: string = (body.nome as string) || ''

  const children: Paragraph[] = []

  for (let ci = 0; ci < cantos.length; ci++) {
    const canto = cantos[ci]

    // Separador entre cantos
    if (ci > 0) {
      children.push(new Paragraph({
        children: [new TextRun({ text: '─'.repeat(60), font: 'Courier New', size: 21 })],
        spacing: { before: 0, after: 0 },
      }))
    }

    // Título
    children.push(new Paragraph({
      children: [new TextRun({ text: canto.nome, bold: true, size: 24, font: 'Courier New' })],
      spacing: { before: ci === 0 ? 0 : 10, after: 0 },
    }))

    // Metadados
    const meta: string[] = []
    if (opcoes.ritmo && canto.ritmo) meta.push(`🎼 ${canto.ritmo}`)
    if (opcoes.momento) { const m = parseArr(canto.momentos); if (m.length) meta.push(m.join(' · ')) }
    if (opcoes.artista) { const a = parseArr(canto.artistas); if (a.length) meta.push(a.join(', ')) }
    if (opcoes.fonteBiblica && canto.fonteBiblica) meta.push(`📖 ${canto.fonteBiblica}`)

    if (meta.length) {
      children.push(new Paragraph({
        children: [new TextRun({ text: meta.join('  |  '), size: 14, color: '555555', font: 'Courier New', italics: true })],
        spacing: { before: 0, after: 0 },
      }))
    }

    // Links
    if (opcoes.links && canto.links?.length) {
      for (const link of canto.links) {
        const label = link.descricao ? `${link.tipo}: ${link.descricao}` : link.tipo
        children.push(new Paragraph({
          children: [new TextRun({ text: `${label} → ${link.url}`, size: 14, color: '1a56db', font: 'Courier New' })],
          spacing: { before: 0, after: 0 },
        }))
      }
    }

    // Cifra — processa HTML preservando negrito multi-linha
    const cifraHtml = cifrasEditadas[canto.id] || ''
    if (cifraHtml) {
      children.push(new Paragraph({ children: [], spacing: { before: 0, after: 0 } }))
      const runs = htmlParaTextRuns(cifraHtml)
      // Agrupar runs em parágrafos (quebrar em \n já foi feito via break:1)
      // Um único parágrafo com todos os runs e breaks embutidos
      children.push(new Paragraph({
        children: runs,
        spacing: { before: 0, after: 0 },
      }))
    } else if (canto.cifra) {
      // Fallback: texto puro
      children.push(new Paragraph({ children: [], spacing: { before: 0, after: 0 } }))
      const linhas = canto.cifra.split('\n')
      for (const linha of linhas) {
        children.push(new Paragraph({
          children: [new TextRun({ text: linha || ' ', font: 'Courier New', size: 21 })],
          spacing: { before: 0, after: 0 },
        }))
      }
    } else {
      children.push(new Paragraph({
        children: [new TextRun({ text: '(Cifra não cadastrada)', italics: true, color: '999999', font: 'Courier New', size: 21 })],
        spacing: { before: 0, after: 0 },
      }))
    }
  }

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 567, right: 567, bottom: 567, left: 567 }, // 1 cm
        },
      },
      children,
    }],
  })

  const buffer = await Packer.toBuffer(doc)

  setHeader(event, 'Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
  // Define o nome do arquivo a partir do body.nome (quando enviado)
  let base = (nomeListaRaw || '').trim() || 'cantos'
  base = base
    .replace(/[\\/:*?"<>|]+/g, '') // remove caracteres proibidos
    .replace(/\s+/g, ' ')            // normaliza espaços
    .trim()
    .slice(0, 80)                     // limita tamanho
  if (!base) base = 'cantos'
  setHeader(event, 'Content-Disposition', `attachment; filename="${base}.docx"`)
  setHeader(event, 'Content-Length', String(buffer.length))

  return buffer
})
