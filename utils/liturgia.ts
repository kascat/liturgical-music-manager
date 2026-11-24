// Utilitários de liturgia (cálculos puros a partir da data).

export const ANOS_LITURGICOS = ['A', 'B', 'C'] as const
export const PARIDADES_ANO = ['Par', 'Ímpar'] as const

export type AnoLiturgico = (typeof ANOS_LITURGICOS)[number]
export type ParidadeAno = (typeof PARIDADES_ANO)[number]

function valoresUnicosValidos<T extends string>(valores: unknown, validos: readonly T[]): T[] {
  if (!Array.isArray(valores)) return []
  const set = new Set<T>()
  for (const valor of valores) {
    if (typeof valor === 'string' && (validos as readonly string[]).includes(valor)) {
      set.add(valor as T)
    }
  }
  return Array.from(set)
}

/**
 * Regra de exibição por ciclo ABC:
 * - vazio ou todos os anos marcados = aparece em todos;
 * - caso contrário, precisa conter o ano da data.
 */
export function anosPermitem(anos: unknown, anoData: string): boolean {
  const validos = valoresUnicosValidos(anos, ANOS_LITURGICOS)
  if (!validos.length || validos.length >= ANOS_LITURGICOS.length) return true
  return validos.includes(anoData as AnoLiturgico)
}

/**
 * Regra de exibição por paridade do ano civil:
 * - vazio ou as duas opções marcadas = aparece em todos;
 * - caso contrário, precisa conter a paridade da data.
 */
export function paridadesPermitem(paridades: unknown, paridadeData: string): boolean {
  const validas = valoresUnicosValidos(paridades, PARIDADES_ANO)
  if (!validas.length || validas.length >= PARIDADES_ANO.length) return true
  return validas.includes(paridadeData as ParidadeAno)
}

/**
 * Rótulo curto para as tags da tela do dia.
 * Exemplos: "Ano: A, C", "Ano: Par", "Ano: A, C · Paridade: Par".
 * Vazio/todos = string vazia.
 */
export function formatarRestricaoAnos(anos: unknown, paridades: unknown): string {
  const abc = valoresUnicosValidos(anos, ANOS_LITURGICOS)
  const par = valoresUnicosValidos(paridades, PARIDADES_ANO)
  const partes: string[] = []

  if (abc.length && abc.length < ANOS_LITURGICOS.length) {
    partes.push(`Ano: ${abc.join(', ')}`)
  }
  if (par.length && par.length < PARIDADES_ANO.length) {
    if (partes.length) partes.push(`Paridade: ${par.join(', ')}`)
    else partes.push(`Ano: ${par.join(', ')}`)
  }

  return partes.join(' · ')
}

// Primeiro domingo do Advento do ano civil informado:
// o domingo que cai entre 27/11 e 03/12.
export function primeiroDomingoAdvento(ano: number): Date {
  const d = new Date(Date.UTC(ano, 10, 27)) // 27 de novembro
  while (d.getUTCDay() !== 0) d.setUTCDate(d.getUTCDate() + 1)
  return d
}

// Ano litúrgico do ciclo dominical: A, B ou C.
// O ciclo começa no Advento; 2022 (Advento) → A, 2023 → B, 2024 → C, 2025 → A...
export function anoLiturgico(data: string): 'A' | 'B' | 'C' {
  const [ano, mes, dia] = data.split('-').map(Number)
  if (!ano || !mes || !dia) return 'A'
  const advento = primeiroDomingoAdvento(ano)
  const atual = new Date(Date.UTC(ano, mes - 1, dia))
  const inicio = atual >= advento ? ano : ano - 1
  const idx = (((inicio - 2022) % 3) + 3) % 3
  return (['A', 'B', 'C'] as const)[idx]
}

// Paridade do ano civil da data.
export function anoParImpar(data: string): 'Par' | 'Ímpar' {
  const ano = Number(data.split('-')[0])
  return ano % 2 === 0 ? 'Par' : 'Ímpar'
}
