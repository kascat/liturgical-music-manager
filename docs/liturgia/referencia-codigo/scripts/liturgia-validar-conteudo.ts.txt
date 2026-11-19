// FASE 2 — Validador determinístico do canônico de conteúdo litúrgico (sem IA).
//
// Lê todos os `docs/liturgia/conteudo/dias/<slug>.json` (ou o diretório indicado por
// LITURGIA_CANON_DIR) e checa invariantes que a extração por IA deve garantir. Serve de
// PORTEIRO: rode depois de cada onda de preenchimento (gap-fill) e antes do import ao BD.
//
// Uso (não usa Prisma/DB; roda fora do container):
//   npx tsx scripts/liturgia-validar-conteudo.ts
//   LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias npx tsx scripts/liturgia-validar-conteudo.ts
//
// Saída: docs/liturgia/conteudo/VALIDACAO[-<base>].md + .csv. Exit code 1 se houver ERRO.
//
// Regras: INSTRUCOES.md §3/§3.1/§4/§7; plano conteudo-liturgico-faltantes.md §5 (Fase 2).

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const CANON_DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const COMUNS_DIR = resolve(ROOT, 'docs/liturgia/conteudo/comuns')
const CANON_BASE = CANON_DIR.split('/').filter(Boolean).pop() || 'dias'
const SUFIXO = CANON_BASE === 'dias' ? '' : `-${CANON_BASE}`
const OUT_MD = resolve(ROOT, `docs/liturgia/conteudo/VALIDACAO${SUFIXO}.md`)
const OUT_CSV = resolve(ROOT, `docs/liturgia/conteudo/VALIDACAO${SUFIXO}.csv`)

// Abreviações de livros bíblicos (padrão CNBB/pt-BR).
const LIVROS = new Set([
  'Gn', 'Ex', 'Lv', 'Nm', 'Dt', 'Js', 'Jz', 'Rc', 'Rt', 'Rut', '1Sm', '2Sm', '1Rs', '2Rs', '1Cr', '2Cr',
  'Esd', 'Ne', 'Tb', 'Jt', 'Est', '1Mc', '2Mc', 'Jó', 'Sl', 'Pr', 'Ecl', 'Ct', 'Sb', 'Eclo',
  'Is', 'Jr', 'Lm', 'Br', 'Ba', 'Ez', 'Dn', 'Os', 'Jl', 'Am', 'Ab', 'Mq', 'Na', 'Hab', 'Sf', 'Ag',
  'Zac', 'Zc', 'Ml', 'Mt', 'Mc', 'Lc', 'Jo', 'Jn', 'At', 'Rm', '1Cor', '2Cor', 'Gl', 'Ef', 'Fl', 'Cl',
  '1Ts', '2Ts', '1Tm', '2Tm', 'Tt', 'Fm', 'Hb', 'Tg', '1Pd', '2Pd', '1Jo', '2Jo', '3Jo', 'Jd', 'Ap',
])

const CHAVES_OBRIGATORIAS = ['slot', 'tipo', 'ordem', 'variante', 'ciclo', 'ferial', 'fonte', 'evidencias']
const TIPOS_BIBLICOS = new Set(['leitura', 'salmo', 'canto', 'evangelho', 'aclamacao', 'sequencia', 'epistola'])

// Diálogos/rótulos de UI: casam em LINHA PRÓPRIA (âncora ^$), para não confundir com
// Escritura legítima (ex.: "a palavra do Senhor", "dando graças a Deus").
const RESIDUO_UI = [
  /(^|\n)\s*[—–-]?\s*Palavra do Senhor\.?\s*($|\n)/,
  /(^|\n)\s*[—–-]?\s*Palavra da Salva[çc][ãa]o\.?\s*($|\n)/,
  /(^|\n)\s*[—–-]?\s*Gra[çc]as a Deus\.?\s*($|\n)/,
  /(^|\n)\s*[—–-]?\s*Gl[óo]ria a v[óo]s, Senhor\.?\s*($|\n)/,
  /(^|\n)\s*[—–-]?\s*O Senhor esteja convosco\b/,
  /(^|\n)\s*[—–-]?\s*Ele est[áa] no meio de n[óo]s\b/,
  /Abstin[êe]ncia de carne/i, /Apoiadores/i, /Sugest[õo]es de melodia/i,
  /^\s*(Gradual|Missal)\s*$/i,
]
const CREIO = /(Creio em Deus|Creio no Esp[íi]rito|Profiss[ãa]o de [Ff][ée]|S[íi]mbolo dos Ap[óo]stolos|\bCredo\b)/i

