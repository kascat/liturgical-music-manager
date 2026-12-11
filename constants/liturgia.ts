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

// ── Semanas litúrgicas ──────────────────────────────────────────────────────
// Conjunto canônico e finito. Substituem a antiga tabela `SemanasLiturgicas`:
// o `slug` é o identificador estável usado em `DiasLiturgicos.semanaSlug` e no
// array `Canto.semanas`. O nome exibido vem de `semanaLabel`/`SEMANA_LABELS`.
export interface SemanaInfo {
  slug: string
  nome: string
  numero: number
  tempo: TempoValor
}

/** Nome canônico da semana (o mesmo antes gerado no seed). */
function semanaNomeCanonico(tempo: string, numero: number): string {
  if (tempo === 'natal') {
    return numero >= 2 ? 'Tempo do Natal depois da Epifania' : 'Tempo do Natal antes da Epifania'
  }
  if (tempo === 'pascal' && numero === 1) return '1ª Semana do Tempo Pascal (Oitava da Páscoa)'
  const base: Record<string, string> = {
    advento: 'Semana do Advento',
    quaresma: 'Semana da Quaresma',
    pascal: 'Semana do Tempo Pascal',
    tempo_comum: 'Semana do Tempo Comum',
  }
  return `${numero}ª ${base[tempo] || 'Semana'}`
}

/**
 * Slug estável da semana a partir do tempo + número.
 * Ex.: `('tempo_comum', 25)` → `tempo-comum-25`; `('natal', 2)` → `natal-depois-epifania`.
 */
export function semanaSlug(tempo: string, numero: number): string {
  if (tempo === 'natal') return numero >= 2 ? 'natal-depois-epifania' : 'natal-antes-epifania'
  return `${tempo.replace(/_/g, '-')}-${numero}`
}

function gerarSemanas(): SemanaInfo[] {
  const grupos: { tempo: TempoValor; numeros: number[] }[] = [
    { tempo: 'advento', numeros: [1, 2, 3, 4] },
    // 1 = antes da Epifania; 2 = depois da Epifania
    { tempo: 'natal', numeros: [1, 2] },
    // 6ª semana da Quaresma = Semana Santa
    { tempo: 'quaresma', numeros: [1, 2, 3, 4, 5, 6] },
    { tempo: 'pascal', numeros: [1, 2, 3, 4, 5, 6, 7, 8] },
    { tempo: 'tempo_comum', numeros: Array.from({ length: 34 }, (_, i) => i + 1) },
  ]
  return grupos.flatMap((g) =>
    g.numeros.map((n) => ({
      slug: semanaSlug(g.tempo, n),
      nome: semanaNomeCanonico(g.tempo, n),
      numero: n,
      tempo: g.tempo,
    }))
  )
}

export const SEMANAS: SemanaInfo[] = gerarSemanas()

export const SEMANA_LABELS: Record<string, string> = SEMANAS.reduce((acc, s) => {
  acc[s.slug] = s.nome
  return acc
}, {} as Record<string, string>)

const SEMANA_POR_SLUG: Record<string, SemanaInfo> = SEMANAS.reduce((acc, s) => {
  acc[s.slug] = s
  return acc
}, {} as Record<string, SemanaInfo>)

export function semanaLabel(slug?: string | null): string {
  if (!slug) return ''
  return SEMANA_LABELS[slug] || slug
}

export function semanaTempo(slug?: string | null): TempoValor | null {
  if (!slug) return null
  return SEMANA_POR_SLUG[slug]?.tempo ?? null
}

