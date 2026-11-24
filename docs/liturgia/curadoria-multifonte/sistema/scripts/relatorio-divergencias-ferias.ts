// Relatório: antífonas/orações das FÉRIAS do TC que DIVERGEM do Domingo da mesma semana.
//
// Objetivo: dar ao dono a lista para **análise inteligente** — verificar se a variação da féria é
// **legítima** (ex.: gradual próprio) ou se é um item **deslocado** (destinado a outro dia
// litúrgico que cai no mesmo dia civil, ou a um Comum/ad libitum).
//
// Só os slots herdáveis: antifona_entrada, antifona_ofertorio, antifona_comunhao, coleta,
// sobre_oferendas, apos_comunhao. (Leituras/salmo/aclamação/evangelho NÃO entram.)
//
// Uso:  LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias npx tsx scripts/relatorio-divergencias-ferias.ts

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const OUT = resolve(ROOT, 'docs/liturgia/conteudo/DIVERGENCIAS-FERIAS.md')

const SLOTS = ['antifona_entrada', 'antifona_ofertorio', 'antifona_comunhao', 'coleta', 'sobre_oferendas', 'apos_comunhao']
const norm = (s: unknown) =>
  String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

function main() {
  const linhas: string[] = []
  let total = 0
  for (const f of readdirSync(DIR).filter((x) => /^tc-s\d+-(seg|ter|qua|qui|sex|sab)\.json$/.test(x)).sort()) {
    const m = f.match(/^tc-s(\d+)-/)
    const domPath = resolve(DIR, `tc-s${m![1]}-dom.json`)
    if (!existsSync(domPath)) continue
    const fer = JSON.parse(readFileSync(resolve(DIR, f), 'utf8')).itens || []
    const dom = JSON.parse(readFileSync(domPath, 'utf8')).itens || []

    const divergentes: any[] = []
    for (const it of fer) {
      if (!SLOTS.includes(it.slot)) continue
      const casa = dom.some(
        (d: any) => d.slot === it.slot && (d.variante || '') === (it.variante || '') &&
          (d.ciclo || '*') === (it.ciclo || '*') && norm(d.texto) === norm(it.texto)
      )
      if (!casa) divergentes.push(it)
    }
    if (!divergentes.length) continue
    total += divergentes.length
    linhas.push(`### ${f.replace('.json', '')} (${divergentes.length})`)
    for (const it of divergentes) {
      linhas.push(`- \`${it.slot}\` | variante=\`${it.variante || ''}\` | ciclo=\`${it.ciclo || '*'}\` | ref: ${it.referencia || '—'}`)
      linhas.push(`  - texto: ${String(it.texto || '').replace(/\n/g, ' ').slice(0, 140)}`)
      if (it.observacao) linhas.push(`  - obs: ${String(it.observacao).slice(0, 140)}`)
    }
    linhas.push('')
  }

  const md = [
    '# Divergências féria × domingo (Tempo Comum)',
    '',
    '> Antífonas/orações das férias que **não** coincidem com o Domingo da semana. Cada uma deve ser',
    '> analisada: **variação legítima da féria** (ex.: gradual próprio) **ou item deslocado**',
    '> (de outro dia litúrgico que cai no mesmo dia civil, ou de um Comum/ad libitum).',
    '> Ver `PENDENCIAS.md` #22/#23. Gerado por `scripts/relatorio-divergencias-ferias.ts`.',
    '',
    `Total: **${total}** itens divergentes.`,
    '',
    ...linhas,
  ]
  writeFileSync(OUT, md.join('\n'), 'utf8')
  console.log(`divergências: ${total} -> ${OUT.replace(ROOT + '/', '')}`)
}

main()
