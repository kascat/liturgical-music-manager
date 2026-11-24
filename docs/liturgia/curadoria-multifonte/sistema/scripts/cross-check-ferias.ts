// Cross-check: antífonas/orações DIVERGENTES das férias → onde mais aparecem (Comuns/outros dias)?
//
// Ajuda a #22/#23: se um item da féria coincide (texto tolerante) com o de outro dia/Comum, é
// **candidato a deslocamento** (o item pertence àquele dia/Comum, não à féria).
// É **detecção** determinística; a decisão é do dono.
//
// Uso:  LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias npx tsx scripts/cross-check-ferias.ts

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const COMUNS = resolve(ROOT, 'docs/liturgia/conteudo/comuns')
const OUT = resolve(ROOT, 'docs/liturgia/conteudo/CROSS-CHECK-FERIAS.md')
const SLOTS = ['antifona_entrada', 'antifona_ofertorio', 'antifona_comunhao', 'coleta', 'sobre_oferendas', 'apos_comunhao']

const norm = (s: unknown) =>
  String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
function simil(a: string, b: string): number {
  a = norm(a); b = norm(b); if (!a || !b) return 0; if (a === b) return 1
  const wa = new Set(a.split(' ')), wb = new Set(b.split(' ')); let inter = 0
  for (const w of wa) if (wb.has(w)) inter++
  return inter / Math.max(wa.size, wb.size)
}

interface Ref { slug: string; slot: string; variante: string; texto: string }

function carregar(dir: string, itens: Ref[]) {
  if (!existsSync(dir)) return
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const slug = f.replace('.json', '')
    const j = JSON.parse(readFileSync(resolve(dir, f), 'utf8'))
    for (const it of j.itens || []) if (it.texto) itens.push({ slug, slot: it.slot, variante: it.variante || '', texto: it.texto })
  }
}

function main() {
  const todos: Ref[] = []
  carregar(DIR, todos)
  carregar(COMUNS, todos)

  const linhas: string[] = []
  let itens = 0, comCandidato = 0
  for (const f of readdirSync(DIR).filter((x) => /^tc-s\d+-(seg|ter|qua|qui|sex|sab)\.json$/.test(x)).sort()) {
    const m = f.match(/^tc-s(\d+)-/)
    const domPath = resolve(DIR, `tc-s${m![1]}-dom.json`)
    if (!existsSync(domPath)) continue
    const slug = f.replace('.json', '')
    const fer = JSON.parse(readFileSync(resolve(DIR, f), 'utf8')).itens || []
    const dom = JSON.parse(readFileSync(domPath, 'utf8')).itens || []

    for (const it of fer) {
      if (!SLOTS.includes(it.slot)) continue
      const casaDom = dom.some((d: any) => d.slot === it.slot && (d.variante || '') === (it.variante || '') && (d.ciclo || '*') === (it.ciclo || '*') && norm(d.texto) === norm(it.texto))
      if (casaDom) continue // só as divergentes
      itens++
      const donos = todos.filter((r) => r.slug !== slug && r.slot === it.slot && simil(r.texto, it.texto) >= 0.9)
      if (donos.length) {
        comCandidato++
        linhas.push(`### ${slug} :: ${it.slot} (${it.variante || ''}) — ref: ${it.referencia || '—'}`)
        linhas.push(`- texto: ${String(it.texto).replace(/\n/g, ' ').slice(0, 110)}`)
        const uniq = [...new Set(donos.map((d) => `${d.slug} (${d.slot}/${d.variante})`))]
        linhas.push(`- **candidato a pertencer a**: ${uniq.slice(0, 6).join('; ')}`)
        linhas.push('')
      }
    }
  }

  const md = [
    '# Cross-check: divergências da féria × outros dias/Comuns',
    '',
    '> Para cada antífona/oração da féria que **diverge do domingo**, onde mais o texto aparece.',
    '> Se aparece num **Comum** ou em outro **dia litúrgico**, é **candidato a deslocamento**',
    '> (o item provavelmente pertence a lá, não à féria). Detecção determinística; decisão é do dono.',
    '> Ver `PENDENCIAS.md` #22/#23. Gerado por `scripts/cross-check-ferias.ts`.',
    '',
    `Divergentes: **${itens}** · com candidato (aparece em outro lugar): **${comCandidato}**.`,
    '',
    ...linhas,
  ]
  writeFileSync(OUT, md.join('\n'), 'utf8')
  console.log(`divergentes: ${itens} | com candidato: ${comCandidato} -> ${OUT.replace(ROOT + '/', '')}`)
}

main()
