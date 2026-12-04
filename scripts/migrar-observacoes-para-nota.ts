/**
 * Migra as notas TÉCNICAS de importação de `Canto.observacoes` para `Canto.nota`.
 *
 * - `observacoes` = texto visível ao usuário final.
 * - `nota` = nota interna (IA/Admin), exibida só no admin.
 *
 * O importador antigo gravava o bloco `[auto AAAA-MM-DD] ...` em `observacoes`. Este script
 * move esses blocos para `nota`, preservando em `observacoes` apenas o texto que NÃO é
 * técnico. Blocos mistos (texto público + `[auto` no meio) NÃO são alterados: entram no
 * relatório para revisão manual.
 *
 * Uso (container):
 *   npx tsx scripts/migrar-observacoes-para-nota.ts [--posts=url1,url2] [--apply]
 *
 * Sem `--apply` é dry-run. Padrão: os 2 últimos posts (33º/Cristo Rei e 34ª semana).
 */
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function arg(name: string): string | undefined {
  const p = process.argv.find((a) => a.startsWith(`--${name}=`))
  return p?.split('=')[1]
}

const POSTS_PADRAO = [
  'https://www.instagram.com/p/DfezJKTFbpX/',
  'https://www.instagram.com/p/Dfw87bslTSD/',
]
const posts = (arg('posts') || POSTS_PADRAO.join(','))
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
const apply = process.argv.includes('--apply')

const AUTO = /^\[(auto|revis|normaliz)/i
const AUTO_EM_QUALQUER_LUGAR = /\[(auto|revis|normaliz)/i

async function main() {
  const cantos = await prisma.canto.findMany({
    where: {
      OR: posts.flatMap((url) => [
        { observacoes: { contains: url } },
        { nota: { contains: url } },
      ]),
    },
    select: { id: true, nome: true, observacoes: true, nota: true },
  })

  const resumo = {
    modo: apply ? 'apply' : 'dry-run',
    posts,
    cantos: cantos.length,
    migrados: 0,
    semBlocoTecnico: 0,
    mistos: [] as { id: number; nome: string }[],
    erros: [] as string[],
  }

  for (const c of cantos) {
    const blocos = (c.observacoes || '')
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean)

    const tecnicos = blocos.filter((b) => AUTO.test(b))
    const mistos = blocos.filter((b) => AUTO_EM_QUALQUER_LUGAR.test(b) && !AUTO.test(b))
    const publicos = blocos.filter((b) => !AUTO_EM_QUALQUER_LUGAR.test(b))

    if (mistos.length) {
      resumo.mistos.push({ id: c.id, nome: c.nome })
    }
    if (!tecnicos.length) {
      resumo.semBlocoTecnico++
      continue
    }

    const notaAtual = c.nota || ''
    const novos = tecnicos.filter((t) => !notaAtual.includes(t))
    const novaNota = [notaAtual, ...novos].filter(Boolean).join('\n\n') || null
    const novaObs = publicos.join('\n\n') || null

    resumo.migrados++
    console.log(
      `#${c.id} ${c.nome} — técnicos: ${tecnicos.length}, públicos: ${publicos.length}, mistos: ${mistos.length}`
    )

    if (apply) {
      try {
        await prisma.canto.update({
          where: { id: c.id },
          data: { nota: novaNota, observacoes: novaObs },
        })
      } catch (e: any) {
        resumo.erros.push(`#${c.id}: ${e?.message || String(e)}`)
      }
    }
  }

  console.log(JSON.stringify(resumo, null, 2))
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
