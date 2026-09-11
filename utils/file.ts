/**
 * Utilitários de arquivo/download no cliente.
 */

export function sanitizeFilename(nome: string, fallback = 'arquivo'): string {
  let base = (nome || '').trim()
  base = base
    .replace(/[\\/:*?"<>|]+/g, '') // caracteres proibidos (Windows/macOS)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
  return base || fallback
}

export function baixarBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
