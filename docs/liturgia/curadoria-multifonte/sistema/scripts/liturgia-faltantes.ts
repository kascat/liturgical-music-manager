// FASE 0 — Worklist determinística dos FALTANTES de conteúdo litúrgico (sem IA).
//
// Compara o canônico por dia litúrgico (docs/liturgia/conteudo/dias/<slug>.json) com a
// cobertura esperada de dimensões (ciclo A/B/C nos domingos; ferial I/II nas férias do
// Tempo Comum) e, para cada dimensão faltante, aponta as DATAS CANDIDATAS na fonte
// (HTML do Pocket Terço em data/liturgia/conteudo/pocketterco-html/) — só datas em que
// o slug é o DIA-TÍTULO da data (maior ordemDestaque) e existe HTML.
//
// Fontes: canônicos (arquivos), calendário (DiasLiturgicos + Calendario no DB) e HTML.
// NUNCA lê DiaConteudo / dias-conteudo.csv / pocketterco-json (import antigo).
//
// Uso (no container, pois usa Prisma):
//   docker exec liturgical-music-dev ./node_modules/.bin/tsx scripts/liturgia-faltantes.ts
//   docker exec liturgical-music-dev ./node_modules/.bin/tsx scripts/liturgia-faltantes.ts --texto
//
// Saída: docs/liturgia/conteudo/FALTANTES.md + docs/liturgia/conteudo/FALTANTES.csv
//
// Plano: docs/plans/conteudo-liturgico-faltantes.md (§5 Fase 0). Operacional: INSTRUCOES §16.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrismaClient } from '@prisma/client'
import { anoLiturgico, anoParImpar } from '../utils/liturgia'

const ROOT = process.cwd()
const CANON_DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const HTML_DIR = resolve(ROOT, 'data/liturgia/conteudo/pocketterco-html')
// Sufixo de saída quando se roda sobre um staging (LITURGIA_CANON_DIR != dias).
const CANON_BASE = CANON_DIR.split('/').filter(Boolean).pop() || 'dias'
const SUFIXO = CANON_BASE === 'dias' ? '' : `-${CANON_BASE}`
const OUT_MD = resolve(ROOT, `docs/liturgia/conteudo/FALTANTES${SUFIXO}.md`)
const OUT_CSV = resolve(ROOT, `docs/liturgia/conteudo/FALTANTES${SUFIXO}.csv`)

const prisma = new PrismaClient()
const comoTexto = process.argv.includes('--texto')

// Slots que variam por ciclo dominical (A/B/C).
const SLOTS_CICLO = ['primeira_leitura', 'salmo_1', 'segunda_leitura', 'aclamacao', 'evangelho']
// Slots que variam por ferial (I/II) nas férias do Tempo Comum.
const SLOTS_FERIAL = ['primeira_leitura', 'salmo_1']

type Categoria =
  | 'gap-real'
  | 'nao-ocorre-no-ciclo'
  | 'sem-conteudo-proprio'
  | 'formulario-ausente'
  | 'completo'

interface Ocorrencia {
  data: string
  ciclo: 'A' | 'B' | 'C'
  ferial: 'I' | 'II'
  html: boolean
  titulo: boolean
}

interface Linha {
  slug: string
  nome: string
  tipo: string
  tempo: string | null
  grau: string | null
  ordemDestaque: number
  categoria: Categoria
  temCanonico: boolean
  faltando: string[]
  candidatos: string[]
  observacao: string
}

function lerCanonico(slug: string): { ciclos: Set<string>; feriais: Set<string>; itens: number } | null {
  const p = resolve(CANON_DIR, `${slug}.json`)
  if (!existsSync(p)) return null
  try {
    const j = JSON.parse(readFileSync(p, 'utf8'))
    const itens: any[] = Array.isArray(j.itens) ? j.itens : []
    const ciclos = new Set<string>()
    const feriais = new Set<string>()
    for (const i of itens) {
      if (['A', 'B', 'C'].includes(i.ciclo)) ciclos.add(i.ciclo)
      if (['I', 'II'].includes(i.ferial)) feriais.add(i.ferial)
    }
    return { ciclos, feriais, itens: itens.length }
  } catch {
    return { ciclos: new Set(), feriais: new Set(), itens: -1 }
  }
}

