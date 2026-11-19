/**
 * Gera os dados canônicos dos dias litúrgicos a partir das fontes de `docs/liturgia/`:
 *
 *   1. `docs/liturgia/dias-fixos.csv`   (234 celebrações de data fixa)
 *   2. `docs/liturgia/dias-moveis.csv`  (celebrações móveis — conteúdo)
 *   3. Regras estruturais da Parte 3 de `calendario-liturgico-geral.md`
 *      (semanas, férias, oitavas, faixas do Natal, pós-Cinzas)
 *
 * Saídas:
 *   - `docs/liturgia/dias-liturgicos.csv`        (dataset canônico)
 *   - `prisma/referencia-dias-liturgicos.ts`     (módulo consumido por seed/sync)
 *
 * O módulo TS é gerado **a partir do CSV** (round-trip), garantindo que o CSV seja a
 * fonte única. Rode (host, sem banco):
 *   npx tsx scripts/gerar-dados-dias-liturgicos.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(process.cwd())
const CSV_FIXOS = resolve(ROOT, 'docs/liturgia/dias-fixos.csv')
const CSV_MOVEIS = resolve(ROOT, 'docs/liturgia/dias-moveis.csv')
const CSV_OUT = resolve(ROOT, 'docs/liturgia/dias-liturgicos.csv')
const TS_OUT = resolve(ROOT, 'prisma/referencia-dias-liturgicos.ts')

type Tipo = 'fixo' | 'movel' | 'estrutural'

interface Entrada {
  slug: string
  tipo: Tipo
  nome: string
  grau: string
  sigla: string
  cor: string
  tempo: string
  dataFixa: string
  semanaTempo: string
  semanaNumero: string
  diaSemana: string
  ordemDestaque: number
  regra: string
  observacoes: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function parseCsv(text: string): Record<string, string>[] {
  const linhas = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim() !== '')
  const cabecalho = parseLinha(linhas[0])
  return linhas.slice(1).map((l) => {
    const cols = parseLinha(l)
    const obj: Record<string, string> = {}
    cabecalho.forEach((c, i) => { obj[c] = cols[i] ?? '' })
    return obj
  })
}

// Parser CSV com suporte a aspas duplas, vírgulas e quebras de linha internas.
function parseLinha(linha: string): string[] {
  const out: string[] = []
  let atual = ''
  let aspas = false
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i]
    if (aspas) {
      if (ch === '"') {
        if (linha[i + 1] === '"') { atual += '"'; i++ }
        else aspas = false
      } else atual += ch
    } else if (ch === '"') aspas = true
    else if (ch === ',') { out.push(atual); atual = '' }
    else atual += ch
  }
  out.push(atual)
  return out
}

function csvCampo(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

function slugify(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Ordem de exibição (`ordemDestaque`) por grau. Pela tabela oficial (Normas n.59-61) a
// memória facultativa está ACIMA das férias comuns; no sistema ela fica ABAIXO (8) por
// decisão de exibição: numa féria com memória facultativa, a féria é o título/1º item.
// Ver `docs/calendario-liturgico-brasil.md` §6.2.
const GRAU_PRIORIDADE: Record<string, number> = {
  Solenidade: 70,
  Festa: 45,
  'Memória': 40,
  'Memória facultativa': 8,
}

// "Festas do Senhor" do Calendário geral (tabela oficial n.5): ficam ACIMA dos Domingos
// do Tempo Comum/Natal (n.6, 60) e abaixo das Solenidades (70). As demais Festas
// (BVM/Santos/apóstolos, n.7/8) permanecem em 45. Ver docs §6.
const FESTAS_DO_SENHOR = new Set([
  'apresentacao-do-senhor',
  'transfiguracao-do-senhor',
  'exaltacao-da-santa-cruz',
  'dedicacao-da-basilica-de-latrao',
])

const DIA_NOME = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']
const DIA_SLUG = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab']
const ORDINAL = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª', '7ª', '8ª', '9ª', '10ª', '11ª', '12ª', '13ª', '14ª', '15ª', '16ª', '17ª', '18ª', '19ª', '20ª', '21ª', '22ª', '23ª', '24ª', '25ª', '26ª', '27ª', '28ª', '29ª', '30ª', '31ª', '32ª', '33ª', '34ª']
const TEMPO_TOKEN: Record<string, string> = { advento: 'adv', natal: 'nat', quaresma: 'quar', pascal: 'pas', tempo_comum: 'tc' }

const COR_POR_TEMPO: Record<string, string> = {
  advento: 'roxo', natal: 'branco', quaresma: 'roxo', pascal: 'branco', tempo_comum: 'verde',
}

// Nomes pt-BR normalizados (correções do §10 do plano).
const NOME_RENOMEAR: Record<string, string> = {
  'Baptismo do Senhor': 'Batismo do Senhor',
}

// Slugs com valor estável fixado (evita ambiguidade/colisão e casa com o motor).
const SLUG_OVERRIDE: Record<string, string> = {
  'Santa Maria, Mãe de Deus': 'santa-maria-mae-de-deus',
  'São José, esposo da Virgem Santa Maria': 'sao-jose',
  'Santos Pedro e Paulo, apóstolos': 'santos-pedro-e-sao-paulo',
  'Assunção de Nossa Senhora': 'assuncao',
  'Todos os Santos': 'todos-os-santos',
  'Comemoração de Todos os Fiéis Defuntos': 'finados',
  'Anunciação do Senhor': 'anunciacao-do-senhor',
  'Imaculada Conceição de Nossa Senhora': 'imaculada-conceicao',
}

function base(nome: string): string {
  return NOME_RENOMEAR[nome] || nome
}

// ─────────────────────────────────────────────────────────────────────────────
// 1) Fixos (docs/liturgia/dias-fixos.csv)
// ─────────────────────────────────────────────────────────────────────────────

const fixos: Entrada[] = []
const slugsUsados = new Map<string, number>()

function slugFixo(nome: string, dataFixa: string): string {
  const bruto = SLUG_OVERRIDE[nome] || slugify(nome)
  if (!slugsUsados.has(bruto)) return bruto
  // Colisão: desambigua com a data fixa.
  return `${bruto}-${dataFixa}`
}

function regraFixa(dataFixa: string): string {
  const transferiveis: Record<string, string> = {
    '03-19': 'data-fixa; transferida em domingo forte',
    '03-25': 'data-fixa; transferida na Semana Santa/Oitava',
    '06-29': 'data-fixa; transferida para domingo (anterior se 2ª-feira)',
    '08-15': 'data-fixa; transferida para o domingo seguinte',
    '11-01': 'data-fixa; transferida para o domingo seguinte (permanece em sábado)',
  }
  return transferiveis[dataFixa] || 'data-fixa'
}

const tempoFixo = (nome: string): string => {
  // Todo santo/festa é resolvido pela data; o contexto (tempo) é derivado pelo motor.
  return ''
}

for (const row of parseCsv(readFileSync(CSV_FIXOS, 'utf8'))) {
  const nome = base(row.nome)
  const dataFixa = row.data // MM-DD
  // 01/01 é resolvido pelo motor como móvel (`santa-maria-mae-de-deus`).
  if (dataFixa === '01-01' && nome.includes('Mãe de Deus')) continue
  const slug = slugFixo(nome, dataFixa)
  slugsUsados.set(slug, (slugsUsados.get(slug) || 0) + 1)
  const grau = row.grau || ''
  const ordemDestaque = FESTAS_DO_SENHOR.has(slug) ? 65 : (GRAU_PRIORIDADE[grau] ?? 0)
  fixos.push({
    slug,
    tipo: 'fixo',
    nome,
    grau,
    sigla: row.sigla || '',
    cor: (row.cor || '').toLowerCase(),
    tempo: tempoFixo(nome),
    dataFixa,
    semanaTempo: '',
    semanaNumero: '',
    diaSemana: '',
    ordemDestaque,
    regra: regraFixa(dataFixa),
    observacoes: row.observacoes || '',
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// 1b) Formulários próprios de Vigília / Noite (duplicatas)
// ─────────────────────────────────────────────────────────────────────────────
// Algumas solenidades têm formulário próprio para a Missa da Vigília/Noite,
// distinto da Missa do Dia (leituras, orações e antífonas diferentes). Só os
// formulários da Vigília/Noite ganham sufixo entre parênteses no nome, para
// vincular cantos/antífonas corretamente. A **Missa do Dia mantém o nome
// original** (sem "(Missa do Dia)"). Regra litúrgica em
// `docs/calendario-liturgico-brasil.md` §9.

function fixoExtra(p: {
  slug: string; nome: string; grau: string; sigla: string; cor: string;
  dataFixa: string; ordem: number; regra: string; observacoes?: string
}) {
  fixos.push({
    slug: p.slug,
    tipo: 'fixo',
    nome: p.nome,
    grau: p.grau,
    sigla: p.sigla,
    cor: p.cor,
    tempo: '',
    dataFixa: p.dataFixa,
    semanaTempo: '',
    semanaNumero: '',
    diaSemana: '',
    ordemDestaque: p.ordem,
    regra: p.regra,
    observacoes: p.observacoes || '',
  })
  slugsUsados.set(p.slug, (slugsUsados.get(p.slug) || 0) + 1)
}

// Vigílias de solenidades de data fixa: ficam na MESMA data da celebração (aparecem
// juntas no calendário). Usam `dataFixa` = data da solenidade e `ordemDestaque` 60
// (abaixo da Missa do Dia, que é 70) — assim a "Missa do Dia" é o título e a Vigília
// aparece como formulário alternativo. A transferência para o domingo acompanha a
// solenidade base (o motor move, junto, os dias `slug` + `-vigilia` — ver
// `calcularTransferenciasSolenidades` em `liturgical-calendar.ts`).
fixoExtra({ slug: 'natividade-de-sao-joao-batista-vigilia', nome: 'Natividade de São João Batista (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'branco', dataFixa: '06-24', ordem: 60, regra: 'vigilia-solenidade' })
fixoExtra({ slug: 'santos-pedro-e-sao-paulo-vigilia', nome: 'Santos Pedro e Paulo, apóstolos (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'vermelho', dataFixa: '06-29', ordem: 60, regra: 'vigilia-solenidade' })
fixoExtra({ slug: 'assuncao-vigilia', nome: 'Assunção de Nossa Senhora (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'branco', dataFixa: '08-15', ordem: 60, regra: 'vigilia-solenidade' })
fixoExtra({ slug: 'todos-os-santos-vigilia', nome: 'Todos os Santos (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'branco', dataFixa: '11-01', ordem: 60, regra: 'vigilia-solenidade' })
// Natal tem 4 formulários (Missal): Vigília (tarde/noite de 24/12), Noite (24→25),
// Aurora (amanhecer de 25/12) e Dia (25/12). O dia 24 também tem a Féria do Advento
// (`adv-d24`, "Missa do dia" — Evangelho Lc 1,67-79), que é a liturgia diurna do dia 24.
// Ver `docs/calendario-liturgico-brasil.md` §9 e `docs/liturgia/verificacao-cnbb-pocketterco.md`.
//
// ATENÇÃO: o Pocket Terço (CNBB) exibe em 24/12 apenas "Dia" (féria) e "Noite"; NÃO
// exibe a Vigília nem a Aurora. São formulários próprios do Missal (Evangelhos Mt 1 e
// Lc 2,15-20) — ao coletar conteúdo, confirmar em outra fonte (ver §12 do plano).
// Vigília (5 = formulário secundário, abaixo da Noite): o Pocket Terço/CNBB exibe a
// Missa da Noite como a celebração do dia 24 — ver §12 do plano de conteúdo.
fixoExtra({ slug: 'natal-vigilia', nome: 'Natal do Senhor (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'branco', dataFixa: '12-24', ordem: 5, regra: 'missa-vigilia-natal' })
fixoExtra({ slug: 'natal-noite', nome: 'Natal do Senhor (Missa da Noite)', grau: 'Solenidade', sigla: 'S', cor: 'branco', dataFixa: '12-24', ordem: 60, regra: 'missa-noturna-natal' })
fixoExtra({ slug: 'natal-aurora', nome: 'Natal do Senhor (Missa da Aurora)', grau: 'Solenidade', sigla: 'S', cor: 'branco', dataFixa: '12-25', ordem: 60, regra: 'missa-aurora-natal' })

// ─────────────────────────────────────────────────────────────────────────────
// 2) Móveis (slug = código de resolução do motor)
// ─────────────────────────────────────────────────────────────────────────────

const moveis: Entrada[] = []
function movel(p: {
  slug: string; nome: string; grau?: string; sigla?: string; cor: string; tempo: string;
  ordem: number; regra: string; observacoes?: string
}) {
  moveis.push({
    slug: p.slug,
    tipo: 'movel',
    nome: p.nome,
    grau: p.grau || '',
    sigla: p.sigla || '',
    cor: p.cor,
    tempo: p.tempo,
    dataFixa: '',
    semanaTempo: '',
    semanaNumero: '',
    diaSemana: '',
    ordemDestaque: p.ordem,
    regra: p.regra,
    observacoes: p.observacoes || '',
  })
  slugsUsados.set(p.slug, (slugsUsados.get(p.slug) || 0) + 1)
}

// Festa do Senhor (n.5): 65 (acima dos Domingos TC/Natal, 60).
movel({ slug: 'sagrada-familia', nome: 'Sagrada Família de Jesus, Maria e José', grau: 'Festa', sigla: 'F', cor: 'branco', tempo: 'natal', ordem: 65, regra: 'domingo-oitava-natal' })
movel({ slug: 'epifania', nome: 'Epifania do Senhor', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'natal', ordem: 90, regra: 'domingo-02-08-jan' })
// Vigílias das solenidades MÓVEIS: ficam na véspera (sábado), como vigílias reais.
// `ordemDestaque` 5 (abaixo da féria, que é 10) para NÃO virarem título do dia
// anterior — a Missa do Dia é que é a celebração. Ver §9.3 das regras.
movel({ slug: 'epifania-vigilia', nome: 'Epifania do Senhor (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'natal', ordem: 5, regra: 'vigilia-solenidade' })
movel({ slug: 'batismo-do-senhor', nome: 'Batismo do Senhor', grau: 'Festa', sigla: 'F', cor: 'branco', tempo: 'natal', ordem: 65, regra: 'domingo-apos-epifania' })
movel({ slug: 'quarta-feira-de-cinzas', nome: 'Quarta-feira de Cinzas', cor: 'roxo', tempo: 'quaresma', ordem: 80, regra: 'pascoa-46' })
movel({ slug: 'domingo-de-ramos', nome: 'Domingo de Ramos e da Paixão do Senhor', cor: 'vermelho', tempo: 'quaresma', ordem: 80, regra: 'pascoa-7' })
// Páscoa: a Vigília Pascal é a ÚNICA missa do Sábado Santo (registro estrutural
// `quar-s6-sab`, "Sábado Santo — Vigília Pascal"). Por isso NÃO há duplicata
// "(Missa da Vigília)" nem sufixo na Missa do Dia do Domingo de Páscoa.
movel({ slug: 'pascoa', nome: 'Domingo de Páscoa da Ressurreição do Senhor', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'pascal', ordem: 100, regra: 'pascoa' })
movel({ slug: 'ascensao', nome: 'Ascensão do Senhor', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'pascal', ordem: 90, regra: 'pascoa+42' })
movel({ slug: 'pentecostes', nome: 'Domingo de Pentecostes', grau: 'Solenidade', sigla: 'S', cor: 'vermelho', tempo: 'pascal', ordem: 90, regra: 'pascoa+49' })
movel({ slug: 'pentecostes-vigilia', nome: 'Domingo de Pentecostes (Missa da Vigília)', grau: 'Solenidade', sigla: 'S', cor: 'vermelho', tempo: 'pascal', ordem: 5, regra: 'vigilia-solenidade' })
movel({ slug: 'santissima-trindade', nome: 'Santíssima Trindade', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'tempo_comum', ordem: 70, regra: 'domingo-apos-pentecostes' })
movel({ slug: 'corpus-christi', nome: 'Santíssimo Corpo e Sangue de Cristo', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'tempo_comum', ordem: 70, regra: 'quinta-apos-trindade' })
movel({ slug: 'sagrado-coracao', nome: 'Sagrado Coração de Jesus', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'tempo_comum', ordem: 70, regra: 'sexta-apos-2dom-pentecostes' })
movel({ slug: 'imaculado-coracao', nome: 'Imaculado Coração da Virgem Santa Maria', grau: 'Memória', sigla: 'M', cor: 'branco', tempo: 'tempo_comum', ordem: 40, regra: 'sabado-apos-sagrado-coracao' })
movel({ slug: 'cristo-rei', nome: 'Nosso Senhor Jesus Cristo, Rei do Universo', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'tempo_comum', ordem: 70, regra: 'ultimo-domingo-tc' })
movel({ slug: 'mae-da-igreja', nome: 'Bem-aventurada Virgem Maria, Mãe da Igreja', grau: 'Memória', sigla: 'M', cor: 'branco', tempo: 'tempo_comum', ordem: 40, regra: 'segunda-apos-pentecostes' })
movel({ slug: 'santa-maria-mae-de-deus', nome: 'Santa Maria, Mãe de Deus', grau: 'Solenidade', sigla: 'S', cor: 'branco', tempo: 'natal', ordem: 70, regra: '01-01' })

// ─────────────────────────────────────────────────────────────────────────────
// 3) Estruturais (Parte 3)
// ─────────────────────────────────────────────────────────────────────────────

const estruturais: Entrada[] = []

function estrutural(p: {
  slug: string; nome: string; tempo: string; semanaTempo?: string; semanaNumero?: number;
  diaSemana?: number; dataFixa?: string; grau?: string; cor?: string; ordem: number; regra: string
}) {
  estruturais.push({
    slug: p.slug,
    tipo: 'estrutural',
    nome: p.nome,
    grau: p.grau || '',
    sigla: '',
    cor: p.cor || '',
    tempo: p.tempo,
    dataFixa: p.dataFixa || '',
    semanaTempo: p.semanaTempo || '',
    semanaNumero: p.semanaNumero != null ? String(p.semanaNumero) : '',
    diaSemana: p.diaSemana != null ? String(p.diaSemana) : '',
    ordemDestaque: p.ordem,
    regra: p.regra,
    observacoes: '',
  })
  slugsUsados.set(p.slug, (slugsUsados.get(p.slug) || 0) + 1)
}

// Advento (4 semanas)
for (let s = 1; s <= 4; s++) {
  for (let dow = 0; dow <= 6; dow++) {
    const ordem = dow === 0 ? 85 : 10
    estrutural({ slug: `adv-s${s}-${DIA_SLUG[dow]}`, nome: `${DIA_NOME[dow]} da ${ORDINAL[s - 1]} Semana do Advento`, tempo: 'advento', semanaTempo: 'advento', semanaNumero: s, diaSemana: dow, ordem, regra: `semana-advento-${s}` })
  }
}

// Advento — reta final (17–23/12): a partir de 17/12 o Missal organiza as missas por
// DATA FIXA (dia do mês), não por semana/dia da semana. São férias privilegiadas e é
// onde ficam as Antífonas do Ó. Ver `docs/calendario-liturgico-brasil.md` §8 e
// `docs/plans/conteudo-liturgico-por-dia.md` §10.
for (let dia = 17; dia <= 23; dia++) {
  estrutural({
    slug: `adv-d${dia}`,
    nome: `Féria do Advento (${dia} de dezembro)`,
    tempo: 'advento',
    dataFixa: `12-${dia}`,
    ordem: 20,
    regra: 'feria-advento-data',
  })
}
// Dia 24 tem dois formulários: a féria do dia e a Missa da Noite do Natal (ver
// `natal-noite`, cadastrada em 1b).
estrutural({
  slug: 'adv-d24',
  nome: 'Féria do Advento (24 de dezembro)',
  tempo: 'advento',
  dataFixa: '12-24',
  ordem: 20,
  regra: 'feria-advento-data',
})

// Natal — Oitava (26–31/12) e faixas antes/depois da Epifania
for (let d = 2; d <= 7; d++) {
  const dia = 24 + d // 26..31
  estrutural({ slug: `nat-oitava-d${d}`, nome: `${d}º Dia na Oitava do Natal`, tempo: 'natal', dataFixa: `12-${String(dia).padStart(2, '0')}`, ordem: 20, regra: 'oitava-natal' })
}
for (let dow = 1; dow <= 6; dow++) {
  estrutural({ slug: `nat-antes-epif-${DIA_SLUG[dow]}`, nome: `${DIA_NOME[dow]} do Tempo do Natal antes da Epifania`, tempo: 'natal', semanaTempo: 'natal', semanaNumero: 1, diaSemana: dow, ordem: 10, regra: 'natal-antes-epifania' })
  estrutural({ slug: `nat-depois-epif-${DIA_SLUG[dow]}`, nome: `${DIA_NOME[dow]} do Tempo do Natal depois da Epifania`, tempo: 'natal', semanaTempo: 'natal', semanaNumero: 2, diaSemana: dow, ordem: 10, regra: 'natal-depois-epifania' })
}

// Quaresma — pós-Cinzas, semanas 1–5 e Semana Santa (semana 6)
for (let dow = 4; dow <= 6; dow++) {
  const nome = `${DIA_NOME[dow]} após as Cinzas`
  estrutural({ slug: `quar-pos-cinzas-${DIA_SLUG[dow]}`, nome, tempo: 'quaresma', diaSemana: dow, ordem: 20, regra: 'pos-cinzas' })
}
for (let s = 1; s <= 5; s++) {
  for (let dow = 0; dow <= 6; dow++) {
    const ordem = dow === 0 ? 85 : 10
    estrutural({ slug: `quar-s${s}-${DIA_SLUG[dow]}`, nome: `${DIA_NOME[dow]} da ${ORDINAL[s - 1]} Semana da Quaresma`, tempo: 'quaresma', semanaTempo: 'quaresma', semanaNumero: s, diaSemana: dow, ordem, regra: `semana-quaresma-${s}` })
  }
}
const SEMANA_SANTA: Array<{ dow: number; nome: string; cor: string }> = [
  { dow: 1, nome: 'Segunda-feira Santa', cor: 'roxo' },
  { dow: 2, nome: 'Terça-feira Santa', cor: 'roxo' },
  { dow: 3, nome: 'Quarta-feira Santa', cor: 'roxo' },
  { dow: 4, nome: 'Quinta-feira Santa — Missa da Ceia do Senhor', cor: 'branco' },
  { dow: 5, nome: 'Sexta-feira Santa — Paixão do Senhor', cor: 'vermelho' },
  { dow: 6, nome: 'Sábado Santo — Vigília Pascal', cor: 'branco' },
]
for (const d of SEMANA_SANTA) {
  estrutural({ slug: `quar-s6-${DIA_SLUG[d.dow]}`, nome: d.nome, tempo: 'quaresma', semanaTempo: 'quaresma', semanaNumero: 6, diaSemana: d.dow, cor: d.cor, ordem: 80, regra: `semana-santa-${DIA_SLUG[d.dow]}` })
}

// Páscoa — Oitava (semana 1) e semanas 1–8 (sem domingos resolvidos por móvel)
for (let s = 1; s <= 8; s++) {
  for (let dow = 0; dow <= 6; dow++) {
    if (dow === 0 && (s === 1 || s === 7 || s === 8)) continue
    const oitava = s === 1
    const ordem = dow === 0 ? 85 : oitava ? 80 : 10
    estrutural({
      slug: `pas-s${s}-${DIA_SLUG[dow]}`,
      nome: `${DIA_NOME[dow]} da ${ORDINAL[s - 1]} Semana da Páscoa`,
      tempo: 'pascal', semanaTempo: 'pascal', semanaNumero: s, diaSemana: dow,
      grau: oitava ? 'Solenidade' : '',
      ordem, regra: oitava ? 'oitava-pascoa' : `semana-pascoa-${s}`,
    })
  }
}

// Tempo Comum (34 semanas)
for (let s = 1; s <= 34; s++) {
  for (let dow = 0; dow <= 6; dow++) {
    const ordem = dow === 0 ? 60 : 10
    estrutural({ slug: `tc-s${s}-${DIA_SLUG[dow]}`, nome: `${DIA_NOME[dow]} da ${ORDINAL[s - 1]} Semana do Tempo Comum`, tempo: 'tempo_comum', semanaTempo: 'tempo_comum', semanaNumero: s, diaSemana: dow, ordem, regra: `semana-tempo-comum-${s}` })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Colisões
// ─────────────────────────────────────────────────────────────────────────────

const colisoes = [...slugsUsados.entries()].filter(([, n]) => n > 1).map(([s]) => s)
if (colisoes.length) {
  console.error('❌ Colisões de slug:', colisoes.join(', '))
  process.exit(1)
}

// ─────────────────────────────────────────────────────────────────────────────
// Escrita do CSV canônico
// ─────────────────────────────────────────────────────────────────────────────

const COLUNAS = ['slug', 'tipo', 'nome', 'grau', 'sigla', 'cor', 'tempo', 'data_fixa', 'semana_tempo', 'semana_numero', 'dia_semana', 'ordem_destaque', 'regra', 'observacoes'] as const

function paraLinha(e: Entrada): string[] {
  return [
    e.slug, e.tipo, e.nome, e.grau, e.sigla, e.cor, e.tempo, e.dataFixa,
    e.semanaTempo, e.semanaNumero, e.diaSemana, String(e.ordemDestaque), e.regra, e.observacoes,
  ]
}

const todas = [...fixos, ...moveis, ...estruturais]
const csv = [COLUNAS.join(','), ...todas.map((e) => paraLinha(e).map(csvCampo).join(','))].join('\n') + '\n'
writeFileSync(CSV_OUT, csv, 'utf8')
console.log(`✅ CSV canônico: ${todas.length} dias (${fixos.length} fixos, ${moveis.length} móveis, ${estruturais.length} estruturais) → ${CSV_OUT}`)

// ─────────────────────────────────────────────────────────────────────────────
// Geração do módulo TS a partir do CSV (round-trip)
// ─────────────────────────────────────────────────────────────────────────────

const linhas = parseCsv(readFileSync(CSV_OUT, 'utf8'))
const registros = linhas.map((r) => ({
  slug: r.slug,
  tipo: r.tipo as Tipo,
  nome: r.nome,
  grau: r.grau || null,
  cor: r.cor || null,
  tempo: r.tempo || null,
  dataFixa: r.data_fixa || null,
  semanaTempo: r.semana_tempo || null,
  semanaNumero: r.semana_numero ? Number(r.semana_numero) : null,
  diaSemana: r.dia_semana !== '' ? Number(r.dia_semana) : null,
  ordemDestaque: Number(r.ordem_destaque || 0),
  regra: r.regra || null,
}))

function tsStr(v: string | null): string {
  return v == null ? 'null' : `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
}

function tsNum(v: number | null): string {
  return v == null ? 'null' : String(v)
}

function tsEntry(d: (typeof registros)[number]): string {
  return `  { slug: ${tsStr(d.slug)}, tipo: ${tsStr(d.tipo)}, nome: ${tsStr(d.nome)}, grau: ${tsStr(d.grau)}, cor: ${tsStr(d.cor)}, tempo: ${tsStr(d.tempo)}, dataFixa: ${tsStr(d.dataFixa)}, semanaTempo: ${tsStr(d.semanaTempo)}, semanaNumero: ${tsNum(d.semanaNumero)}, diaSemana: ${tsNum(d.diaSemana)}, ordemDestaque: ${d.ordemDestaque}, regra: ${tsStr(d.regra)} },`
}

const ts = `/**
 * ⚠️ ARQUIVO GERADO — NÃO EDITE À MÃO.
 *
 * Fonte: \`docs/liturgia/dias-liturgicos.csv\` (dataset canônico dos dias litúrgicos).
 * Gere novamente com:
 *   npx tsx scripts/gerar-dados-dias-liturgicos.ts
 *
 * Consumido por \`prisma/upsert-dias-referencia.ts\` (seed e \`npm run db:sync\`).
 * O campo \`slug\` é a chave estável dos dias (usada também pelo motor para as datas
 * móveis) — nunca renomeie um slug sem migrar os vínculos.
 */

