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
