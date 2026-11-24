/**
 * Gera um slug kebab-case sem acentos a partir de um texto.
 * Usado no cadastro de dias litúrgicos (campo `slug`, chave estável dos dias).
 */
export function slugify(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