export type TipoDia = 'fixo' | 'movel' | 'estrutural'
export type Grau = 'Solenidade' | 'Festa' | 'Memória' | 'Memória facultativa'

export interface DiaRef {
  slug: string
  tipo: TipoDia
  nome: string
  grau: string | null
  cor: string | null
  tempo: string | null
  dataFixa: string | null
  semanaTempo: string | null
  semanaNumero: number | null
  diaSemana: number | null
  ordemDestaque: number
  regra: string | null
}

export const GRAU_PRIORIDADE: Record<Grau, number> = {
  Solenidade: 70,
  Festa: 45,
  'Memória': 40,
  // Abaixo das férias (10) por decisão de exibição — ver docs §6.2.
  'Memória facultativa': 8,
}

export function prioridadeDoRef(ref: { grau?: Grau | string | null; ordemDestaque?: number | null }): number {
  if (ref.ordemDestaque != null) return ref.ordemDestaque
  return ref.grau ? (GRAU_PRIORIDADE[ref.grau as Grau] ?? 0) : 0
}

export const DIAS: DiaRef[] = [
${registros.map(tsEntry).join('\n')}
]

export const DIAS_FIXOS = DIAS.filter((d) => d.tipo === 'fixo')
export const DIAS_MOVEIS = DIAS.filter((d) => d.tipo === 'movel')
export const DIAS_ESTRUTURAIS = DIAS.filter((d) => d.tipo === 'estrutural')
`

writeFileSync(TS_OUT, ts, 'utf8')
console.log(`✅ Módulo de referência: ${registros.length} dias → ${TS_OUT}`)
