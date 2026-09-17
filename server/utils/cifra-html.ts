import { normalizarCifraHtml } from '~/utils/cifra-html'

/**
 * Sanitiza a cifra recebida pela API: mantém apenas negrito (<strong>) no
 * formato canônico "texto puro + <strong>". Retorna null quando vazia.
 */
export function sanitizarCifra(input: unknown): string | null {
  const canonico = normalizarCifraHtml(input)
  return canonico ? canonico : null
}
