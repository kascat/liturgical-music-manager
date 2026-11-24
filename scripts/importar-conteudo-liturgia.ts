/**
 * Importa conteúdo litúrgico (JSON v3) para o banco.
 *
 * - Lê `--dir` (padrão: data/liturgia/conteudo) com `dias/` e `comuns/`.
 * - Cria/atualiza os Comuns como dias sintéticos (`tipo='comum'`), fora do Calendario.
 * - Importa `DiaConteudo` de forma idempotente (upsert pela chave lógica).
 * - Separa mídia (video/melodia/partitura) em `data/liturgia/midia/<slug>.json`.
 * - Dry-run por padrão; `--apply` grava (com backup automático).
 *
 * Uso (container):
 *   npx tsx scripts/importar-conteudo-liturgia.ts [--dir=...] [--only=slug1,slug2] [--prune] [--apply]
 */
import { PrismaClient } from '@prisma/client'
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { carregarDiretorio, chaveItem, type ArquivoConteudo } from './lib/liturgia-conteudo'

const prisma = new PrismaClient()

function arg(name: string): string | undefined {
  const p = process.argv.find((a) => a.startsWith(`--${name}=`))
  return p?.split('=')[1]
}
function has(flag: string): boolean {
  return process.argv.includes(`--${flag}`)
}

async function importarArquivo(a: ArquivoConteudo, apply: boolean, prune: boolean) {
  const res = {
    slug: a.slug,
    tipo: a.tipo,
    itens: a.itens.length,
    midia: a.midia.length,
    criados: 0,
    atualizados: 0,
    removidos: 0,
    erros: [] as string[],
  }

  if (!a.slug) {
    res.erros.push('slug ausente')
    return res
  }

  let dia = await prisma.diasLiturgicos.findUnique({ where: { slug: a.slug } })

  if (a.tipo === 'comum') {
    // Comum = dia sintético; não entra no Calendario.
    if (apply) {
      await prisma.diasLiturgicos.upsert({
        where: { slug: a.slug },
        create: {
          slug: a.slug,
          nome: a.nome,
          tipo: 'comum',
          ordemDestaque: 0,
          categorias: '[]',
          nomeLiturgicoCurto: a.nomeLiturgicoCurto || null,
        },
        update: {
          nome: a.nome,
          tipo: 'comum',
        },
      })
      dia = await prisma.diasLiturgicos.findUnique({ where: { slug: a.slug } })
    }
    if (!dia && apply) {
      res.erros.push(`Comum não pôde ser criado: ${a.slug}`)
      return res
    }
  } else if (!dia) {
    res.erros.push(`Dia não encontrado no banco: ${a.slug}`)
    return res
  } else {
    if (a.categorias.length && apply) {
      await prisma.diasLiturgicos.update({
        where: { id: dia.id },
        data: {
          categorias: JSON.stringify(a.categorias),
          ...(a.nomeLiturgicoCurto ? { nomeLiturgicoCurto: a.nomeLiturgicoCurto } : {}),
        },
      })
    } else if (a.nomeLiturgicoCurto && apply) {
      await prisma.diasLiturgicos.update({
        where: { id: dia.id },
        data: { nomeLiturgicoCurto: a.nomeLiturgicoCurto },
      })
    }
  }

  const chaves = new Set<string>()
  for (const i of a.itens) {
    const key = chaveItem(a.slug, i)
    chaves.add(key)
    const existente = await prisma.diaConteudo.findFirst({
      where: {
        diaSlug: a.slug,
        ciclo: i.ciclo,
        ferial: i.ferial,
        slot: i.slot,
        variante: i.variante,
        ordem: i.ordem,
        opcao: i.opcao,
        forma: i.forma,
        contextoTempo: i.contextoTempo,
      },
    })
    if (existente) {
      res.atualizados++
      if (apply) {
        await prisma.diaConteudo.update({
          where: { id: existente.id },
          data: {
            diaId: dia!.id,
            diaSlug: a.slug,
            tipo: i.tipo,
            uso: i.uso,
            referencia: i.referencia,
            titulo: i.titulo,
            refrao: i.refrao,
            texto: i.texto,
            textoLatim: i.textoLatim,
            fonte: i.fonte,
            fonteId: i.fonteId,
            observacao: i.observacao,
          },
        })
      }
    } else {
      res.criados++
      if (apply) {
        await prisma.diaConteudo.create({
          data: {
            diaId: dia!.id,
            diaSlug: a.slug,
            slot: i.slot,
            tipo: i.tipo,
            ordem: i.ordem,
            opcao: i.opcao,
            variante: i.variante,
            uso: i.uso,
            forma: i.forma,
            contextoTempo: i.contextoTempo,
            ciclo: i.ciclo,
            ferial: i.ferial,
            referencia: i.referencia,
            titulo: i.titulo,
            refrao: i.refrao,
            texto: i.texto,
            textoLatim: i.textoLatim,
            fonte: i.fonte,
            fonteId: i.fonteId,
            observacao: i.observacao,
          },
        })
      }
    }
  }

  if (prune && apply) {
    const atuais = await prisma.diaConteudo.findMany({ where: { diaSlug: a.slug }, select: { id: true, ciclo: true, ferial: true, slot: true, variante: true, ordem: true, opcao: true, forma: true, contextoTempo: true } })
    for (const at of atuais) {
      const k = chaveItem(a.slug, { ...at, tipo: '', uso: '', referencia: null, titulo: null, refrao: null, texto: null, textoLatim: null, fonte: null, fonteId: null, observacao: null })
      if (!chaves.has(k)) {
        await prisma.diaConteudo.delete({ where: { id: at.id } })
        res.removidos++
      }
    }
  }

  return res
}

