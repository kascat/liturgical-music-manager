import { PrismaClient } from '@prisma/client'
import { upsertDiasReferencia } from './upsert-dias-referencia'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Verificando seed...')

  const totalDias = await prisma.diasLiturgicos.count()
  if (totalDias === 0) {
    console.log('🌱 Banco vazio — criando dias litúrgicos a partir do dataset canônico...')
  } else {
    console.log(`✅ Seed já executado (${totalDias} dias encontrados). Sincronizando...`)
  }

  // O dataset canônico (`docs/liturgia/dias-liturgicos.csv` → referência TS) cria/atualiza
  // semanas e dias (fixos, móveis e estruturais). Idempotente e não-destrutivo.
  const r = await upsertDiasReferencia(prisma)
  console.log(`  Dias — criados: ${r.criados}, atualizados: ${r.atualizados}, inalterados: ${r.inalterados}`)

  console.log('✅ Seed concluído com sucesso!')
  console.log('\n📊 Resumo:')
  console.log(`  Semanas: ${await prisma.semanasLiturgicas.count()}`)
  console.log(`  Dias litúrgicos: ${await prisma.diasLiturgicos.count()}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