// Comuns sintéticos (registros `DiasLiturgicos` com tipo='comum').
// Usados em `DiasLiturgicos.categorias` e na hierarquia de fallback de antífonas/orações.
export const COMUNS: { slug: string; nome: string }[] = [
  { slug: 'comum-nossa-senhora', nome: 'Comum de Nossa Senhora' },
  { slug: 'comum-martires', nome: 'Comum dos Mártires' },
  { slug: 'comum-pastores', nome: 'Comum dos Pastores' },
  { slug: 'comum-doutores', nome: 'Comum dos Doutores' },
  { slug: 'comum-virgens', nome: 'Comum das Virgens' },
  { slug: 'comum-santos-santas', nome: 'Comum dos Santos e Santas' },
  { slug: 'comum-geral-tempo-comum', nome: 'Comum Geral do Tempo Comum' },
]

export const COMUM_LABELS: Record<string, string> = COMUNS.reduce((acc, c) => {
  acc[c.slug] = c.nome
  return acc
}, {} as Record<string, string>)

export function comumLabel(slug?: string | null): string {
  if (!slug) return ''
  return COMUM_LABELS[slug] || slug
}

// Vocabulário canônico de `DiaConteudo` (conteúdo da liturgia importada).
// O `slot` é usado pelo motor/tela do dia e pelos vínculos `CantoConteudo`; mantenha
// esta lista sincronizada ao criar novos slots.
export const SLOTS_CONTEUDO: { valor: string; label: string }[] = [
  { valor: 'antifona_entrada', label: 'Antífona de entrada' },
  { valor: 'coleta', label: 'Oração coleta' },
  { valor: 'primeira_leitura', label: '1ª leitura' },
  { valor: 'segunda_leitura', label: '2ª leitura' },
  { valor: 'terceira_leitura', label: '3ª leitura' },
  { valor: 'quarta_leitura', label: '4ª leitura' },
  { valor: 'quinta_leitura', label: '5ª leitura' },
  { valor: 'sexta_leitura', label: '6ª leitura' },
  { valor: 'setima_leitura', label: '7ª leitura' },
  { valor: 'salmo_1', label: 'Salmo 1' },
  { valor: 'salmo_2', label: 'Salmo 2' },
  { valor: 'salmo_3', label: 'Salmo 3' },
  { valor: 'salmo_4', label: 'Salmo 4' },
  { valor: 'salmo_5', label: 'Salmo 5' },
  { valor: 'salmo_6', label: 'Salmo 6' },
  { valor: 'salmo_7', label: 'Salmo 7' },
  { valor: 'salmo_8', label: 'Salmo 8' },
  { valor: 'canto_1', label: 'Cântico 1' },
  { valor: 'canto_2', label: 'Cântico 2' },
  { valor: 'canto_3', label: 'Cântico 3' },
  { valor: 'canto_4', label: 'Cântico 4' },
  { valor: 'canto_5', label: 'Cântico 5' },
  { valor: 'canto_6', label: 'Cântico 6' },
  { valor: 'canto_7', label: 'Cântico 7' },
  { valor: 'oracao_1', label: 'Oração 1' },
  { valor: 'oracao_2', label: 'Oração 2' },
  { valor: 'oracao_3', label: 'Oração 3' },
  { valor: 'oracao_4', label: 'Oração 4' },
  { valor: 'oracao_5', label: 'Oração 5' },
  { valor: 'oracao_6', label: 'Oração 6' },
  { valor: 'oracao_7', label: 'Oração 7' },
  { valor: 'aclamacao', label: 'Aclamação ao Evangelho' },
  { valor: 'evangelho', label: 'Evangelho' },
  { valor: 'sequencia', label: 'Sequência' },
  { valor: 'epistola', label: 'Epístola' },
  { valor: 'antifona_ofertorio', label: 'Antífona do ofertório' },
  { valor: 'sobre_oferendas', label: 'Sobre as oferendas' },
  { valor: 'antifona_comunhao', label: 'Antífona da comunhão' },
  { valor: 'apos_comunhao', label: 'Depois da comunhão' },
  { valor: 'extra_exulte', label: 'Exulte' },
  { valor: 'extra_bencao_do_fogo', label: 'Bênção do fogo' },
  { valor: 'extra_introducao_as_leituras', label: 'Introdução às leituras' },
]

