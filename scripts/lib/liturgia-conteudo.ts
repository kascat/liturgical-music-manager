/**
 * Tipos, normalização e validação do conteúdo litúrgico (JSON v3 → BD).
 * Compartilhado por scripts/validar-conteudo-liturgia.ts e scripts/importar-conteudo-liturgia.ts.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const SLOTS_CONHECIDOS = new Set([
  'antifona_entrada',
  'coleta',
  'primeira_leitura',
  'segunda_leitura',
  'terceira_leitura',
  'quarta_leitura',
  'quinta_leitura',
  'sexta_leitura',
  'setima_leitura',
  'epistola',
  'salmo_1',
  'salmo_2',
  'salmo_3',
  'salmo_4',
  'salmo_5',
  'salmo_6',
  'salmo_7',
  'canto_1',
  'canto_2',
  'canto_3',
  'sequencia',
  'aclamacao',
  'evangelho',
  'oracao_1',
  'oracao_2',
  'oracao_3',
  'oracao_4',
  'oracao_5',
  'oracao_6',
  'oracao_7',
  'antifona_ofertorio',
  'sobre_oferendas',
  'antifona_comunhao',
  'apos_comunhao',
])

export const TIPOS_CONHECIDOS = new Set([
  'antifona_entrada',
  'coleta',
  'leitura',
  'salmo',
  'canto',
  'sequencia',
  'aclamacao',
  'evangelho',
  'oracao',
  'antifona_ofertorio',
  'sobre_oferendas',
  'antifona_comunhao',
  'apos_comunhao',
  'extra',
])

export type ItemLiturgia = {
  slot: string
  tipo: string
  ordem: number
  opcao: number
  variante: string
  uso: string
  forma: string
  contextoTempo: string
  ciclo: string
  ferial: string
  referencia: string | null
  titulo: string | null
  refrao: string | null
  texto: string | null
  textoLatim: string | null
  fonte: string | null
  fonteId: string | null
  observacao: string | null
}

export type MidiaItem = {
  slot: string
  tipo: string
  ordem: number
  opcao: number
  variante: string
  uso: string
  forma: string
  contextoTempo: string
  ciclo: string
  ferial: string
  video: string
  melodia: string
  partitura: string
  fonte: string
  observacao: string
}

export type ArquivoConteudo = {
  tipo: 'dia' | 'comum'
  arquivo: string
  slug: string
  nome: string
  categorias: string[]
  nomeLiturgicoCurto: string
  itens: ItemLiturgia[]
  midia: MidiaItem[]
  avisos: string[]
}

const S = (v: any): string => (v === null || v === undefined ? '' : String(v)).trim()
const N = (v: any): number => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export function normalizarItem(raw: any): { item: ItemLiturgia; midia: MidiaItem | null; avisos: string[] } {
  const avisos: string[] = []
  let variante = S(raw.variante).toLowerCase()
  let forma = S(raw.forma).toLowerCase()
  let uso = S(raw.uso).toLowerCase()
  let opcao = N(raw.opcao)
  let contextoTempo = S(raw.contextoTempo || raw.contexto?.tempo).toLowerCase()

  // Resíduos do processo antigo: variante=longa/breve → forma
  if (variante === 'longa' || variante === 'breve') {
    forma = variante
    variante = ''
  }
  // Resíduos "opção N"/"opção 2 (Tempo Pascal)"
  const mOpcao = variante.match(/op[cç][aã]o\s*(\d+)/i)
  if (mOpcao) {
    opcao = Number(mOpcao[1]) || opcao
    avisos.push(`variante "${raw.variante}" → opcao=${opcao}`)
    variante = ''
  }
  if (/ad[ _-]?libitum/i.test(variante) || /ad[ _-]?libitum/i.test(S(raw.uso))) {
    uso = 'ad_libitum'
    variante = ''
  }
  if (/pascal/i.test(variante) || /pascal/i.test(S(raw.contexto?.nota))) {
    contextoTempo = 'pascal'
    avisos.push(`variante "${raw.variante}" → contextoTempo=pascal`)
    variante = ''
  }
  if (variante && !['missal', 'gradual', 'gradual_simplex'].includes(variante)) {
    avisos.push(`variante desconhecida "${raw.variante}" → observacao`)
  }
  const varianteFinal = ['missal', 'gradual', 'gradual_simplex'].includes(variante) ? variante : ''

  const ciclo = (S(raw.ciclo) || '*').toUpperCase()
  const ferial = (S(raw.ferial) || '*').toUpperCase()
  const fonte = S(raw.fonte || raw.fontes?.[0]?.id) || null
  const obsOriginal = S(raw.observacao)
  const obsExtra = avisos.length ? `[normalização] ${avisos.join('; ')}` : ''
  const observacao = [obsOriginal, obsExtra].filter(Boolean).join('\n') || null

  const item: ItemLiturgia = {
    slot: S(raw.slot),
    tipo: S(raw.tipo),
    ordem: N(raw.ordem),
    opcao,
    variante: varianteFinal,
    uso,
    forma,
    contextoTempo,
    ciclo: ['A', 'B', 'C', '*'].includes(ciclo) ? ciclo : '*',
    ferial: ['I', 'II', '*'].includes(ferial) ? ferial : '*',
    referencia: S(raw.referencia) || null,
    titulo: S(raw.titulo) || null,
    refrao: S(raw.refrao) || null,
    texto: S(raw.texto) || null,
    textoLatim: S(raw.textoLatim) || null,
    fonte,
    fonteId: S(raw.fonteId) || null,
    observacao,
  }

  const video = S(raw.video)
  const melodia = S(raw.melodia)
  const partitura = S(raw.partitura)
  const midia =
    video || melodia || partitura
      ? {
          slot: item.slot,
          tipo: item.tipo,
          ordem: item.ordem,
          opcao: item.opcao,
          variante: item.variante,
          uso: item.uso,
          forma: item.forma,
          contextoTempo: item.contextoTempo,
          ciclo: item.ciclo,
          ferial: item.ferial,
          video,
          melodia,
          partitura,
          fonte: item.fonte || '',
          observacao: item.observacao || '',
        }
      : null

  return { item, midia, avisos }
}

export function chaveItem(diaSlug: string, i: ItemLiturgia): string {
  return [diaSlug, i.ciclo, i.ferial, i.slot, i.variante, i.ordem, i.opcao, i.forma, i.contextoTempo].join('|')
}

export function carregarArquivo(caminho: string, tipo: 'dia' | 'comum'): ArquivoConteudo {
  const d = JSON.parse(readFileSync(caminho, 'utf8'))
  const slug = S(d.slug)
  const nome = S(d.nome)
  const avisos: string[] = []
  const itens: ItemLiturgia[] = []
  const midia: MidiaItem[] = []
  for (const raw of Array.isArray(d.itens) ? d.itens : []) {
    if (!S(raw.slot)) {
      avisos.push('item sem slot')
      continue
    }
    if (!S(raw.tipo)) avisos.push(`item ${raw.slot} sem tipo`)
    const { item, midia: m, avisos: a } = normalizarItem(raw)
    itens.push(item)
    if (m) midia.push(m)
    for (const x of a) avisos.push(`${item.slot}: ${x}`)
  }
  return {
    tipo,
    arquivo: caminho,
    slug,
    nome,
    categorias: Array.isArray(d.categorias) ? d.categorias.map(S).filter(Boolean) : [],
    nomeLiturgicoCurto: S(d.nomeLiturgicoCurto),
    itens,
    midia,
    avisos,
  }
}

export function carregarDiretorio(dir: string): ArquivoConteudo[] {
  const out: ArquivoConteudo[] = []
  const diasDir = join(dir, 'dias')
  const comunsDir = join(dir, 'comuns')
  if (existsSync(diasDir)) {
    for (const f of readdirSync(diasDir).filter((x) => x.endsWith('.json')).sort()) {
      out.push(carregarArquivo(join(diasDir, f), 'dia'))
    }
  }
  if (existsSync(comunsDir)) {
    for (const f of readdirSync(comunsDir).filter((x) => x.endsWith('.json')).sort()) {
      out.push(carregarArquivo(join(comunsDir, f), 'comum'))
    }
  }
  return out
}

export function validarArquivo(a: ArquivoConteudo): { erros: string[]; avisos: string[] } {
  const erros: string[] = []
  const avisos: string[] = [...a.avisos]
  if (!a.slug) erros.push('slug ausente')
  if (!a.nome) avisos.push('nome ausente')
  if (!a.itens.length) erros.push('sem itens')

  const chaves = new Set<string>()
  for (const i of a.itens) {
    const k = chaveItem(a.slug, i)
    if (chaves.has(k)) erros.push(`chave duplicada: ${k}`)
    chaves.add(k)
    if (!SLOTS_CONHECIDOS.has(i.slot) && !/^(extra_|salmo_\d+|canto_\d+|oracao_\d+)/.test(i.slot)) {
      avisos.push(`slot desconhecido: ${i.slot}`)
    }
    if (!TIPOS_CONHECIDOS.has(i.tipo)) avisos.push(`tipo desconhecido: ${i.tipo}`)
    if (!i.slot || !i.tipo) erros.push(`item inválido: ${k}`)
    if (!i.texto && !['extra'].includes(i.tipo)) avisos.push(`sem texto: ${i.slot} (${i.ciclo}/${i.ferial})`)
    if (i.slot === 'antifona_entrada' && i.variante === '') {
      // no caso de comum/gradual, a variante pode ser vazia em dados antigos
    }
  }

  if (a.slug === 'quar-s6-sab') {
    const slots = new Set(a.itens.map((i) => i.slot))
    for (const s of ['primeira_leitura', 'segunda_leitura', 'terceira_leitura', 'quarta_leitura', 'quinta_leitura', 'sexta_leitura', 'setima_leitura', 'epistola', 'evangelho']) {
      if (!slots.has(s)) avisos.push(`Vigília Pascal sem ${s}`)
    }
    if (![...slots].some((s) => s.startsWith('salmo_') || s.startsWith('canto_'))) {
      avisos.push('Vigília Pascal sem salmo/cântico')
    }
  }

  return { erros, avisos }
}