interface Achado {
  slug: string
  nivel: 'ERRO' | 'AVISO'
  slot: string
  regra: string
  detalhe: string
}

function temCaraDeReferencia(ref: string): boolean {
  // Remove prefixos comuns e procura uma abreviação de livro.
  const limpo = ref.replace(/Cf\.|MR:|LH:|MR\b|LH\b|PS\.|Ps\./gi, ' ').trim()
  return [...LIVROS].some((b) => new RegExp(`(^|[^\\wÀ-ÿ])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\d`, 'i').test(limpo))
}

function validarArquivo(p: string): Achado[] {
  const achados: Achado[] = []
  const slugArq = p.split('/').pop() as string
  const add = (nivel: 'ERRO' | 'AVISO', slot: string, regra: string, detalhe: string) =>
    achados.push({ slug: slugArq.replace(/\.json$/, ''), nivel, slot, regra, detalhe })

  let j: any
  try {
    j = JSON.parse(readFileSync(p, 'utf8'))
  } catch (e: any) {
    add('ERRO', '', 'json-invalido', String(e.message))
    return achados
  }

  const slugEsperado = slugArq.replace(/\.json$/, '')
  if (j.slug !== slugEsperado) add('ERRO', '', 'slug-divergente', `slug="${j.slug}" ≠ arquivo "${slugEsperado}"`)
  if (!j.nome || typeof j.nome !== 'string') add('ERRO', '', 'nome-ausente', 'campo `nome` ausente/vazio')
  if (!Array.isArray(j.itens)) { add('ERRO', '', 'itens-ausente', 'campo `itens` não é array'); return achados }
  if (j.itens.length === 0) add('AVISO', '', 'itens-vazio', 'arquivo sem itens')

  const vistos = new Map<string, number>()
  for (const it of j.itens) {
    const slot = it?.slot || '(sem slot)'
    for (const k of CHAVES_OBRIGATORIAS) {
      if (!(k in it)) add('ERRO', slot, 'chave-obrigatoria', `falta \`${k}\``)
      else if (it[k] === null) add('ERRO', slot, 'null', `\`${k}\` é null`)
    }
    // `evidencias` (datas que provam o item) só se exigem para conteúdo do Pocket Terço;
    // itens de curadoria (Missal/Gradual — ex.: Comuns) não têm data de origem.
    const curadoria = it.fonte && it.fonte !== 'pocketterco'
    const evOk = Array.isArray(it.evidencias) && it.evidencias.length > 0
    if (!curadoria && !evOk) {
      add('ERRO', slot, 'evidencias', 'evidencias vazio/ausente')
    } else if (Array.isArray(it.evidencias) && it.evidencias.some((d: any) => !/^\d{4}-\d{2}-\d{2}$/.test(String(d)))) {
      add('AVISO', slot, 'evidencias-formato', `formato inválido: ${JSON.stringify(it.evidencias)}`)
    }

    const chave = `${it.slot}|${it.ciclo}|${it.ferial}|${it.variante}|${it.ordem}|${it.opcao || 0}`
    vistos.set(chave, (vistos.get(chave) || 0) + 1)

    const txt = String(it.texto || '')
    if (RESIDUO_UI.some((r) => r.test(txt))) {
      add('AVISO', slot, 'residuo-ui', `texto contém ruído de UI`)
    }
    if (it.slot === 'evangelho' && CREIO.test(txt)) {
      add('ERRO', slot, 'creio-no-evangelho', 'texto do evangelho contém Creio/Profissão de fé')
    }
    if (it.slot === 'aclamacao') {
      if (!String(it.refrao || '').trim()) add('AVISO', slot, 'aclamacao-sem-refrao', 'aclamação sem `refrao`')
      if (!txt.trim()) add('AVISO', slot, 'aclamacao-sem-verso', 'aclamação sem versículo em `texto`')
    }
    if (TIPOS_BIBLICOS.has(it.tipo)) {
      const ref = String(it.referencia || '').trim()
      if (!ref) add('AVISO', slot, 'referencia-ausente', `tipo ${it.tipo} sem referência`)
      else if (!temCaraDeReferencia(ref)) add('AVISO', slot, 'referencia-suspeita', `referência sem cara de livro: "${ref}"`)
    }
    // Antífonas entrada/comunhão devem ter variante missal e gradual.
    if ((it.slot === 'antifona_entrada' || it.slot === 'antifona_comunhao') && !/^(missal|gradual|gradual_simplex|opção \d|ad libitum)/i.test(String(it.variante || ''))) {
      add('AVISO', slot, 'variante-antifona', `variante inesperada: "${it.variante}"`)
    }
  }

  for (const [chave, n] of vistos.entries()) {
    if (n > 1) add('ERRO', chave, 'chave-duplicada', `${n}× a chave \`slot|ciclo|ferial|variante\``)
  }

  return achados
}

