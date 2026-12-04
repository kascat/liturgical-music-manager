/**
 * Motor puro da liturgia: hierarquia de Comuns, ordem de slots e substituição de nomes.
 * Sem I/O; testável isoladamente.
 */

export const HIERARQUIA_COMUNS = [
  'comum-nossa-senhora',
  'comum-martires',
  'comum-pastores',
  'comum-doutores',
  'comum-virgens',
  'comum-santos-santas',
] as const

export const COMUM_GERAL_TEMPO_COMUM = 'comum-geral-tempo-comum'

const EXTRA_ORDEM: Record<string, number> = {
  extra_bencao_do_fogo: 1,
  extra_exulte: 2,
  extra_introducao_as_leituras: 5,
  extra_oracao_universal: 115,
  extra_adoracao_da_cruz: 118,
}

/** Ordem de exibição do slot (menor primeiro). */
export function ordemSlot(slot: string): number {
  if (slot in EXTRA_ORDEM) return EXTRA_ORDEM[slot]
  if (slot.startsWith('extra_')) return 50

  const base: Record<string, number> = {
    antifona_entrada: 10,
    coleta: 15,
    sequencia: 102,
    aclamacao: 100,
    evangelho: 105,
    creio: 110,
    oracao_fieis: 112,
    antifona_ofertorio: 120,
    sobre_oferendas: 125,
    antifona_comunhao: 130,
    apos_comunhao: 140,
  }
  if (slot in base) return base[slot]

  const m = slot.match(/^(primeira|segunda|terceira|quarta|quinta|sexta|setima)_leitura$/)
  if (m) return 20 + (['primeira','segunda','terceira','quarta','quinta','sexta','setima'].indexOf(m[1])) * 10
  const ms = slot.match(/^(salmo|canto|oracao)_(\d+)$/)
  if (ms) {
    const n = Number(ms[2])
    if (ms[1] === 'salmo' || ms[1] === 'canto') return 25 + (n - 1) * 10
    return 30 + (n - 1) * 10
  }
  if (slot === 'epistola') return 95
  return 999
}

export function compararSlot(a: { slot: string; opcao?: number; forma?: string }, b: { slot: string; opcao?: number; forma?: string }): number {
  const oa = ordemSlot(a.slot)
  const ob = ordemSlot(b.slot)
  if (oa !== ob) return oa - ob
  if ((a.opcao || 0) !== (b.opcao || 0)) return (a.opcao || 0) - (b.opcao || 0)
  const fa = a.forma === 'longa' ? 0 : a.forma === 'breve' ? 1 : 2
  const fb = b.forma === 'longa' ? 0 : b.forma === 'breve' ? 1 : 2
  return fa - fb
}

export function comumPadrao(categorias: string[]): string | null {
  return HIERARQUIA_COMUNS.find((c) => categorias.includes(c)) || null
}

/** Nome curto para substituir (Nome)/(N.) no texto do Comum. */
export function nomeCurto(nome: string): string {
  let n = (nome || '').trim()
  n = n.replace(/^(Santo|Santa|São|São|Beato|Beata|Servo de Deus|Serva de Deus)\s+/i, '')
  n = n.split(',')[0].trim()
  n = n.replace(/\s+\(.*\)\s*$/, '').trim()
  return n || nome
}

export function substituirNome(texto: string, nome: string): string {
  if (!texto) return texto
  const curto = nomeCurto(nome)
  return texto.replace(/\((?:Nome|N\.)\)/g, curto)
}

export function slotKey(i: { slot: string; variante?: string; ordem?: number; opcao?: number; forma?: string; contextoTempo?: string }): string {
  return [i.slot, i.variante || '', i.ordem || 0, i.opcao || 0, i.forma || '', i.contextoTempo || ''].join('|')
}

export function parseArray(v: string | null | undefined): string[] {
  if (!v) return []
  try {
    const x = JSON.parse(v)
    return Array.isArray(x) ? x : []
  } catch {
    return []
  }
}
