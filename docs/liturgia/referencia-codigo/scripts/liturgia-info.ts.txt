// Helper de apoio à extração da liturgia POR IA.
//
// Para uma data (ou intervalo), imprime os dias litúrgicos que o sistema associa à
// data (Calendario), ordenados por prioridade, com as dimensões (ciclo A/B/C e
// ferial I/II) e o estado dos arquivos de trabalho (HTML do PT, JSON cru da IA e
// canônico por slug). Serve para a IA decidir a qual dia associar cada leitura/
// antífona sem precisar escrever SQL.
//
// Uso:
//   npx tsx scripts/liturgia-info.ts --data 2026-09-29
//   npx tsx scripts/liturgia-info.ts --de 2026-09-29 --ate 2026-09-20
//   npx tsx scripts/liturgia-info.ts --data 2026-09-29 --texto   (saída legível)

import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrismaClient } from '@prisma/client'
import { anoLiturgico, anoParImpar } from '../utils/liturgia'

const ROOT = process.cwd()
const HTML_DIR = resolve(ROOT, 'data/liturgia/conteudo/pocketterco-html')
const CANON_DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')

function arg(nome: string, padrao?: string): string | undefined {
  const i = process.argv.indexOf(`--${nome}`)
  const v = i >= 0 ? process.argv[i + 1] : undefined
  return v && !v.startsWith('--') ? v : padrao
}
const comoTexto = process.argv.includes('--texto')

const prisma = new PrismaClient()

function listarDatas(de: string, ate: string): string[] {
  const out: string[] = []
  const [a1, m1, d1] = de.split('-').map(Number)
  const [a2, m2, d2] = ate.split('-').map(Number)
  const ini = Date.UTC(a1, m1 - 1, d1)
  const fim = Date.UTC(a2, m2 - 1, d2)
  const passo = ini <= fim ? 86_400_000 : -86_400_000
  for (let t = ini; passo > 0 ? t <= fim : t >= fim; t += passo) {
    const d = new Date(t)
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`)
  }
  return out
}

function canonicoDe(slug: string): { existe: boolean; itens: number } {
  const p = resolve(CANON_DIR, `${slug}.json`)
  if (!existsSync(p)) return { existe: false, itens: 0 }
  try {
    const j = JSON.parse(readFileSync(p, 'utf8'))
    return { existe: true, itens: Array.isArray(j.itens) ? j.itens.length : 0 }
  } catch {
    return { existe: true, itens: -1 }
  }
}

async function infoDia(data: string) {
  const entradas = await prisma.calendario.findMany({
    where: { data },
    select: {
      diaLiturgico: {
        select: {
          id: true, slug: true, nome: true, tipo: true, grau: true, tempo: true,
          semanaSlug: true, diaSemana: true, ordemDestaque: true, cor: true, dataFixa: true,
        },
      },
    },
  })
  const dias = entradas
    .map((e) => e.diaLiturgico)
    .sort((a, b) => b.ordemDestaque - a.ordemDestaque)
    .map((d) => ({ ...d, canonico: canonicoDe(d.slug) }))

  const htmlPath = resolve(HTML_DIR, `${data}.html`)
  const htmlExiste = existsSync(htmlPath)
  return {
    data,
    ciclo: anoLiturgico(data),
    paridade: anoParImpar(data) === 'Par' ? 'II' : 'I',
    html: htmlExiste ? { caminho: htmlPath, bytes: statSync(htmlPath).size } : null,
    dias,
  }
}

function imprimirTexto(r: Awaited<ReturnType<typeof infoDia>>) {
  console.log(`\n=== ${r.data} · ciclo ${r.ciclo} · ferial ${r.paridade} ===`)
  console.log(`HTML: ${r.html ? `${r.html.bytes} bytes` : 'AUSENTE'}`)
  for (const d of r.dias) {
    console.log(`  [${String(d.ordemDestaque).padStart(3)}] ${d.slug} — ${d.nome}`)
    console.log(`        tipo=${d.tipo || '-'} grau=${d.grau || '-'} tempo=${d.tempo || '-'} semana=${d.semanaSlug || '-'} diaSemana=${d.diaSemana ?? '-'} canonico=${d.canonico.existe ? `${d.canonico.itens} itens` : '—'}`)
  }
}

// Todas as datas (nos anos cobertos pelo Calendario) em que um `slug` aparece —
// base para a validação cruzada "por dia litúrgico" (férias I/II, domingos A/B/C).
async function infoSlug(slug: string) {
  const dia = await prisma.diasLiturgicos.findFirst({
    where: { slug },
    select: { slug: true, nome: true, tipo: true, grau: true, tempo: true, semanaSlug: true, diaSemana: true },
  })
  const entradas = await prisma.calendario.findMany({
    where: { diaLiturgico: { slug } },
    select: { data: true, ano: true },
    orderBy: { data: 'asc' },
  })
  const ocorrencias = entradas.map((e) => ({
    data: e.data,
    ciclo: anoLiturgico(e.data),
    paridade: anoParImpar(e.data) === 'Par' ? 'II' : 'I',
    html: existsSync(resolve(HTML_DIR, `${e.data}.html`)),
  }))
  return { slug, dia, total: ocorrencias.length, ocorrencias }
}

async function main() {
  const slug = arg('slug')
  if (slug) {
    const r = await infoSlug(slug)
    if (comoTexto) {
      console.log(`\n=== ${r.slug} — ${r.dia?.nome || '?'} (${r.total} ocorrências) ===`)
      console.log(`  canônico do dia: ${existsSync(resolve(CANON_DIR, `${r.slug}.json`)) ? 'existe' : '—'}`)
      for (const o of r.ocorrencias) console.log(`  ${o.data} · ciclo ${o.ciclo} · ferial ${o.paridade} · html=${o.html ? 'sim' : 'não'}`)
    } else {
      console.log(JSON.stringify(r, null, 2))
    }
    return
  }
  const data = arg('data')
  const de = arg('de')
  const ate = arg('ate')
  if (!data && !de) throw new Error('Informe --data AAAA-MM-DD, --de/--ate AAAA-MM-DD ou --slug <slug>.')
  const datas = data ? [data] : listarDatas(de!, ate || de!)
  const saida = []
  for (const d of datas) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error(`Data inválida: ${d}`)
    saida.push(await infoDia(d))
  }
  if (comoTexto) saida.forEach(imprimirTexto)
  else console.log(JSON.stringify(data ? saida[0] : saida, null, 2))
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
