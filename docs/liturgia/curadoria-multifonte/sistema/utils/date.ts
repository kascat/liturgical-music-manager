/**
 * Datas: o motor litúrgico trabalha em UTC; no frontend aplica-se offset fixo UTC-3 (Brasil).
 */

export function hojeLocal(): string {
  const now = new Date()
  const offset = -3 * 60
  const local = new Date(now.getTime() + (offset - now.getTimezoneOffset()) * 60000)
  return local.toISOString().split('T')[0]
}

export function formatarDataBR(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}
