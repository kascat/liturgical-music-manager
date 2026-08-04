/**
 * Sincroniza os dias litúrgicos com a referência canônica
 * (`prisma/referencia-dias-liturgicos.ts` — espelho de
 * `docs/calendario-liturgico-brasil.md`).
 *
 * NÃO-DESTRUTIVO: nunca deleta registros (preserva vínculos de `CantoDia`).
 * A lógica de upsert fica em `prisma/upsert-dias-referencia.ts` (compartilhada
 * com o seed).
 *
 * Como rodar (no container):
 *   npm run db:sync
 */
import { PrismaClient } from '@prisma/client'
import { upsertDiasFixos, upsertDiasMoveis } from '../prisma/upsert-dias-referencia'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Sincronizando dias litúrgicos com a referência canônica...')
  const fixos = await upsertDiasFixos(prisma)
  const moveis = await upsertDiasMoveis(prisma)
  console.log(`✅ Concluído:
  Fixos  — criados: ${fixos.criados}, atualizados: ${fixos.atualizados}
  Móveis — criados: ${moveis.criados}, atualizados: ${moveis.atualizados}
  Total dias litúrgicos: ${await prisma.diasLiturgicos.count()}`)
  console.log('\n⚠️ Nenhum registro foi removido (vínculos de cantos preservados).')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
