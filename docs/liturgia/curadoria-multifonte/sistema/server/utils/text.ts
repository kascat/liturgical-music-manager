/**
 * Normalização de texto para busca: remove acentos/diacríticos e baixa a caixa.
 * Usado para filtros acento-insensíveis (SQLite não possui `unaccent`).
 */
export function normalizarTexto(valor: unknown): string {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}
