export type TempoValor = 'advento' | 'natal' | 'quaresma' | 'semana_santa' | 'pascal' | 'tempo_comum'

export const TEMPOS: { valor: TempoValor; label: string }[] = [
  { valor: 'advento', label: 'Advento' },
  { valor: 'natal', label: 'Natal' },
  { valor: 'quaresma', label: 'Quaresma' },
  { valor: 'semana_santa', label: 'Semana Santa' },
  { valor: 'pascal', label: 'Páscoa' },
  { valor: 'tempo_comum', label: 'Tempo Comum' },
]

export const TEMPO_LABELS: Record<TempoValor, string> = TEMPOS.reduce((acc, t) => {
  acc[t.valor] = t.label
  return acc
}, {} as Record<TempoValor, string>)

export function tempoLabel(t: string): string {
  // aceita string para ser resiliente a dados externos
  return (TEMPO_LABELS as Record<string, string>)[t] || t
}

export const MOMENTOS: string[] = [
  'Refrão orante',
  'Abertura',
  'Perdão',
  'Glória',
  'Salmo',
  'Sequência',
  'Aclam. ao Evangelho',
  'Creio',
  'Oração dos Fiéis',
  'Ofertório',
  'Santo',
  'Doxologia Final (Amém)',
  'Pai-Nosso',
  'Cordeiro',
  'Comunhão',
  'Pós-Comunhão',
  'Final',
  'Canto Mariano',
  'Hino',
  'Aspersão',
  'Adoração',
  'Batismo',
  'Crisma',
  'Velas',
]

// Slugs das celebrações de data móvel (códigos de resolução do motor).
// Mantidos em sincronia com `docs/liturgia/dias-liturgicos.csv` (tipo = movel).
export const SLUGS_MOVEIS: string[] = [
  'sagrada-familia',
  'epifania',
  'batismo-do-senhor',
  'quarta-feira-de-cinzas',
  'domingo-de-ramos',
  'pascoa',
  'ascensao',
  'pentecostes',
  'santissima-trindade',
  'corpus-christi',
  'sagrado-coracao',
  'imaculado-coracao',
  'cristo-rei',
  'mae-da-igreja',
  'santa-maria-mae-de-deus',
]

// Solenidades de data fixa que o motor transfere para o domingo (regra CNBB).
export const SLUGS_TRANSFERIDAS: string[] = [
  'santos-pedro-e-sao-paulo',
  'assuncao',
  'todos-os-santos',
]

// Prioridade litúrgica (ordemDestaque)
export const PRIORIDADES_LITURGICAS: { valor: number; label: string }[] = [
  { valor: 100, label: 'Tríduo Pascal' },
  { valor: 90, label: 'Natal, Epifania, Ascensão, Pentecostes' },
  { valor: 85, label: 'Domingos do Advento, Quaresma, Páscoa' },
  { valor: 80, label: 'Quarta-feira de Cinzas, Semana Santa, Oitava da Páscoa' },
  { valor: 70, label: 'Solenidades' },
  { valor: 60, label: 'Domingos do Tempo Comum e do Natal' },
  { valor: 50, label: 'Festas do Senhor' },
  { valor: 45, label: 'Festas' },
  { valor: 40, label: 'Memória' },
  { valor: 30, label: 'Memória facultativa' },
  { valor: 20, label: 'Férias privilegiadas (17 a 24 de dezembro, oitava de Natal, etc.)' },
  { valor: 10, label: 'Férias comuns' },
]

export const PRIORIDADE_LABELS: Record<number, string> = PRIORIDADES_LITURGICAS.reduce((acc, p) => {
  acc[p.valor] = p.label
  return acc
}, {} as Record<number, string>)

export function prioridadeLabel(v?: number | null): string {
  if (v == null || v === 0) return ''
  return PRIORIDADE_LABELS[v] || String(v)
}

// Grau litúrgico do dia (mesmos valores da referência canônica)
export type GrauValor = 'Solenidade' | 'Festa' | 'Memória' | 'Memória facultativa'

export const GRAUS: { valor: GrauValor; label: string }[] = [
  { valor: 'Solenidade', label: 'Solenidade' },
  { valor: 'Festa', label: 'Festa' },
  { valor: 'Memória', label: 'Memória' },
  { valor: 'Memória facultativa', label: 'Memória facultativa' },
]

// Cores litúrgicas (cor do dia; fallback para a cor do tempo)
export type CorLiturgicaValor = 'branco' | 'vermelho' | 'verde' | 'roxo' | 'rosa' | 'preto' | 'dourado'

export const CORES_LITURGICAS: { valor: CorLiturgicaValor; label: string }[] = [
  { valor: 'branco', label: 'Branco' },
  { valor: 'vermelho', label: 'Vermelho' },
  { valor: 'verde', label: 'Verde' },
  { valor: 'roxo', label: 'Roxo' },
  { valor: 'rosa', label: 'Rosa' },
  { valor: 'preto', label: 'Preto' },
  { valor: 'dourado', label: 'Dourado' },
]

export function corLabel(v?: string | null): string {
  return CORES_LITURGICAS.find((c) => c.valor === v)?.label || ''
}

/**
 * Cor exibida do dia: a cor própria da celebração, **com override de estação**.
 * Memórias (obrigatórias ou facultativas) em Advento/Quaresma aparecem na cor do
 * tempo (violeta/roxo); festas e solenidades mantêm a cor própria. Quando a cor
 * é nula (`null`), a UI usa o fallback `tempo-<tempo>`.
 */
export function corEfetiva(
  cor: string | null | undefined,
  tempo: string | null | undefined,
  grau: string | null | undefined
): string | null {
  if (!cor) return null
  const memoria = grau === 'Memória' || grau === 'Memória facultativa'
  if ((tempo === 'advento' || tempo === 'quaresma') && memoria) return null
  return cor
}
