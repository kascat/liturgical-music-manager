/**
 * Normalização de URLs para exibição em embed (partituras/documentos).
 *
 * - Google Drive: converte qualquer formato (`/file/d/{id}/view`, `/d/{id}`,
 *   `open?id=`, `uc?id=`, com ou sem query string) para `.../preview`.
 * - Google Docs/Slides/Sheets/Forms: converte para a URL de embed.
 * - PDFs diretos (pathname termina em `.pdf`, ou `?format=pdf`): usados como estão.
 * - Caso não haja embed conhecido: retorna `null` (usar fallback de link externo).
 *   (OneDrive não é suportado: os links não fornecem `resid`/`authkey` de forma
 *   confiável para montar a URL de embed.)
 *
 * Funções puras (sem dependências de Nuxt) — reutilizáveis em scripts (`tsx`).
 */

const DRIVE_HOST = /(^|\.)drive\.google\.com$/i
const DOCS_HOST = /(^|\.)docs\.google\.com$/i

/** Extrai o id de um arquivo do Google Drive de qualquer formato de URL. */
export function extrairDriveId(url: string): string | null {
  if (!url) return null
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  if (!DRIVE_HOST.test(u.hostname)) return null

  // /file/d/{id}/...
  const fileMatch = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
  if (fileMatch) return fileMatch[1]

  // /d/{id}
  const dMatch = u.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/)
  if (dMatch) return dMatch[1]

  // open?id= / uc?id= / qualquer ?id=
  const id = u.searchParams.get('id')
  if (id) return id

  return null
}

function ehPdf(u: URL): boolean {
  if (u.pathname.toLowerCase().endsWith('.pdf')) return true
  if ((u.searchParams.get('format') || '').toLowerCase() === 'pdf') return true
  return false
}

/**
 * Retorna uma URL pronta para `<iframe>`/embed, ou `null` quando não há
 * embed conhecido (nesse caso o consumidor deve exibir o link externo).
 */
export function urlEmbed(url: string): string | null {
  if (!url) return null
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }

  const host = u.hostname.toLowerCase()

  if (DRIVE_HOST.test(host)) {
    const id = extrairDriveId(url)
    return id ? `https://drive.google.com/file/d/${id}/preview` : null
  }

  if (DOCS_HOST.test(host)) {
    const m = u.pathname.match(/\/(document|presentation|spreadsheets|forms)\/d\/([a-zA-Z0-9_-]+)/)
    if (!m) return null
    const [, kind, id] = m
    if (kind === 'forms') return `https://docs.google.com/forms/d/${id}/viewform?embedded=true`
    return `https://docs.google.com/${kind}/d/${id}/preview`
  }

  if (ehPdf(u)) return url

  return null
}

/** Indica se a URL pode ser exibida em embed. */
export function podeEmbutir(url: string): boolean {
  return urlEmbed(url) !== null
}
