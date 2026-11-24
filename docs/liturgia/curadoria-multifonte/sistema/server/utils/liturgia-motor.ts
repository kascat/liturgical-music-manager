// Motor de conteúdo litúrgico — partes puras (ordenação, hierarquia de Comuns, chaves).
//
// Regras de herança/fallback em runtime (ver docs/liturgia/arquitetura-conteudo-liturgico.md §4):
//   I  — féria do TC herda antífonas/orações do Domingo da mesma semana;
//   II — santo/memória usa o Comum padrão (categorias + hierarquia) no que não tem próprio;
//   III— leituras/salmo/aclamação permanecem ferais (NÃO entram no fallback);
//   IV — Glória/Creio (ver `regras-cantos-dia.ts` para cantos);
//   V  — santos coincidentes + plural (montador de saída; pendente).

export const HIERARQUIA_COMUNS = [
  'comum-nossa-senhora',
  'comum-martires',
  'comum-pastores',
  'comum-doutores',
  'comum-virgens',
  'comum-santos-santas',
] as const

/** Comum padrão do santo: o de maior prioridade entre as suas categorias. */
export function comumPadrao(categorias: string[]): string | null {
  return HIERARQUIA_COMUNS.find((c) => categorias.includes(c)) ?? null
}

// Slots que participam de fallback (antífonas + orações presidenciais). Leituras NÃO.
export const SLOTS_FALLBACK = new Set([
  'antifona_entrada',
  'antifona_ofertorio',
  'antifona_comunhao',
  'coleta',
  'sobre_oferendas',
  'apos_comunhao',
])

/** Chave semântica de um item (usa `slot`; fallback `tipo|ordem`). */
export function slotKey(c: { slot?: string | null; tipo: string; ordem: number }): string {
  return c.slot && String(c.slot).trim() ? String(c.slot).trim() : `${c.tipo}|${c.ordem}`
}

// Ordem canônica de exibição (sequência da Missa), por `slot` (fallback por tipo).
export const ORDEM_SLOT: Record<string, number> = {
  extra_bencao_do_fogo: 1,
  antifona_entrada: 10,
  extra_exulte: 15,
  coleta: 20,
  extra_introducao_as_leituras: 90,
  sequencia: 190,
  aclamacao: 200,
  evangelho: 300,
  extra_oracao_universal: 320,
  extra_adoracao_da_cruz: 330,
  antifona_ofertorio: 400,
  sobre_oferendas: 410,
  antifona_comunhao: 500,
  apos_comunhao: 510,
}
const ORDEM_TIPO: Record<string, number> = {
  antifona_entrada: 10,
  coleta: 20,
  sequencia: 190,
  aclamacao: 200,
  evangelho: 300,
  antifona_ofertorio: 400,
  sobre_oferendas: 410,
  antifona_comunhao: 500,
  apos_comunhao: 510,
}

export function rank(c: { slot?: string | null; tipo: string; ordem: number }): number {
  const slot = c.slot && String(c.slot).trim()
  // Coleta com `ordem`>0 (ex.: Vigília Pascal, em que a coleta vem após as leituras) é
  // posicionada após as leituras/salmos/orações da `ordem` (100 + ordem·10 + 8).
  if (slot === 'coleta' && (c.ordem || 0) > 0) return 100 + c.ordem * 10 + 8
  if (slot && slot in ORDEM_SLOT) return ORDEM_SLOT[slot]
  if (c.tipo === 'leitura') return 100 + (c.ordem || 0) * 10
  if (c.tipo === 'salmo') return 100 + (c.ordem || 0) * 10 + 5
  if (c.tipo === 'canto') return 100 + (c.ordem || 0) * 10 + 6
  if (c.tipo === 'oracao') return 100 + (c.ordem || 0) * 10 + 7
  if (c.tipo === 'extra') return 600
  return ORDEM_TIPO[c.tipo] ?? 700
}

const ORDEM_VARIANTE: Record<string, number> = {
  '': 0, missal: 0, 'opção 1': 0, gradual: 1, 'opção 2': 1, 'ad libitum': 1, gradual_simplex: 1, 'opção 3': 2,
}
export function vRank(v?: string | null): number {
  return ORDEM_VARIANTE[String(v || '')] ?? 3
}
export function comparar(a: any, b: any): number {
  return (
    rank(a) - rank(b) ||
    (a.ordem || 0) - (b.ordem || 0) ||
    vRank(a.variante) - vRank(b.variante) ||
    (a.opcao || 0) - (b.opcao || 0)
  )
}

/** Nome curto para o marcador: remove o honorífico inicial e o sufixo após a 1ª vírgula. */
export function nomeCurto(nome?: string | null): string {
  let n = String(nome || '').split(',')[0].trim()
  n = n.replace(/^(São|Santo|Santa|Beato|Beata|Servo de Deus|Serva de Deus)\s+/i, '').trim()
  return n
}

/** Substitui o marcador `(Nome)`/`(N.)` dos textos de Comum pelo nome curto do santo. */
export function substituirNome(texto?: string | null, nome?: string | null): string {
  if (!texto) return texto || ''
  return String(texto).replace(/\((?:Nome|N\.)\)/g, nomeCurto(nome))
}

/** Lê um array JSON-string de forma tolerante. */
export function parseArr(s: unknown): string[] {
  try {
    const a = JSON.parse(String(s ?? '[]'))
    return Array.isArray(a) ? a.map(String) : []
  } catch {
    return []
  }
}
