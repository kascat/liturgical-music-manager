// Utilitários de liturgia (cálculos puros a partir da data).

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
