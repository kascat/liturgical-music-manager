/**
 * Marca como **"Genérico para os tempos"** (todos os tempos) os cantos cujo
 * momento inclui **Glória** ou **Creio**.
 *
 * Motivo: a regra de exibição (`server/utils/regras-cantos-dia.ts`) usa o
 * `genericoTempos` como *gate de candidatura*; o *gate litúrgico*
 * (domingo/festa/solenidade) é aplicado no código. Assim o Glória/Creio vira
 * candidato em **qualquer** tempo (inclusive Advento/Quaresma) e o helper decide
 * se aparece na lista do dia.
 *
 * Idempotente e não-destrutivo (mescla com os tempos já marcados). Manual —
 * rodar após o deploy, junto de `db:sync` e `db:inferir-grau`:
 *   npm run db:generico-gloria-creio
 */
import { PrismaClient } from '@prisma/client'
import { TEMPOS } from '../constants/liturgia'

const prisma = new PrismaClient()
const TODOS_TEMPOS = TEMPOS.map((t) => t.valor)

function parseArray(json: string | null | undefined): string[] {
  if (!json) return []
  try {
    const v = JSON.parse(json)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

async function main() {
  const cantos = await prisma.canto.findMany({
    where: {
      OR: [
        { momentos: { contains: '"Glória"' } },
        { momentos: { contains: '"Creio"' } },
      ],
    },
    select: { id: true, nome: true, momentos: true, genericoTempos: true },
  })

  let atualizados = 0

  for (const c of cantos) {
    const atual = parseArray(c.genericoTempos)
    const jaTemTodos = TODOS_TEMPOS.every((t) => atual.includes(t))
    if (jaTemTodos) continue

    const novo = Array.from(new Set([...atual, ...TODOS_TEMPOS]))
    await prisma.canto.update({
      where: { id: c.id },
      data: { genericoTempos: JSON.stringify(novo) },
    })
    atualizados++
  }

  console.log(`✅ ${atualizados} canto(s) atualizado(s) (de ${cantos.length} com Glória/Creio).`)
  console.log(`   Tempos aplicados: ${TODOS_TEMPOS.join(', ')}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
