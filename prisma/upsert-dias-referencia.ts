/**
 * Upsert dos dias litúrgicos a partir da referência canônica
 * (`prisma/referencia-dias-liturgicos.ts`, gerada de
 * `docs/liturgia/dias-liturgicos.csv`). Usado pelo `prisma/seed.ts` e pelo
 * `scripts/sync-dias-liturgicos.ts`.
 *
 * NÃO-DESTRUTIVO: nunca deleta registros (preserva vínculos de `CantoDia`).
 * - A chave de casamento é o `slug` (estável).
 * - **Cria** os dias fixos/móveis/estruturais que ainda não existem.
 * - **Atualiza** nome, tipo, grau, cor, tempo, dataFixa, semana, diaSemana,
 *   ordemDestaque e regra dos existentes.
 * - Garante as `SemanasLiturgicas` necessárias (find-or-create) para os dias
 *   estruturais.
 */
import type { PrismaClient } from '@prisma/client'
import { DIAS, type DiaRef } from './referencia-dias-liturgicos'

export interface ResultadoUpsert {
  criados: number
  atualizados: number
  inalterados: number
}

// Nome canônico das semanas litúrgicas por tempo/número.
function nomeSemanaEstutural(tempo: string, numero: number): string {
  if (tempo === 'natal') {
    return numero === 2 ? 'Tempo do Natal depois da Epifania' : 'Tempo do Natal antes da Epifania'
  }
  const nomes: Record<string, string> = {
    advento: 'Semana do Advento',
    quaresma: 'Semana da Quaresma',
    pascal: 'Semana da Páscoa',
    tempo_comum: 'Semana do Tempo Comum',
  }
  return `${numero}ª ${nomes[tempo] || 'Semana'}`
}

async function garantirSemana(
  prisma: PrismaClient,
  cache: Map<string, number>,
  tempo: string,
  numero: number
): Promise<number> {
  const chave = `${tempo}-${numero}`
  if (cache.has(chave)) return cache.get(chave)!
  const existing = await prisma.semanasLiturgicas.findFirst({ where: { tempo, numero } })
  if (existing) {
    cache.set(chave, existing.id)
    return existing.id
  }
  const criada = await prisma.semanasLiturgicas.create({
    data: { nome: nomeSemanaEstutural(tempo, numero), numero, tempo },
  })
  cache.set(chave, criada.id)
  return criada.id
}

function campos(ref: DiaRef, semanaId: number | null) {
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
    semanaId,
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

  const cacheSemanas = new Map<string, number>()

  for (const ref of DIAS) {
    const semanaId = ref.semanaTempo && ref.semanaNumero != null
      ? await garantirSemana(prisma, cacheSemanas, ref.semanaTempo, ref.semanaNumero)
      : null

    const data = campos(ref, semanaId)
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
