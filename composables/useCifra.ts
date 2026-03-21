/**
 * Composable para renderizar cifras com realce de acordes
 * Identifica linhas que contêm apenas acordes e as destaca em negrito
 */

const CHORD_REGEX = /^[A-G](#|b)?(m|M|maj|min|dim|aug|sus2|sus4|add9|7|9|11|13|m7|M7|maj7|6|5|4|2)?(\/(#|b)?[A-G])?$/

function isChordToken(token: string): boolean {
  return CHORD_REGEX.test(token.trim())
}

function isChordLine(line: string): boolean {
  if (!line.trim()) return false
  const tokens = line.trim().split(/\s+/)
  if (tokens.length === 0) return false
  // Pelo menos 1 token e todos são acordes
  return tokens.every(isChordToken) && tokens.length >= 1
}

export function renderCifra(cifra: string): string {
  if (!cifra) return ''

  const lines = cifra.split('\n')
  return lines
    .map((line) => {
      if (isChordLine(line)) {
        return `<strong class="cifra-acordes">${escapeHtml(line)}</strong>`
      }
      return escapeHtml(line)
    })
    .join('\n')
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export const useCifra = () => {
  return { renderCifra }
}
