// Normaliza o campo `variante` dos canônicos: `"opção N"` → **fonte** (`missal`/`gradual`/``)
// + campo **`opcao`** (índice da opção; 0 = principal). A `ordem` é preservada (é o ordinal
// litúrgico: nº da leitura/salmo/oração; 0 nas antífonas). Decisão: NÃO usar `opção N`.
// Ver docs/liturgia/arquitetura-conteudo-liturgico.md §2.2.
//
// - `opção N` e `gradual opção N` → `variante` = fonte e `opcao` = N-1 (mantendo `ordem`).
// - Fonte: `gradual` se o valor/título indicar Gradual; `missal` se indicar Missal ou for
//   antífona; senão `''` (formas alternativas de leitura/salmo).
// - Resolve colisões de chave (`slot|ciclo|ferial|variante|ordem|opcao`) incrementando `opcao`.
// - Variantes com contexto entre parênteses (`(Tempo Pascal)`, `(Comum)`) NÃO são tocadas.
//
// Uso:  LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias npx tsx scripts/normalizar-variantes.ts

import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const CANON_DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')

const key = (it: any, v: string, o: number, op: number) =>
  [it.slot, it.ciclo || '*', it.ferial || '*', v, o, op].join('|')

function fonte(it: any, gradualNoValor: boolean): string {
  if (gradualNoValor) return 'gradual'
  if (/gradual/i.test(it.titulo || '')) return 'gradual'
  if (/missal/i.test(it.titulo || '')) return 'missal'
  if (String(it.slot || '').startsWith('antifona')) return 'missal'
  return ''
}

function main() {
  const arquivos = readdirSync(CANON_DIR).filter((f) => f.endsWith('.json')).sort()
  let normalizados = 0
  const contextuais: string[] = []
  let arquivosTocados = 0

  for (const f of arquivos) {
    const p = resolve(CANON_DIR, f)
    const j = JSON.parse(readFileSync(p, 'utf8'))
    const antes = JSON.stringify(j.itens)

    const usados = new Set<string>()
    // 1) reserva as chaves dos itens que NÃO são "opção N"
    for (const it of j.itens) {
      if (String(it.variante || '').match(/^((?:gradual)\s+)?opção\s*(\d+)$/i)) continue
      usados.add(key(it, it.variante || '', it.ordem || 0, it.opcao || 0))
    }
    // 2) transforma os "opção N" (mantém `ordem`, define `opcao`)
    for (const it of j.itens) {
      const v = String(it.variante || '')
      const m = v.match(/^((?:gradual)\s+)?opção\s*(\d+)$/i)
      if (!m) {
        if (/opção\s*\d/i.test(v)) contextuais.push(`${f.replace('.json', '')} :: ${it.slot} :: ${v}`)
        continue
      }
      const source = fonte(it, !!m[1])
      let op = Number(m[2]) - 1
      let k = key(it, source, it.ordem || 0, op)
      while (usados.has(k)) { op++; k = key(it, source, it.ordem || 0, op) }
      usados.add(k)
      it.variante = source
      it.opcao = op
      normalizados++
    }

    if (JSON.stringify(j.itens) !== antes) {
      writeFileSync(p, JSON.stringify(j, null, 2) + '\n')
      arquivosTocados++
    }
  }

  console.log(`itens normalizados: ${normalizados} (em ${arquivosTocados} arquivos)`)
  console.log(`variantes contextuais restantes (não tocadas): ${contextuais.length}`)
  for (const c of contextuais.slice(0, 20)) console.log('  ' + c)
}

main()