function ehFormulario(slug: string): boolean {
  return /vigilia|aurora|noite/.test(slug)
}

async function main() {
  // 1) Universo de dias litúrgicos (mesmo que não tenham canônico).
  const dias = await prisma.diasLiturgicos.findMany({
    select: {
      slug: true, nome: true, tipo: true, tempo: true, grau: true,
      diaSemana: true, ordemDestaque: true,
    },
  })

  // 2) Calendário: data -> dias (para achar o dia-título) e ocorrências por slug.
  const entradas = await prisma.calendario.findMany({
    select: { data: true, diaLiturgico: { select: { slug: true, ordemDestaque: true } } },
  })

  const tituloPorData = new Map<string, string>()
  for (const data of new Set(entradas.map((e) => e.data))) {
    const doDia = entradas.filter((e) => e.data === data)
    let melhor: { slug: string; ordem: number } | null = null
    for (const e of doDia) {
      const o = e.diaLiturgico.ordemDestaque
      if (!melhor || o > melhor.ordem || (o === melhor.ordem && e.diaLiturgico.slug < melhor.slug)) {
        melhor = { slug: e.diaLiturgico.slug, ordem: o }
      }
    }
    if (melhor) tituloPorData.set(data, melhor.slug)
  }

  const ocorrenciasPorSlug = new Map<string, Ocorrencia[]>()
  for (const e of entradas) {
    const slug = e.diaLiturgico.slug
    const ciclo = anoLiturgico(e.data)
    const ferial = anoParImpar(e.data) === 'Par' ? 'II' : 'I'
    const ocorrencia: Ocorrencia = {
      data: e.data,
      ciclo,
      ferial,
      html: existsSync(resolve(HTML_DIR, `${e.data}.html`)),
      titulo: tituloPorData.get(e.data) === slug,
    }
    const arr = ocorrenciasPorSlug.get(slug) || []
    arr.push(ocorrencia)
    ocorrenciasPorSlug.set(slug, arr)
  }
  for (const arr of ocorrenciasPorSlug.values()) {
    arr.sort((a, b) => (a.data < b.data ? 1 : -1))
  }

  // 3) Diagnóstico por dia.
  const linhas: Linha[] = []

  for (const dia of dias) {
    const occ = ocorrenciasPorSlug.get(dia.slug) || []
    const sempreTitulo = occ.some((o) => o.titulo)
    const canon = lerCanonico(dia.slug)

    // Exige ciclo A/B/C em domingos estruturais E em qualquer dia cujo canônico já tenha
    // itens por ciclo (moveis/fixos que variam por A/B/C — ex.: evangelho da Vigília).
    const needsCiclo = (dia.tipo === 'estrutural' && dia.diaSemana === 0) || !!(canon && canon.ciclos.size > 0)
    const needsFerial = dia.tipo === 'estrutural' && dia.tempo === 'tempo_comum'
      && dia.diaSemana != null && dia.diaSemana >= 1 && dia.diaSemana <= 6

    const faltando: string[] = []
    const candidatos: string[] = []

    const addCandidatos = (dim: 'A' | 'B' | 'C' | 'I' | 'II') => {
      const cands = occ
        .filter((o) => o.titulo && o.html && (dim === 'A' || dim === 'B' || dim === 'C' ? o.ciclo === dim : o.ferial === dim))
        .map((o) => `${o.data}(${dim})`)
      if (cands.length) candidatos.push(...cands)
      return cands.length > 0
    }

    if (canon) {
      if (needsCiclo) {
        for (const c of ['A', 'B', 'C'] as const) {
          if (!canon.ciclos.has(c)) { faltando.push(`ciclo ${c}`); addCandidatos(c) }
        }
      }
      if (needsFerial) {
        for (const f of ['I', 'II'] as const) {
          if (!canon.feriais.has(f)) { faltando.push(`ferial ${f}`); addCandidatos(f) }
        }
      }
    } else {
      // SEM canônico: falta o dia inteiro. Candidatas = ocorrências em que o dia é
      // TÍTULO e há HTML (independente de dimensão). (Bug corrigido 2026-10-15: antes
      // só se calculavam candidatas quando já existia canônico.)
      faltando.push('canônico ausente')
      for (const o of occ.filter((o) => o.titulo && o.html)) {
        candidatos.push(`${o.data}(${o.ciclo}/${o.ferial})`)
      }
    }

    let categoria: Categoria
    let observacao = ''

    if (canon && faltando.length === 0) {
      categoria = 'completo'
    } else if (!canon) {
      if (!sempreTitulo) {
        categoria = ehFormulario(dia.slug) ? 'formulario-ausente' : 'sem-conteudo-proprio'
        observacao = categoria === 'formulario-ausente'
          ? 'Formulário (Vigília/Noite/Aurora) que o PT não traz → buscar 2ª fonte.'
          : 'Nunca é dia-título nas datas cobertas (conteúdo vem por extensão/mesclagem).'
      } else if (candidatos.length > 0) {
        categoria = 'gap-real'
        observacao = 'Canônico AUSENTE; há data(s) candidata(s) (dia-título + HTML).'
      } else {
        categoria = 'nao-ocorre-no-ciclo'
        observacao = 'Canônico ausente e sem data candidata no PT (nunca é título com HTML).'
      }
    } else if (!sempreTitulo) {
      // Tem canônico, mas o dia nunca é título: as dimensões não são obtíveis do PT.
      categoria = 'nao-ocorre-no-ciclo'
      observacao = 'Canônico existe, mas o dia nunca é título; dimensão não obtível no PT.'
    } else if (candidatos.length > 0) {
      // canônico existe, faltando dimensões com candidata
      categoria = 'gap-real'
      observacao = faltando.length > 1 ? 'Faltam dimensões com data candidata.' : ''
    } else {
      categoria = 'nao-ocorre-no-ciclo'
      observacao = 'Dimensão ausente sem data candidata (não ocorre no ciclo coberto).'
    }

    linhas.push({
      slug: dia.slug,
      nome: dia.nome,
      tipo: dia.tipo,
      tempo: dia.tempo,
      grau: dia.grau,
      ordemDestaque: dia.ordemDestaque,
      categoria,
      temCanonico: !!canon,
      faltando,
      candidatos: [...new Set(candidatos)].sort(),
      observacao,
    })
  }

  linhas.sort((a, b) => {
    const rank: Record<Categoria, number> = {
      'gap-real': 0, 'formulario-ausente': 1, 'nao-ocorre-no-ciclo': 2,
      'sem-conteudo-proprio': 3, completo: 4,
    }
    if (rank[a.categoria] !== rank[b.categoria]) return rank[a.categoria] - rank[b.categoria]
    return a.slug.localeCompare(b.slug)
  })

  const conta = (c: Categoria) => linhas.filter((l) => l.categoria === c).length
  const canonicos = readdirSync(CANON_DIR).filter((f) => f.endsWith('.json')).length
  const gapReal = linhas.filter((l) => l.categoria === 'gap-real')

  // 4) Markdown.
  const md: string[] = []
  md.push('# FALTANTES — worklist de conteúdo litúrgico (Fase 0)')
  md.push('')
  md.push('> **GERADO por** `scripts/liturgia-faltantes.ts` — **não editar à mão** (rode o script).')
  md.push('> Retomada do gap-fill: `INSTRUCOES.md` §16 · plano `docs/plans/conteudo-liturgico-faltantes.md`.')
  md.push(`> Gerado em **${new Date().toISOString().slice(0, 10)}**.`)
  md.push('')
  md.push('## Resumo')
  md.push('')
  md.push(`- Dias litúrgicos no DB: **${dias.length}**`)
  md.push(`- Canônicos existentes (`+'`dias/*.json`'+`): **${canonicos}**`)
  md.push(`- Calendário gerado: **2021–2026** (datas candidatas limitadas a esses anos + HTML do PT)`)
  md.push('')
  md.push('| Categoria | Nº |')
  md.push('|---|---|')
  md.push(`| **gap-real** (acionável) | **${conta('gap-real')}** |`)
  md.push(`| formulario-ausente | ${conta('formulario-ausente')} |`)
  md.push(`| nao-ocorre-no-ciclo | ${conta('nao-ocorre-no-ciclo')} |`)
  md.push(`| sem-conteudo-proprio | ${conta('sem-conteudo-proprio')} |`)
  md.push(`| completo | ${conta('completo')} |`)
  md.push('')
  md.push('> **gap-real** = falta dimensão/canônico com **data candidata** no PT (acionável agora).')
  md.push('> **nao-ocorre-no-ciclo** = falta dimensão, mas o dia **nunca é título** naquela dimensão nas datas cobertas.')
  md.push('> **sem-conteudo-proprio** = o dia nunca é título (memória facultativa/artefato): o conteúdo vem por extensão/mesclagem.')
  md.push('> **formulario-ausente** = formulário (Vigília/Noite/Aurora) que o PT não traz → 2ª fonte.')
  md.push('')
  md.push('**Escopo/limitações:** só se exigem dimensões onde a regra é estável — **domingos')
  md.push('estruturais** (`*-dom`) por ciclo A/B/C e **férias do Tempo Comum** (2ª–sáb) por')
  md.push('ferial I/II. Dias `movel` (ex.: `pascoa`, `pentecostes`, `domingo-de-ramos`) e `fixo`')
  md.push('não entram na exigência de dimensão (evita falso positivo); a checagem fina deles fica')
  md.push('para a Fase 2/validador. Datas candidatas limitam-se a 2021–2026 (anos com calendário')
  md.push('gerado). O candidato é apenas uma **pista**: a Fase 1 (IA) confirma o `<h1>` antes de gravar.')
  md.push('')

  md.push(`## gap-real (${gapReal.length}) — acionável`)
  md.push('')
  md.push('| slug | nome | faltando | datas candidatas |')
  md.push('|---|---|---|---|')
  for (const l of gapReal) {
    md.push(`| \`${l.slug}\` | ${l.nome.replace(/\|/g, '/')} | ${l.faltando.join(', ') || 'canônico ausente'} | ${l.candidatos.join(', ') || '—'} |`)
  }
  md.push('')

  for (const cat of ['formulario-ausente', 'nao-ocorre-no-ciclo', 'sem-conteudo-proprio'] as const) {
    const ls = linhas.filter((l) => l.categoria === cat)
    md.push(`## ${cat} (${ls.length})`)
    md.push('')
    md.push('| slug | nome | faltando | obs |')
    md.push('|---|---|---|---|')
    for (const l of ls) {
      md.push(`| \`${l.slug}\` | ${l.nome.replace(/\|/g, '/')} | ${l.faltando.join(', ') || '—'} | ${l.observacao} |`)
    }
    md.push('')
  }

  writeFileSync(OUT_MD, md.join('\n'), 'utf8')

  // 5) CSV.
  const csv = ['slug,nome,tipo,tempo,grau,categoria,temCanonico,faltando,candidatos,observacao']
  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`
  for (const l of linhas) {
    csv.push([
      l.slug, l.nome, l.tipo, l.tempo || '', l.grau || '', l.categoria,
      l.temCanonico ? 'sim' : 'nao', l.faltando.join('; '), l.candidatos.join('; '), l.observacao,
    ].map(esc).join(','))
  }
  writeFileSync(OUT_CSV, csv.join('\n'), 'utf8')

  // 6) Saída no terminal.
  console.log(`\nFALTANTES.md + FALTANTES.csv gerados.`)
  console.log(`  dias no DB: ${dias.length} · canônicos: ${canonicos}`)
  console.log(`  gap-real: ${conta('gap-real')} · formulario-ausente: ${conta('formulario-ausente')} · nao-ocorre-no-ciclo: ${conta('nao-ocorre-no-ciclo')} · sem-conteudo-proprio: ${conta('sem-conteudo-proprio')} · completo: ${conta('completo')}`)
  if (comoTexto) {
    console.log('\n== gap-real (acionável) ==')
    for (const l of gapReal) {
      console.log(`  ${l.slug.padEnd(34)} ${l.faltando.join(', ').padEnd(20)} ${l.candidatos.join(', ')}`)
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