function main() {
  if (!existsSync(CANON_DIR)) { console.error(`diretório inexistente: ${CANON_DIR}`); process.exit(1) }
  const arquivos: string[] = []
  for (const d of [CANON_DIR, COMUNS_DIR]) {
    if (existsSync(d)) for (const f of readdirSync(d).filter((x) => x.endsWith('.json')).sort()) arquivos.push(resolve(d, f))
  }
  const achados: Achado[] = []
  for (const p of arquivos) achados.push(...validarArquivo(p))

  const erros = achados.filter((a) => a.nivel === 'ERRO')
  const avisos = achados.filter((a) => a.nivel === 'AVISO')
  const slugsComErro = new Set(erros.map((a) => a.slug))

  const md: string[] = []
  md.push('# VALIDACAO — canônico de conteúdo litúrgico (Fase 2)')
  md.push('')
  md.push('> **GERADO por** `scripts/liturgia-validar-conteudo.ts` — **não editar à mão**.')
  md.push(`> Diretório: \`${CANON_DIR.replace(ROOT + '/', '')}\` · gerado em **${new Date().toISOString().slice(0, 10)}**.`)
  md.push('')
  md.push('## Resumo')
  md.push('')
  md.push(`- Arquivos: **${arquivos.length}**`)
  md.push(`- **ERROS: ${erros.length}** em ${slugsComErro.size} arquivo(s)`)
  md.push(`- AVISOS: ${avisos.length}`)
  md.push('')
  const porRegra = new Map<string, number>()
  for (const a of achados) porRegra.set(`${a.nivel}:${a.regra}`, (porRegra.get(`${a.nivel}:${a.regra}`) || 0) + 1)
  md.push('| Nível:regra | Nº |')
  md.push('|---|---|')
  for (const [k, v] of [...porRegra.entries()].sort((a, b) => b[1] - a[1])) md.push(`| ${k} | ${v} |`)
  md.push('')

  const tabela = (nome: string, lista: Achado[]) => {
    md.push(`## ${nome} (${lista.length})`)
    md.push('')
    md.push('| slug | slot | regra | detalhe |')
    md.push('|---|---|---|---|')
    for (const a of lista) md.push(`| \`${a.slug}\` | ${a.slot} | ${a.regra} | ${a.detalhe.replace(/\|/g, '/')} |`)
    md.push('')
  }
  tabela('ERROS', erros)
  tabela('AVISOS', avisos)
  writeFileSync(OUT_MD, md.join('\n'), 'utf8')

  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`
  const csv = ['slug,nivel,slot,regra,detalhe']
  for (const a of achados) csv.push([a.slug, a.nivel, a.slot, a.regra, a.detalhe].map(esc).join(','))
  writeFileSync(OUT_CSV, csv.join('\n'), 'utf8')

  console.log(`VALIDAÇÃO: ${arquivos.length} arquivos · ERROS: ${erros.length} (${slugsComErro.size} arquivos) · AVISOS: ${avisos.length}`)
  console.log(`  → ${OUT_MD.replace(ROOT + '/', '')}`)
  if (erros.length) process.exit(1)
}

main()
