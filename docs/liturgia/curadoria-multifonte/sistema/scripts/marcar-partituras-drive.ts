/**
 * Marca em massa as partituras do Google Drive para exibição (embed).
 *
 * Percorre todos os links do tipo `Partitura`, e os que apontam para o Google
 * Drive recebem `exibirPartitura = true` (para aparecerem no modo Partitura).
 *
 * - Idempotente: não altera quem já está marcado e nunca deleta nada.
 * - Não-Drive (PDF direto, outros hosts) são ignorados (podem ser marcados
 *   manualmente no cadastro).
 *
 * Como rodar (no container):
 *   npm run db:marcar-partituras
 */
import { PrismaClient } from '@prisma/client'
import { extrairDriveId } from '../utils/media'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Marcando partituras do Google Drive para exibição...')

  const links = await prisma.link.findMany({ where: { tipo: 'Partitura' } })

  let marcados = 0
  let jaMarcados = 0
  let ignorados = 0

  for (const link of links) {
    if (!extrairDriveId(link.url)) {
      ignorados++
      continue
    }
    if (link.exibirPartitura) {
      jaMarcados++
      continue
    }
    await prisma.link.update({
      where: { id: link.id },
      data: { exibirPartitura: true },
    })
    marcados++
  }

  console.log(`✅ Concluído:
  Marcadas agora        : ${marcados}
  Já marcadas           : ${jaMarcados}
  Ignoradas (não-Drive) : ${ignorados}
  Total de partituras   : ${links.length}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
