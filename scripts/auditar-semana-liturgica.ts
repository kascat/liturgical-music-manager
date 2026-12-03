/**
 * Audita uma semana civil: lista TODOS os dias litúrgicos que caem em cada data,
 * o principal, os alternativos, categorias/Comum e o conteúdo existente.
 *
 * Uso:
 *   npx tsx scripts/auditar-semana-liturgica.ts --inicio=2026-11-22 [--dias=7] [--json]
 *
 * Não altera o banco. Serve para a importação inteligente não esquecer dias paralelos
 * (santos/memórias) nem confundir a liturgia deles com a do dia principal.
 */
import { PrismaClient } from '@prisma/client'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { comumPadrao, parseArray } from '../server/utils/liturgia-motor'

const prisma = new PrismaClient()
const args = process.argv.slice(2)
const arg = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1]
const inicio = arg('inicio')
const dias = Number(arg('dias') || 7)
const json = args.includes('--json')
if (!inicio || !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) {
  console.error('Use --inicio=AAAA-MM-DD')
  process.exit(1)
}

const SLOTS = [
  'antifona_entrada',
  'coleta',
  'primeira_leitura',
  'salmo_1',
  'aclamacao',
  'evangelho',
  'antifona_ofertorio',
  'sobre_oferendas',
  'antifona_comunhao',
  'apos_comunhao',
]

function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + n, 12))
  return dt.toISOString().slice(0, 10)
}

async function main() {
  const out: any[] = []
  for (let i = 0; i < dias; i++) {
    const data = addDays(inicio, i)
    const cal = await prisma.calendario.findMany({
      where: { data },
      include: { diaLiturgico: true },
      orderBy: { diaLiturgico: { ordemDestaque: 'desc' } },
    })
    const diasLit = cal.map((c) => c.diaLiturgico)
    const principal = diasLit[0]?.slug || null
    const itens = [] as any[]
    for (const d of diasLit) {
      const cats = parseArray(d.categorias)
      const conteudos = await prisma.diaConteudo.findMany({
        where: { diaSlug: d.slug },
        select: { slot: true, tipo: true, ciclo: true, ferial: true },
      })
      const own = new Set(conteudos.map((c) => c.slot))
      const falta = SLOTS.filter((s) => !own.has(s))
      const temArquivo =
        existsSync(resolve('data/liturgia/conteudo/dias', `${d.slug}.json`)) ||
        existsSync(resolve('docs/liturgia/conteudo/dias', `${d.slug}.json`))
      itens.push({
        slug: d.slug,
        nome: d.nome,
        tipo: d.tipo,
        grau: d.grau,
        ordem: d.ordemDestaque,
        categorias: cats,
        comumPadrao: comumPadrao(cats),
        itens: conteudos.length,
        slots: [...own],
        faltaNoProprio: falta,
        temArquivo,
      })
    }
    out.push({ data, principal, dias: itens })
  }

  if (json) {
    console.log(JSON.stringify(out, null, 2))
  } else {
    for (const d of out) {
      console.log(`\n=== ${d.data} · principal: ${d.principal || '—'}`)
      for (const x of d.dias) {
        const p = x.slug === d.principal ? '★' : ' '
        const cats = x.categorias.length ? x.categorias.join(', ') : '—'
        console.log(
          `${p} ${x.slug} (${x.grau || x.tipo || '?'}, ordem ${x.ordem}) · ${x.itens} itens · cats: ${cats} · comum: ${x.comumPadrao || '—'} · arquivo: ${x.temArquivo ? 'sim' : 'NÃO'}`
        )
        if (x.faltaNoProprio.length) {
          console.log(`    falta no próprio: ${x.faltaNoProprio.join(', ')} (Comum pode cobrir antífonas/orações)`)
        }
      }
    }
    console.log('\nLegenda: ★ = principal da data; dias sem ★ são alternativas que também precisam de conteúdo próprio/Comum.')
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
