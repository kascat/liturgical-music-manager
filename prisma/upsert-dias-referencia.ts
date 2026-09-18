/**
 * Upsert dos dias litúrgicos a partir da referência canônica
 * (`prisma/referencia-dias-liturgicos.ts`). Usado pelo `prisma/seed.ts` e pelo
 * `scripts/sync-dias-liturgicos.ts`.
 *
 * NÃO-DESTRUTIVO: nunca deleta registros (preserva vínculos de `CantoDia`).
 * - Cria os dias fixos/móveis que ainda não existem.
 * - Atualiza nome, tempo e prioridade dos que já existem (casamento por
 *   `dataFixa`/`identificador` + chave de busca no nome).
 * - Registros estruturais (Oitava, faixas do Natal, férias semanais) NÃO são
 *   alterados.
 */
import type { PrismaClient } from '@prisma/client'
import { DIAS_FIXOS, DIAS_MOVEIS, chaveBusca, nomeCompleto, prioridadeDoRef } from './referencia-dias-liturgicos'

// Nomes de registros estruturais que NÃO devem ser "absorvidos" por um dia
// canônico que caia na mesma dataFixa (ex.: Oitava do Natal, faixas do Natal).
function pareceEstrutural(nome: string): boolean {
  const n = nome.toLowerCase()
  return ['dia na oitava', 'semana do tempo comum', 'semana da quaresma', 'semana do advento', 'semana da páscoa', 'tempo do natal'].some((p) => n.includes(p))
}

export interface ResultadoUpsert {
  criados: number
  atualizados: number
}

export async function upsertDiasFixos(prisma: PrismaClient): Promise<ResultadoUpsert> {
  let criados = 0
  let atualizados = 0

  for (const f of DIAS_FIXOS) {
    const nome = nomeCompleto(f)
    const prioridade = prioridadeDoRef(f)
    const fixos = await prisma.diasLiturgicos.findMany({ where: { dataFixa: f.dataFixa } })

    let alvo = fixos.find((d) => d.nome === nome) || null
    if (!alvo) {
      const key = chaveBusca(f.nome)
      alvo = fixos.find((d) => chaveBusca(d.nome).includes(key)) || null
    }
    if (!alvo && fixos.length === 1 && !pareceEstrutural(fixos[0].nome)) {
      alvo = fixos[0]
    }

    const grau = f.grau ?? null
    const data = { nome, tempo: f.tempo, ordemDestaque: prioridade, grau }

    if (alvo) {
      if (alvo.nome !== nome || alvo.tempo !== f.tempo || alvo.ordemDestaque !== prioridade || alvo.grau !== grau) {
        await prisma.diasLiturgicos.update({ where: { id: alvo.id }, data })
        atualizados++
      }
    } else {
      await prisma.diasLiturgicos.create({ data: { ...data, dataFixa: f.dataFixa } })
      criados++
    }
  }

  return { criados, atualizados }
}

export async function upsertDiasMoveis(prisma: PrismaClient): Promise<ResultadoUpsert> {
  let criados = 0
  let atualizados = 0

  for (const m of DIAS_MOVEIS) {
    const nome = nomeCompleto(m)
    const prioridade = prioridadeDoRef(m)

    let alvo = await prisma.diasLiturgicos.findFirst({ where: { identificador: m.identificador } })
    if (!alvo) alvo = await prisma.diasLiturgicos.findFirst({ where: { nome } })

    if (!alvo) {
      const key = chaveBusca(m.nome)
      const candidatos = await prisma.diasLiturgicos.findMany({ where: { tempo: m.tempo } })
      alvo = candidatos.find((d) => chaveBusca(d.nome).includes(key) && !pareceEstrutural(d.nome)) || null
    }

    const grau = m.grau ?? null
    const data = { nome, tempo: m.tempo, ordemDestaque: prioridade, identificador: m.identificador, grau }

    if (alvo) {
      if (alvo.nome !== nome || alvo.tempo !== m.tempo || alvo.ordemDestaque !== prioridade || alvo.identificador !== m.identificador || alvo.grau !== grau) {
        await prisma.diasLiturgicos.update({ where: { id: alvo.id }, data })
        atualizados++
      }
    } else {
      await prisma.diasLiturgicos.create({ data: { ...data, dataFixa: null } })
      criados++
    }
  }

  return { criados, atualizados }
}
