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

const DIAS_SEMANA_CURTOS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
const MESES_CURTOS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']

function dataUTC(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

/** Abreviação do dia da semana: `QUI`. */
export function diaSemanaCurto(iso: string): string {
  const d = dataUTC(iso)
  return d ? DIAS_SEMANA_CURTOS[d.getUTCDay()] : ''
}

/** Dia e mês abreviados: `19/NOV`. */
export function diaMesCurto(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const [, m, d] = iso.split('-')
  return `${d}/${MESES_CURTOS[Number(m) - 1] || m}`
}

/** Data curta para rótulos: `QUI 19/NOV`. */
export function formatarDataCurta(iso: string): string {
  const semana = diaSemanaCurto(iso)
  return semana ? `${semana} ${diaMesCurto(iso)}` : iso
}

/** Soma (ou subtrai) dias de uma data ISO, em UTC. */
export function adicionarDiasISO(iso: string, delta: number): string {
  const d = dataUTC(iso)
  if (!d) return iso
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

/** Domingo da semana da data informada (semana civil, domingo a sábado). */
export function domingoDaSemana(iso: string): string {
  const d = dataUTC(iso)
  if (!d) return iso
  d.setUTCDate(d.getUTCDate() - d.getUTCDay())
  return d.toISOString().slice(0, 10)
}
