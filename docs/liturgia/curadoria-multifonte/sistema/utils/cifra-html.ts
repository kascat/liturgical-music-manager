/**
 * Normalização de cifra com negrito (HTML mínimo).
 *
 * Formato canônico armazenado em `Canto.cifra`: "texto puro + <strong>".
 * - Apenas trechos em negrito são envolvidos por <strong> (sem atributos).
 * - Todo o restante permanece literal (não escapado) — mantém compatibilidade
 *   com cantos legados (texto puro) sem migração.
 */

import { isChordLine, stripNegritoHtml } from '~/composables/useCifra'

// Remove tags que "parecem" tags reais (letra inicial), preservando <strong>/<b>
const RE_TAG_PLAUSIVEL = /<\/?(?!(?:strong|b)\b)[a-zA-Z][^>]*>/g
const RE_BLOCO_ABRE = /<(?:div|p|li|tr|h[1-6])\b[^>]*>/gi
const RE_BLOCO_FECHA = /<\/(?:div|p|li|tr|h[1-6])\s*>/gi
const RE_BLOCO_JUNCAO = /<\/(?:div|p|li|tr|h[1-6])\s*>\s*<(?:div|p|li|tr|h[1-6])\b[^>]*>/gi
const RE_NEGRITO_ABRE = /<(?:b|strong)\b[^>]*>/gi
const RE_NEGRITO_FECHA = /<\/(?:b|strong)\s*>/gi

function decodificarEntidades(texto: string): string {
  return texto
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&#x0*27;/gi, "'")
    .replace(/&amp;/gi, '&')
}

// Garante que o negrito não cruze linhas, reabrindo/fechando quando necessário
function rebalancearNegrito(texto: string): string {
  let aberto = false
  return texto
    .split('\n')
    .map((linha) => {
      let res = aberto ? '<strong>' : ''
      for (const parte of linha.split(/(<\/?(?:strong|b)\b[^>]*>)/gi)) {
        if (/^<(?:strong|b)\b[^>]*>$/i.test(parte)) {
          if (!aberto) { res += '<strong>'; aberto = true }
        } else if (/^<\/(?:strong|b)\s*>$/i.test(parte)) {
          if (aberto) { res += '</strong>'; aberto = false }
        } else {
          res += parte
        }
      }
      if (aberto) res += '</strong>'
      return res
    })
    .join('\n')
}

/**
 * Converte HTML de editor/colagem em canônico "texto puro + <strong>".
 * Tolerante a <b>/<strong> com atributos, <br>, blocos e entidades.
 */
export function normalizarCifraHtml(input: unknown): string {
  if (typeof input !== 'string' || !input) return ''
  let s = input
  // Fast-path: sem HTML/entidades → mantém idêntico (compatibilidade)
  if (!/[<&]/.test(s)) return s

  // Blocos perigosos (com conteúdo)
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '')

  // Quebras
  s = s.replace(/<br\s*\/?>/gi, '\n')
  s = s.replace(RE_BLOCO_JUNCAO, '\n')
  s = s.replace(RE_BLOCO_FECHA, '\n')
  s = s.replace(RE_BLOCO_ABRE, '\n')
  s = s.replace(/^\n+/, '').replace(/\n+$/, '')

  // Colagem do Word: span com font-weight bold → strong
  s = s.replace(
    /<span\b[^>]*style="[^"]*font-weight\s*:\s*(?:bold|[6-9]00)[^"]*"[^>]*>([\s\S]*?)<\/span\s*>/gi,
    '<strong>$1</strong>',
  )

  // Normaliza tags de negrito (descarta atributos)
  s = s.replace(RE_NEGRITO_ABRE, '<strong>')
  s = s.replace(RE_NEGRITO_FECHA, '</strong>')

  // Remove demais tags
  s = s.replace(RE_TAG_PLAUSIVEL, '')

  // Entidades e balanceamento por linha
  s = decodificarEntidades(s)
  s = rebalancearNegrito(s)

  // Limpa negrito vazio/redundante (apenas na mesma linha, sem consumir \n)
  s = s.replace(/<strong>[ \t]*<\/strong>/gi, '')
  s = s.replace(/<strong>[ \t]*<strong>/gi, '<strong>')
  s = s.replace(/<\/strong>[ \t]*<\/strong>/gi, '</strong>')
  s = s.replace(/<\/strong>[ \t]*<strong>/gi, '')

  // Linha de acorde não precisa de negrito explícito (já é destacada na renderização)
  s = s
    .split('\n')
    .map((linha) => {
      const plain = stripNegritoHtml(linha)
      if (plain.trim() && isChordLine(plain)) return plain
      return linha
    })
    .join('\n')

  return s
}

/**
 * Extrai o texto canônico a partir de um editor contenteditable.
 * Client-only (usa DOM). Texto decodifica entidades automaticamente;
 * <br>/blocos viram \n; <strong>/<b> viram <strong>.
 */
export function extrairCanonicoDoEditor(el: HTMLElement | null): string {
  if (!el) return ''

  const linhas: string[] = []
  let atual = ''

  const pushLinha = () => { linhas.push(atual); atual = '' }
  const BLOCOS = ['div', 'p', 'li', 'tr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']

  const visitar = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      atual += node.textContent || ''
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    const tag = (node as HTMLElement).tagName.toLowerCase()
    if (tag === 'br') { pushLinha(); return }
    const isBloco = BLOCOS.includes(tag)
    if (isBloco && atual) pushLinha()
    const isBold = tag === 'strong' || tag === 'b'
    if (isBold) atual += '<strong>'
    node.childNodes.forEach(visitar)
    if (isBold) atual += '</strong>'
    if (isBloco) pushLinha()
  }

  el.childNodes.forEach(visitar)
  linhas.push(atual)

  // Remove quebras finais vazias criadas pelo fechamento de blocos
  while (linhas.length > 1 && linhas[linhas.length - 1] === '') linhas.pop()

  return normalizarCifraHtml(linhas.join('\n'))
}
