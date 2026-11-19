/**
 * Sincroniza os dias litúrgicos com o dataset canônico
 * (`docs/liturgia/dias-liturgicos.csv` → `prisma/referencia-dias-liturgicos.ts`).
 *
 * NÃO-DESTRUTIVO: nunca deleta registros (preserva vínculos de `CantoDia`).
 * O upsert é por `slug` (chave estável). A lógica fica em
 * `prisma/upsert-dias-referencia.ts` (compartilhada com o seed).
 *
 * Como rodar (no container):
 *   npm run db:sync
 */
import { PrismaClient } from '@prisma/client'
import { upsertDiasReferencia } from '../prisma/upsert-dias-referencia'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Sincronizando dias litúrgicos com o dataset canônico...')
  const r = await upsertDiasReferencia(prisma)
  console.log(`✅ Concluído:
  Dias — criados: ${r.criados}, atualizados: ${r.atualizados}, inalterados: ${r.inalterados}
  Total dias litúrgicos: ${await prisma.diasLiturgicos.count()}`)
  console.log('\n⚠️ Nenhum registro foi removido (vínculos de cantos preservados).')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
