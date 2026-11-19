// IMPORT — grava o canônico de conteúdo na tabela `DiaConteudo`, substituindo o conteúdo
// antigo. Fonte: os JSON por `slug` em `docs/liturgia/conteudo/<dir>/<slug>.json`.
//
// Diretórios lidos:
//  - o `LITURGIA_CANON_DIR` (default `docs/liturgia/conteudo/dias`); e
//  - o irmão `docs/liturgia/conteudo/comuns/` (dias sintéticos, `DiasLiturgicos.tipo='comum'`),
//    que são criados/atualizados automaticamente se não existirem.
//
// Chave única no BD: `(diaSlug, ciclo, ferial, slot, variante, ordem)`.
//
// Uso (no container, pois usa Prisma):
//   LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias \
//     docker exec -e LITURGIA_CANON_DIR=docs/liturgia/conteudo/dias liturgical-music-dev \
//     ./node_modules/.bin/tsx scripts/importar-dia-conteudo.ts --dry   # pré-visualiza
//   # ... e com --commit para gravar (apaga o DiaConteudo atual e reinsere).
//
// IMPORTANTE: faça backup do `data/liturgy.db` antes de rodar com `--commit`.

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PrismaClient } from '@prisma/client'

const ROOT = process.cwd()
const CANON_DIR = resolve(ROOT, process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const COMUNS_DIR = resolve(ROOT, 'docs/liturgia/conteudo/comuns')
const DRY = !process.argv.includes('--commit')

const prisma = new PrismaClient()

interface Row {
  diaId: number
  diaSlug: string
  ciclo: string
  ferial: string
  tipo: string
  ordem: number
  opcao: number
  variante: string
  uso: string
  slot: string
  referencia: string | null
  titulo: string | null
  refrao: string | null
  texto: string | null
  textoLatim: string | null
  fonte: string | null
  observacao: string | null
}

function chaveBD(r: { diaSlug: string; ciclo: string; ferial: string; slot: string; variante: string; ordem: number; opcao: number }) {
  return [r.diaSlug, r.ciclo, r.ferial, r.slot, r.variante, r.ordem, r.opcao].join('|')
}

function listarArquivos(dir: string): { dir: string; file: string }[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((file) => ({ dir, file }))
}

async function main() {
  const dias = await prisma.diasLiturgicos.findMany({ select: { id: true, slug: true } })
  const idPorSlug = new Map(dias.map((d) => [d.slug, d.id]))

  const entradas = [...listarArquivos(CANON_DIR), ...listarArquivos(COMUNS_DIR)]
  const rows: Row[] = []
  const semDia: string[] = []
  const colisoes: string[] = []
  const criados: string[] = []
  const vistos = new Set<string>()
  let itensSemTexto = 0

  for (const { dir, file } of entradas) {
    let j: any
    try { j = JSON.parse(readFileSync(resolve(dir, file), 'utf8')) } catch { continue }
    const slug: string = j.slug || file.replace(/\.json$/, '')

    let diaId = idPorSlug.get(slug)
    if (diaId == null) {
      if (!slug.startsWith('comum-')) { semDia.push(slug); continue }
      // Dia sintético de Comum: cria se não existir (em --dry, apenas conta os itens).
      if (DRY) {
        diaId = -1
        criados.push(`${slug} (seria criado)`)
      } else {
        const dia = await prisma.diasLiturgicos.upsert({
          where: { slug },
          update: { nome: j.nome || slug, tipo: 'comum' },
          create: { slug, nome: j.nome || slug, tipo: 'comum', ordemDestaque: 0, categorias: '[]' },
        })
        diaId = dia.id
        idPorSlug.set(slug, dia.id)
        criados.push(slug)
      }
    }

    for (const it of j.itens || []) {
      // video/melodia não têm coluna → vão para observacao (ver CHAVES.md).
      const extras: string[] = []
      if (it.video) extras.push(`video=${it.video}`)
      if (it.melodia) extras.push(`melodia=${it.melodia}`)
      const obs = [String(it.observacao || '').trim(), ...extras].filter(Boolean).join(' ').trim() || null

      const row: Row = {
        diaId,
        diaSlug: slug,
        ciclo: it.ciclo || '*',
        ferial: it.ferial || '*',
        tipo: it.tipo || 'extra',
        ordem: Number.isFinite(it.ordem) ? it.ordem : 0,
        opcao: Number.isFinite(it.opcao) ? it.opcao : 0,
        variante: it.variante || '',
        uso: it.uso || '',
        slot: it.slot || '',
        referencia: it.referencia || null,
        titulo: it.titulo || null,
        refrao: it.refrao || null,
        texto: it.texto || null,
        textoLatim: it.textoLatim || null,
        fonte: it.fonte || 'pocketterco',
        observacao: obs,
      }
      if (!row.texto && !row.textoLatim && !row.refrao) itensSemTexto++
      const k = chaveBD(row)
      if (vistos.has(k)) colisoes.push(k)
      else vistos.add(k)
      rows.push(row)
    }
  }

  console.log(`Canônico: ${CANON_DIR.replace(ROOT + '/', '')}${existsSync(COMUNS_DIR) ? ' + comuns/' : ''}`)
  console.log(`  arquivos: ${entradas.length} · itens: ${rows.length}`)
  if (criados.length) console.log(`  dias sintéticos de Comum: ${criados.length} → ${criados.join(', ')}`)
  console.log(`  slugs sem DiasLiturgicos (pulados): ${semDia.length}${semDia.length ? ' → ' + semDia.join(', ') : ''}`)
  console.log(`  colisões de chave (diaSlug|ciclo|ferial|slot|variante|ordem): ${colisoes.length}`)
  if (colisoes.length) console.log('    ' + colisoes.slice(0, 20).join('\n    '))
  console.log(`  itens sem texto/refrão (só referência?): ${itensSemTexto}`)
  console.log(`  DiaConteudo atual: ${await prisma.diaConteudo.count()} linhas`)

  if (DRY) {
    console.log('\n[--dry] nada foi gravado. Rode com --commit para substituir o DiaConteudo.')
    return
  }
  if (colisoes.length) {
    console.error('\n❌ Há colisões de chave — abortando (nenhuma escrita feita).')
    process.exit(1)
  }

  console.log('\nApagando DiaConteudo atual e inserindo o novo...')
  const CHUNK = 500
  await prisma.$transaction(async (tx) => {
    await tx.diaConteudo.deleteMany({})
    for (let i = 0; i < rows.length; i += CHUNK) {
      await tx.diaConteudo.createMany({ data: rows.slice(i, i + CHUNK) })
    }
  })
  const total = await prisma.diaConteudo.count()
  const slugs = (await prisma.diaConteudo.groupBy({ by: ['diaSlug'] })).length
  console.log(`✅ Import concluído: ${total} linhas, ${slugs} dias.`)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
