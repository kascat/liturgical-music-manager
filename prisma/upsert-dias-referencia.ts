/**
 * Upsert dos dias litúrgicos a partir da referência canônica
 * (`prisma/referencia-dias-liturgicos.ts`, gerada de
 * `docs/liturgia/dias-liturgicos.csv`). Usado pelo `prisma/seed.ts` e pelo
 * `scripts/sync-dias-liturgicos.ts`.
 *
 * NÃO-DESTRUTIVO: nunca deleta registros (preserva vínculos de `CantoDia`).
 * - A chave de casamento é o `slug` (estável).
 * - **Cria** os dias fixos/móveis/estruturais que ainda não existem.
 * - **Atualiza** nome, tipo, grau, cor, tempo, dataFixa, semana (slug), diaSemana,
 *   ordemDestaque e regra dos existentes.
 * - As semanas são **constantes** (`constants/liturgia.ts`): aqui só derivamos o
 *   `semanaSlug` de `(semanaTempo, semanaNumero)`.
 */
import type { PrismaClient } from '@prisma/client'
import { semanaSlug as paraSemanaSlug } from '../constants/liturgia'
import { DIAS, type DiaRef } from './referencia-dias-liturgicos'

export interface ResultadoUpsert {
  criados: number
  atualizados: number
  inalterados: number
}

function campos(ref: DiaRef) {
  return {
    slug: ref.slug,
    tipo: ref.tipo,
    nome: ref.nome,
    grau: ref.grau,
    cor: ref.cor,
    tempo: ref.tempo,
    dataFixa: ref.dataFixa,
    regra: ref.regra,
    ordemDestaque: ref.ordemDestaque,
    semanaSlug: ref.semanaTempo && ref.semanaNumero != null
      ? paraSemanaSlug(ref.semanaTempo, ref.semanaNumero)
      : null,
    diaSemana: ref.diaSemana,
  }
}

function mudou(antigo: any, novo: ReturnType<typeof campos>): boolean {
  return (Object.keys(novo) as Array<keyof ReturnType<typeof campos>>).some((k) => antigo[k] !== novo[k])
}

export async function upsertDiasReferencia(prisma: PrismaClient): Promise<ResultadoUpsert> {
  let criados = 0
  let atualizados = 0
  let inalterados = 0

  for (const ref of DIAS) {
    const data = campos(ref)
    const alvo = await prisma.diasLiturgicos.findUnique({ where: { slug: ref.slug } })

    if (alvo) {
      if (mudou(alvo, data)) {
        await prisma.diasLiturgicos.update({ where: { id: alvo.id }, data })
        atualizados++
      } else {
        inalterados++
      }
    } else {
      await prisma.diasLiturgicos.create({ data })
      criados++
    }
  }

  return { criados, atualizados, inalterados }
}
