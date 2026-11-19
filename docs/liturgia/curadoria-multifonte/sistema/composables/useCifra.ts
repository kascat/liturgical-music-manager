/**
 * Composable para renderizar cifras com realce de acordes e transposição opcional
 * - Detecta linhas que contêm apenas acordes e as destaca em negrito
 * - Opcionalmente transpõe os acordes em ±n semitons, preservando sufixos e baixo (slash)
 */

/**
 * Regex de parse de acordes:
 *
 * 1: nota raiz          -> C
 * 2: acidente raiz      -> # | b
 * 3: sufixo completo    -> m7, maj7, sus4, add9, °, etc
 * 4: baixo invertido    -> E
 * 5: acidente do baixo  -> # | b
 *
 * Exemplos:
 *  C#m7
 *  Bbadd9
 *  G7(b9)
 *  C#°/E
 *  Fsus4
 */
// Regex simples/flexível para DETECTAR se algo provavelmente é um acorde
// Boa para:
// - destacar cifras
// - remover cifras
// - identificar linhas musicais
// - uso geral no sistema
const CHORD_REGEX =
  /^\(?\s*[A-G](?:#|b)?(?:maj|min|m|M|dim|aug|sus|add|°|º|ø)?(?:\d+)?(?:M)?(?:[-+])?(?:sus\d+)?(?:add\d+)?(?:[#b]\d+)?(?:\([^)]+\))?(?:\/[A-G](?:#|b)?)?\s*\)?$/

// Regex detalhada para PARSEAR o acorde em partes
// Boa para:
// - transpose
// - renderização avançada
// - análise de acordes
const CHORD_PARSE =
  /^(\()?([A-G])(#|b)?((?:maj|min|m|M|dim|aug|sus|add|°|º|ø)?(?:\d+)?(?:M)?(?:[-+])?(?:sus\d+)?(?:add\d+)?(?:[#b]\d+)?(?:\([^)]+\))*)(?:\/([A-G])(#|b)?)?(\))?$/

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
  const [, openParen, root, rootAcc, suffix = '', bass, bassAcc, closeParen,] = m
  const rootOut = transposeNote(root, rootAcc as any, semitones, preferFlats)
  const bassOut = bass ? transposeNote(bass, bassAcc as any, semitones, preferFlats) : ''
  const result = bassOut
    ? `${rootOut}${suffix}/${bassOut}`
    : `${rootOut}${suffix}`

  return `${openParen || ''}${result}${closeParen || ''}`
}

function isChordToken(token: string): boolean {
  return CHORD_REGEX.test(token.trim())
}

export function isChordLine(line: string): boolean {
  if (!line.trim()) return false
  const tokens = line.trim().split(/\s+/)
  if (tokens.length === 0) return false
  // Pelo menos 1 token e todos são acordes
  return tokens.every(isChordToken) && tokens.length >= 1
}

// Detecta se o texto contém tags de negrito (<strong>/<b>, com ou sem atributos)
const NEGRITO_TEST = /<(\/?)(?:strong|b)\b[^>]*>/i
const NEGRITO_STRIP = /<\/?(?:strong|b)\b[^>]*>/gi
const NEGRITO_SPLIT = /(<\/?(?:strong|b)\b[^>]*>)/gi

export function temNegritoHtml(texto: string): boolean {
  return NEGRITO_TEST.test(texto || '')
}

// Remove APENAS as tags de negrito, preservando o restante (inclui < e & literais)
export function stripNegritoHtml(texto: string): string {
  if (!texto) return ''
  return texto.replace(NEGRITO_STRIP, '')
}

// Escapa o texto e reemite apenas <strong> (normaliza <b>/atributos; tolera tags não fechadas)
export function preservarNegrito(line: string): string {
  if (!line) return ''
  const partes = line.split(NEGRITO_SPLIT)
  let out = ''
  let aberto = false
  for (const parte of partes) {
    if (/^<(?:strong|b)\b[^>]*>$/i.test(parte)) {
      if (!aberto) { out += '<strong>'; aberto = true }
    } else if (/^<\/(?:strong|b)\s*>$/i.test(parte)) {
      if (aberto) { out += '</strong>'; aberto = false }
    } else {
      out += escapeHtml(parte)
    }
  }
  if (aberto) out += '</strong>'
  return out
}

export function renderLetra(cifra: string): string {
  if (!cifra) return ''

  const lines = cifra.split('\n')
  return lines
    .filter(line => !isChordLine(stripNegritoHtml(line)))
    .map(preservarNegrito)
    .join('\n')
}

export function renderCifra(cifra: string): string {
  if (!cifra) return ''

  const lines = cifra.split('\n')
  return lines
    .map((line) => {
      const plain = stripNegritoHtml(line)
      if (isChordLine(plain)) {
        return `<strong class="cifra-acordes">${escapeHtml(plain)}</strong>`
      }
      return preservarNegrito(line)
    })
    .join('\n')
}

export function renderCifraTransposta(
  cifra: string,
  semitones: number,
  preferFlats?: boolean,
  alignSpaces: boolean = true,
): string {
  if (!cifra) return ''
  // Se semitones = 0 e não há preferência explícita de acidentes, apenas renderiza normal.
  // Caso haja preferência (preferFlats definido), ainda assim reprocessa os acordes para
  // aplicar a grafia desejada (# ou b) mantendo o mesmo tom.
  const onlyRender = semitones === 0 && typeof preferFlats === 'undefined'
  if (onlyRender) return renderCifra(cifra)

  const lines = cifra.split('\n')
  return lines
    .map((line) => {
      const plain = stripNegritoHtml(line)
      if (!isChordLine(plain)) return preservarNegrito(line)
      // Preservar separadores originais (espaços/tabs). parts alterna [token|separador|token|...]
      const parts = plain.match(/\S+|\s+/g) || [plain]

      // Pré-calcular versões transpostas dos tokens de acorde e aplicar compensação de espaços
      // sem alterar o conteúdo não-acorde. Modificamos somente as strings de separadores (\s+).
      const tokenIsChord: boolean[] = parts.map((p) => !!(p.trim() && isChordToken(p.trim())))
      const transposedToken: (string | null)[] = parts.map((p, i) =>
        tokenIsChord[i] ? transposeChordToken(p.trim(), semitones, preferFlats) : null
      )

      if (alignSpaces) {
        for (let i = 0; i < parts.length; i++) {
          if (!tokenIsChord[i]) continue
          const original = parts[i].trim()
          const transposed = transposedToken[i] as string
          const delta = transposed.length - original.length
          if (delta === 0) continue

          // Preferencialmente ajustar o separador à direita (i+1). Se não existir ou insuficiente, usar esquerda (i-1).
          const rightSepIdx = i + 1
          const leftSepIdx = i - 1

          const isSeparator = (idx: number) =>
            idx >= 0 && idx < parts.length && /^\s+$/.test(parts[idx])

          const spacesCount = (str: string) => {
            // contamos apenas espaços; preservamos tabs (\t) e não removemos
            const onlySpaces = str.replace(/[^ ]/g, '')
            return onlySpaces.length
          }

          // Inserir espaços somente com espaços simples (sem tabs)
          const addSpaces = (idx: number, n: number) => {
            if (!isSeparator(idx) || n <= 0) return 0
            const s = parts[idx]
            const noTabs = s.replace(/\t/g, '')
            parts[idx] = noTabs + ' '.repeat(n)
            return n
          }

          const removeSpaces = (idx: number, n: number) => {
            if (!isSeparator(idx) || n <= 0) return 0
            const s = parts[idx]
            // Remover apenas espaços simples; ignorar tabs e normalizar para espaços
            const onlySpaces = s.replace(/\t/g, '')
            const currentSpaces = spacesCount(onlySpaces)
            const keep = Math.max(1, currentSpaces - n)
            const removed = currentSpaces - keep
            parts[idx] = ' '.repeat(keep)
            return Math.max(0, removed)
          }

          if (delta > 0) {
            // Acorde ficou maior (ganhou #/b): precisamos REMOVER espaços adjacentes para compensar
            let toRemove = delta
            if (isSeparator(rightSepIdx)) {
              const removed = removeSpaces(rightSepIdx, toRemove)
              toRemove -= removed
            }
            if (toRemove > 0 && isSeparator(leftSepIdx)) {
              const removed = removeSpaces(leftSepIdx, toRemove)
              toRemove -= removed
            }
            // Se ainda restar, deixamos como está para manter ao menos 1 espaço entre tokens
          } else {
            // delta < 0: acorde encurtou (perdeu #/b): precisamos ADICIONAR espaços para manter alinhamento
            const toAdd = -delta
            if (isSeparator(rightSepIdx)) {
              addSpaces(rightSepIdx, toAdd)
            } else if (rightSepIdx < parts.length) {
              // Inserir novo separador após o token
              parts.splice(rightSepIdx, 0, ' '.repeat(toAdd))
              // manter arrays auxiliares alinhados
              tokenIsChord.splice(rightSepIdx, 0, false)
              transposedToken.splice(rightSepIdx, 0, null)
            } else {
              // No fim da linha: anexar espaços no final
              parts.push(' '.repeat(toAdd))
              tokenIsChord.push(false)
              transposedToken.push(null)
            }
          }
        }
      }

      // Montar saída substituindo apenas tokens de acorde pelos transpostos
      const rebuilt = parts
        .map((p, i) => (tokenIsChord[i] ? (transposedToken[i] as string) : p))
        .join('')

      return `<strong class=\"cifra-acordes\">${escapeHtml(rebuilt)}</strong>`
    })
    .join('\n')
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
