/**
 * Composable para renderizar cifras com realce de acordes e transposição opcional
 * - Detecta linhas que contêm apenas acordes e as destaca em negrito
 * - Opcionalmente transpõe os acordes em ±n semitons, preservando sufixos e baixo (slash)
 */

// Regex de acordes abrangente:
// - Tônica: A–G com sustenido/bemol opcionais (A, Bb, C#, etc.)
// - Qualidades/sufixos usuais: m, maj, min, dim, aug, sus2/sus4, add9, 6, 7, 9, 11, 13, m7, M7, maj7, 5, 4, 2
// - Permite combinações como: C#m7, F#maj7, Bbadd9, Dsus4, G5
// - Baixo invertido com barra: /[Nota][acidente?] (ex.: A/C#, D/F#, G/B, A/Db)
// - Permite também sufixos como (no3), (add4) entre parênteses ao final (casos ocasionais)
const CHORD_REGEX =
  /^[A-G](#|b)?(?:m|M|maj|min|dim|aug|sus2|sus4|add9|7|9|11|13|m7|M7|maj7|6|5|4|2)?(?:\/([A-G](#|b)?))?(?:\((?:no\d|add\d)\))?$/

// Versão com grupos de captura para parse detalhado
const CHORD_PARSE =
  /^([A-G])(#{1}|b)?((?:m|M|maj|min|dim|aug|sus2|sus4|add9|7|9|11|13|m7|M7|maj7|6|5|4|2)?)?(?:\/([A-G])(#{1}|b)?)?(\((?:no\d|add\d)\))?$/

// Escalas de nomes para 12 semitons
const SHARP_NOTES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'] as const
const FLAT_NOTES  = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'] as const

const NATURAL_INDEX: Record<string, number> = {
  C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11,
}

function mod(n: number, m: number) { return ((n % m) + m) % m }

function noteIndex(letter: string, accidental?: string): number {
  let idx = NATURAL_INDEX[letter]
  if (accidental === '#') idx += 1
  else if (accidental === 'b') idx -= 1
  return mod(idx, 12)
}

function formatNote(idx: number, preferFlats: boolean | undefined, hintAcc?: string): string {
  // Se a nota original tinha bemol, manter bemol; se tinha sustenido, manter sustenido
  if (hintAcc === 'b') return FLAT_NOTES[idx]
  if (hintAcc === '#') return SHARP_NOTES[idx]
  return preferFlats ? FLAT_NOTES[idx] : SHARP_NOTES[idx]
}

export function transposeNote(letter: string, accidental: '#' | 'b' | undefined, semitones: number, preferFlats?: boolean): string {
  const idx = noteIndex(letter, accidental)
  const nidx = mod(idx + semitones, 12)
  return formatNote(nidx, preferFlats, accidental)
}

export function transposeChordToken(token: string, semitones: number, preferFlats?: boolean): string {
  const m = token.trim().match(CHORD_PARSE)
  if (!m) return token
  const [, root, rootAcc, qual = '', bass, bassAcc, paren = ''] = m
  const rootOut = transposeNote(root, rootAcc as any, semitones, preferFlats)
  const bassOut = bass ? transposeNote(bass, bassAcc as any, semitones, preferFlats) : ''
  return bassOut ? `${rootOut}${qual}/${bassOut}${paren}` : `${rootOut}${qual}${paren}`
}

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

export function renderCifraTransposta(cifra: string, semitones: number, preferFlats?: boolean): string {
  if (!cifra) return ''
  // Se semitones = 0 e não há preferência explícita de acidentes, apenas renderiza normal.
  // Caso haja preferência (preferFlats definido), ainda assim reprocessa os acordes para
  // aplicar a grafia desejada (# ou b) mantendo o mesmo tom.
  const onlyRender = semitones === 0 && typeof preferFlats === 'undefined'
  if (onlyRender) return renderCifra(cifra)
  const lines = cifra.split('\n')
  return lines
    .map((line) => {
      if (!isChordLine(line)) return escapeHtml(line)
      // Preservar espaços originais: quebrar em tokens e separadores
      const parts = line.match(/\S+|\s+/g) || [line]
      const transposed = parts
        .map((p) => (p.trim() && isChordToken(p.trim()) ? transposeChordToken(p.trim(), semitones, preferFlats) : p))
        .join('')
      return `<strong class="cifra-acordes">${escapeHtml(transposed)}</strong>`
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
  return { renderCifra, renderCifraTransposta, transposeChordToken, transposeNote }
}
