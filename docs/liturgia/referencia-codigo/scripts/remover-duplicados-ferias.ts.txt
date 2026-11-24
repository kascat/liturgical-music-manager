// Remove das FÉRIAS do Tempo Comum as antífonas/orações que **duplicam o Domingo** da mesma
// semana (elas passam a ser HERDADAS em runtime — Regra I do motor, por `slot|variante`).
//
// Herda do domingo (NÃO remover se for próprio): Antífona de Entrada, Antífona do Ofertório,
// Antífona da Comunhão, Coleta, Sobre as Oferendas, Depois da Comunhão.
// NÃO herda: leituras, salmo, aclamação, evangelho (seguem o ciclo ferial) — não são tocados.
//
// Regra de remoção (por `slot`+`variante`):
//  - Se o conjunto da féria é IGUAL ao do domingo (mesmos textos) → remove (herda).
//  - Se é PARCIAL (uns iguais, outros não) ou a QUANTIDADE difere → **NÃO remove** e **anota**
//    no relatório (o dono decide o motivo).
//  - Se NENHUM é igual → é próprio; mantém.
//
// Uso:  LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias npx tsx scripts/remover-duplicados-ferias.ts

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const OUT = resolve(ROOT, 'docs/liturgia/conteudo/DUPLICADOS-FERIAS.md')

const SLOTS = ['antifona_entrada', 'antifona_ofertorio', 'antifona_comunhao', 'coleta', 'sobre_oferendas', 'apos_comunhao']

const norm = (s: unknown) =>
  String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

function main() {
  const removidos: string[] = []
  const anotados: string[] = []
  let itensRemovidos = 0
  let arquivosTocados = 0

  for (const f of readdirSync(DIR).filter((x) => /^tc-s\d+-(seg|ter|qua|qui|sex|sab)\.json$/.test(x))) {
    const m = f.match(/^tc-s(\d+)-/)
    const domPath = resolve(DIR, `tc-s${m![1]}-dom.json`)
    if (!existsSync(domPath)) continue
    const p = resolve(DIR, f)
    const j = JSON.parse(readFileSync(p, 'utf8'))
    const dom = JSON.parse(readFileSync(domPath, 'utf8')).itens || []
    const original = JSON.stringify(j.itens)

    // agrupa domingo e féria por `slot|variante` (só slots herdáveis)
    const kk = (it: any) => `${it.slot}|${it.variante || ''}|${it.ciclo || '*'}`

    const grupaDom = new Map<string, string[]>()
    for (const it of dom) {
      if (!SLOTS.includes(it.slot)) continue
      ;(grupaDom.get(kk(it)) || grupaDom.set(kk(it), []).get(kk(it))!).push(norm(it.texto))
    }

    const remover = new Set<number>() // índices a remover
    const ferPorGrupo = new Map<string, any[]>()
    j.itens.forEach((it: any, idx: number) => {
      if (!SLOTS.includes(it.slot)) return
      ;(ferPorGrupo.get(kk(it)) || ferPorGrupo.set(kk(it), []).get(kk(it))!).push({ it, idx })
    })

    for (const [k, itens] of ferPorGrupo) {
      const domTexts = (grupaDom.get(k) || []).slice().sort()
      const ferTexts = itens.map((x) => norm(x.it.texto)).sort()
      const igua = domTexts.length === ferTexts.length && domTexts.every((t, i) => t === ferTexts[i])
      if (igua && domTexts.length > 0) {
        for (const x of itens) remover.add(x.idx)
        removidos.push(`${f.replace('.json', '')} :: ${k} :: ${itens.length} item(ns) — igual(is) ao domingo`)
        continue
      }
      const domSet = new Set(grupaDom.get(k) || [])
      const casam = itens.filter((x) => domSet.has(norm(x.it.texto))).length
      if (casam > 0) {
        anotados.push(
          `${f.replace('.json', '')} :: ${k}\n` +
          `    féria (${itens.length}): ` + itens.map((x) => `«${String(x.it.texto || '').slice(0, 45)}…»`).join(' | ') + `\n` +
          `    domingo (${(grupaDom.get(k) || []).length}): ` + (grupaDom.get(k) || []).map((t) => `«${t.slice(0, 45)}…»`).join(' | ') + `\n` +
          `    (casam: ${casam}/${itens.length})`
        )
      }
    }

    if (remover.size) {
      j.itens = j.itens.filter((_: any, idx: number) => !remover.has(idx))
      itensRemovidos += remover.size
      if (JSON.stringify(j.itens) !== original) { writeFileSync(p, JSON.stringify(j, null, 2) + '\n'); arquivosTocados++ }
    }
  }

  const md = [
    '# Duplicados féria → domingo (Tempo Comum)',
    '',
    '> Gerado por `scripts/remover-duplicados-ferias.ts`. As antífonas/orações **iguais ao domingo**',
    '> foram **removidas** da féria (passam a ser herdadas em runtime — Regra I, por `slot|variante`).',
    '> Os casos **mistos/quantidade** ficam **anotados** para decisão.',
    '',
    `## Removidos (${itensRemovidos} itens em ${arquivosTocados} arquivos)`,
    '',
    ...removidos.map((r) => `- ${r}`),
    '',
    `## Anotados (mistos/quantidade) — ${anotados.length}`,
    '',
    '> Casos em que **parte** do slot coincide com o domingo e parte não (ou a quantidade difere).',
    '> Não removidos automaticamente — entender o motivo antes.',
    '',
    ...anotados.map((a) => '- ' + a),
    '',
  ]
  writeFileSync(OUT, md.join('\n'), 'utf8')
  console.log(`removidos: ${itensRemovidos} itens em ${arquivosTocados} arquivos`)
  console.log(`anotados (mistos/quantidade): ${anotados.length} -> ${OUT.replace(ROOT + '/', '')}`)
}

main()