export const TIPOS_CONTEUDO: { valor: string; label: string }[] = [
  { valor: 'leitura', label: 'Leitura' },
  { valor: 'salmo', label: 'Salmo' },
  { valor: 'canto', label: 'Cântico' },
  { valor: 'oracao', label: 'Oração' },
  { valor: 'aclamacao', label: 'Aclamação' },
  { valor: 'evangelho', label: 'Evangelho' },
  { valor: 'sequencia', label: 'Sequência' },
  { valor: 'antifona_entrada', label: 'Antífona de entrada' },
  { valor: 'antifona_ofertorio', label: 'Antífona do ofertório' },
  { valor: 'antifona_comunhao', label: 'Antífona da comunhão' },
  { valor: 'coleta', label: 'Coleta' },
  { valor: 'sobre_oferendas', label: 'Sobre as oferendas' },
  { valor: 'apos_comunhao', label: 'Depois da comunhão' },
  { valor: 'extra', label: 'Extra' },
]

export const VARIANTES_CONTEUDO: { valor: string; label: string }[] = [
  { valor: '', label: '—' },
  { valor: 'missal', label: 'Missal' },
  { valor: 'gradual', label: 'Gradual' },
  { valor: 'gradual_simplex', label: 'Gradual Simples' },
]

export const USOS_CONTEUDO: { valor: string; label: string }[] = [
  { valor: '', label: '—' },
  { valor: 'ad_libitum', label: 'Ad libitum' },
]

export const FORMAS_CONTEUDO: { valor: string; label: string }[] = [
  { valor: '', label: '—' },
  { valor: 'breve', label: 'Breve' },
  { valor: 'longa', label: 'Longa' },
]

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
  'epifania-vigilia',
  'batismo-do-senhor',
  'quarta-feira-de-cinzas',
  'domingo-de-ramos',
  'pascoa',
  'ascensao',
  'pentecostes',
  'pentecostes-vigilia',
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
  { valor: 65, label: 'Festas do Senhor' },
  { valor: 60, label: 'Domingos do Tempo Comum e do Natal' },
  { valor: 45, label: 'Festas' },
  { valor: 40, label: 'Memória' },
  { valor: 20, label: 'Férias privilegiadas (17 a 24 de dezembro, oitava de Natal, etc.)' },
  { valor: 10, label: 'Férias comuns' },
  // Abaixo das férias por decisão de exibição: numa féria com memória facultativa, a
  // féria é o título/1º item. Ver `docs/calendario-liturgico-brasil.md` §6.2.
  { valor: 8, label: 'Memória facultativa' },
  // Formulários secundários (ex.: Missa da Vigília): aparecem na data, mas não viram
  // título do dia anterior — ver `docs/calendario-liturgico-brasil.md` §9.
  { valor: 5, label: 'Vigília (formulário secundário)' },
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

// ── Tipos de dia litúrgico (campo `tipo` de DiasLiturgicos) ──────────────────
export type TipoDiaValor = 'fixo' | 'movel' | 'estrutural'

export const TIPOS_DIA: { valor: TipoDiaValor; label: string }[] = [
  { valor: 'fixo', label: 'Fixo (data fixa)' },
  { valor: 'movel', label: 'Móvel (resolvido pelo motor)' },
  { valor: 'estrutural', label: 'Estrutural (semana/féria/oitava)' },
]

export function tipoDiaLabel(v?: string | null): string {
  return TIPOS_DIA.find((t) => t.valor === v)?.label || (v || '')
}

/**
 * Classe de cor para a "bolinha" de um dia (cor sólida): usa a cor própria do dia;
 * quando ausente, cai na cor do tempo litúrgico. Combine com `.ponto-dia`
 * (`assets/css/main.css`).
 */
export function classeCorDia(cor?: string | null, tempo?: string | null): string {
  if (cor) return `cor-${cor}`
  return tempo ? `tempo-${tempo}` : ''
}