async function main() {
  const dir = resolve(arg('dir') || 'data/liturgia/conteudo')
  const apply = has('apply')
  const prune = has('prune')
  const only = (arg('only') || '').split(',').map((s) => s.trim()).filter(Boolean)

  const arquivos = carregarDiretorio(dir).filter((a) => {
    if (!only.length) return true
    return a.tipo === 'comum' || only.includes(a.slug)
  })

  if (apply) {
    const dbUrl = process.env.DATABASE_URL || 'file:./data/liturgy.db'
    const dbPath = dbUrl.replace(/^file:/, '')
    if (existsSync(dbPath)) {
      const backup = `${dbPath}.bak-pre-conteudo-${new Date().toISOString().replace(/[:.]/g, '-')}`
      copyFileSync(dbPath, backup)
      console.log(`Backup: ${backup}`)
    }
  }

  const resultados: any[] = []
  for (const a of arquivos) {
    try {
      resultados.push(await importarArquivo(a, apply, prune))
    } catch (e: any) {
      resultados.push({ slug: a.slug, tipo: a.tipo, erros: [e?.message || String(e)] })
    }
  }

  // Mídia paralela (fora do DiaConteudo); só grava em apply.
  if (apply) {
    const midiaDir = resolve('data/liturgia/midia')
    mkdirSync(midiaDir, { recursive: true })
    for (const a of arquivos) {
      if (!a.midia.length) continue
      writeFileSync(join(midiaDir, `${a.slug}.json`), JSON.stringify({ diaSlug: a.slug, nome: a.nome, itens: a.midia }, null, 2))
    }
  }

  const resumo = {
    modo: apply ? 'apply' : 'dry-run',
    dir,
    only: only.length ? only : 'todos',
    arquivos: arquivos.length,
    criados: resultados.reduce((n, r) => n + (r.criados || 0), 0),
    atualizados: resultados.reduce((n, r) => n + (r.atualizados || 0), 0),
    removidos: resultados.reduce((n, r) => n + (r.removidos || 0), 0),
    erros: resultados.flatMap((r) => (r.erros || []).map((e: string) => `${r.slug}: ${e}`)),
    midiaArquivos: arquivos.filter((a) => a.midia.length).length,
    resultados,
  }
  writeFileSync(join(dir, 'ultimo-relatorio-importacao.json'), JSON.stringify(resumo, null, 2))
  console.log(JSON.stringify(resumo, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
