import { Document, Packer, Paragraph, TextRun } from 'docx'

// POST /api/cantos/exportar-docx
// Body esperado: { cantos: any[], opcoes: { momento?: boolean, artista?: boolean, fonteBiblica?: boolean, links?: boolean }, cifrasEditadas: Record<number, string> }
export default defineEventHandler(async (event) => {
  const body = await readBody(event as any)
  const cantos: any[] = body?.cantos || []
  const opcoes: any = body?.opcoes || {}
  const cifrasEditadas: Record<number, string> = body?.cifrasEditadas || {}

  const parseArr = (json: string): string[] => { try { return JSON.parse(json) } catch { return [] } }

  // Sanitização mínima permitida no HTML das cifras: b, strong, br, div
  const sanitizeAllowed = (html: string): string => {
    // remove quaisquer tags que não sejam b/strong/br/div
    return html.replace(/<(?!\/?(?:b|strong|br|div)\b)[^>]*>/gi, '')
  }

  // Converte <span style="font-weight: ...">...</span> em <strong>...</strong>
  // Suporta valores: bold, 700, 800, 900 (variações comuns)
  const normalizeBoldSpans = (html: string): string => {
    // Normaliza aspas simples/dobras e case-insensitive; não usa lookbehind para compatibilidade
    return html.replace(
      /<span\b([^>]*?)style=("|')([^"']*?)font-weight\s*:\s*(bold|[7-9]00)(;[^"']*)?(\2)([^>]*)>([\s\S]*?)<\/span>/gi,
      (_m, _a1, _q, _before, _weight, _rest, _q2, _a2, inner) => `<strong>${inner}</strong>`
    )
  }

  // Converte uma linha HTML simples (com <b>/<strong> opcionais) para runs com/sem bold
  const parseRunsFromLine = (lineHtml: string): { text: string; bold: boolean }[] => {
    const runs: { text: string; bold: boolean }[] = []
    if (!lineHtml) return [{ text: ' ', bold: false }]

    // Converter entidades básicas e remover \r
    let s = lineHtml
      .replace(/&nbsp;/gi, ' ')
      .replace(/\r/g, '')
    // Quebrar por tags <strong>/<b> preservando conteúdo
    // Estratégia: trocar </strong>|</b> por marcador, e <strong>|<b> por marcador
    // Em seguida, varrer alternando estado de bold
    const OPEN_RE = /<(strong|b)[^>]*>/i
    const CLOSE_RE = /<\/(strong|b)>/i

    let idx = 0
    let bold = false
    while (idx < s.length) {
      const openM = s.slice(idx).match(OPEN_RE)
      const closeM = s.slice(idx).match(CLOSE_RE)

      // Próxima tag relevante (open ou close)
      let nextPos = -1
      let nextLen = 0
      let isOpen = false
      if (openM && (!closeM || openM.index! <= closeM.index!)) {
        nextPos = idx + (openM.index as number)
        nextLen = openM[0].length
        isOpen = true
      } else if (closeM) {
        nextPos = idx + (closeM.index as number)
        nextLen = closeM[0].length
        isOpen = false
      }

      if (nextPos === -1) {
        const tail = s.slice(idx).replace(/<[^>]+>/g, '')
        if (tail) runs.push({ text: tail, bold })
        break
      }

      const plain = s.slice(idx, nextPos).replace(/<[^>]+>/g, '')
      if (plain) runs.push({ text: plain, bold })
      // Alternar estado
      bold = isOpen ? true : false
      idx = nextPos + nextLen
    }

    if (runs.length === 0) runs.push({ text: ' ', bold: false })
    return runs
  }

  const children: Paragraph[] = []

  for (let ci = 0; ci < cantos.length; ci++) {
    const canto = cantos[ci]

    // Separador entre cantos
    if (ci > 0) {
      children.push(new Paragraph({ children: [new TextRun({ text: '─'.repeat(60), font: 'Courier New', size: 18 })], spacing: { before: 80, after: 80 } }))
    }

    // Título do canto
    children.push(
      new Paragraph({
        children: [new TextRun({ text: String(canto.nome || ''), bold: true, size: 28, font: 'Courier New' })],
        spacing: { before: ci === 0 ? 0 : 40, after: 40 },
      })
    )

    // Metadados opcionais
    const meta: string[] = []
    if (opcoes.momento) {
      const m = parseArr(canto.momentos)
      if (m.length) meta.push(m.join(' · '))
    }
    if (opcoes.artista) {
      const a = parseArr(canto.artistas)
      if (a.length) meta.push(a.join(', '))
    }
    if (opcoes.fonteBiblica && canto.fonteBiblica) {
      meta.push(`📖 ${canto.fonteBiblica}`)
    }

    if (meta.length) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: meta.join('  |  '), size: 18, color: '555555', font: 'Courier New', italics: true })],
          spacing: { before: 0, after: 40 },
        })
      )
    }

    // Links opcionais: formato "Tipo[/descrição]: URL"
    if (opcoes.links && Array.isArray(canto.links) && canto.links.length) {
      for (const link of canto.links) {
        const label = link?.descricao ? `${link.tipo}: ${link.descricao}` : `${link?.tipo || 'Link'}`
        children.push(
          new Paragraph({
            children: [new TextRun({ text: `${label} → ${link?.url || ''}`, size: 18, color: '1a56db', font: 'Courier New' })],
            spacing: { before: 0, after: 40 },
          })
        )
      }
    }

    // Cifra (HTML vindo do front ou texto puro)
    const cifraConteudo: string = cifrasEditadas[canto.id] ?? (canto.cifra || '')

    if (cifraConteudo) {
      const html = String(cifraConteudo)
      const temTags = /<[^>]+>/.test(html)
      const pre = temTags ? normalizeBoldSpans(html) : html
      const sane = temTags ? sanitizeAllowed(pre) : pre

      // Normalizar quebras de linha a partir de HTML simples
      const normalizado = temTags
        ? sane
            .replace(/\r/g, '')
            .replace(/<div><br\s*\/?><\/div>/gi, '\n')
            .replace(/<div>/gi, '')
            .replace(/<\/div>/gi, '\n')
            .replace(/<br\s*\/?\s*>/gi, '\n')
        : sane

      const linhas = normalizado.split('\n')

      // Espaço superior antes do bloco de cifra
      children.push(new Paragraph({ children: [], spacing: { before: 80, after: 0 } }))

      for (const line of linhas) {
        const runs = parseRunsFromLine(line)
        const docxRuns = runs.map((r) => new TextRun({ text: r.text || ' ', bold: !!r.bold, font: 'Courier New', size: 20 }))
        // Se linha completamente vazia após limpeza, manter 1 espaço
        if (!docxRuns.length) docxRuns.push(new TextRun({ text: ' ', font: 'Courier New', size: 20 }))
        children.push(new Paragraph({ children: docxRuns, spacing: { before: 0, after: 0 } }))
      }
    } else {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '(Cifra não cadastrada)', italics: true, color: '999999', font: 'Courier New', size: 18 })],
          spacing: { before: 40, after: 0 },
        })
      )
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 567, right: 567, bottom: 567, left: 567 }, // 1 cm
          },
        },
        children,
      },
    ],
  })

  const buffer = await Packer.toBuffer(doc)

  setHeader(event, 'Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
  setHeader(event, 'Content-Disposition', 'attachment; filename="cantos.docx"')
  setHeader(event, 'Content-Length', String(buffer.length))
  return buffer
})
