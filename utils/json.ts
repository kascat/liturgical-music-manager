/**
 * Utilidades de parse de JSON-string gravado no SQLite.
 * Dados legados podem estar malformados — sempre com fallback tolerante.
 */

export function parseJsonArray<T = string>(json: string | null | undefined): T[] {
  if (!json) return []
  try {
    const parsed = JSON.parse(json)
    return Array.isArray(parsed) ? parsed as T[] : []
  } catch {
    return []
  }
}

export function parseJson<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback
  try {
    return JSON.parse(json) as T
  } catch {
    return fallback
  }
}
