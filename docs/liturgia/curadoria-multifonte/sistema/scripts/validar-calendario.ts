/**
 * Valida o calendário gerado (lazy) contra o dataset canônico para 2025–2029.
 *
 * Uso (no container):
 *   npx tsx scripts/validar-calendario.ts
 *
 * Para cada ano:
 *   1. Apaga e regenera `Calendario` (garante o estado atual do motor/dataset).
 *   2. Confere que cada dia canônico aparece na data esperada (fixos na data fixa,
 *      móveis na data calculada, transferidas no domingo de destino).
 */
import { PrismaClient } from '@prisma/client'
import { DIAS } from '../prisma/referencia-dias-liturgicos'
import { gerarCalendarioAno, mapSlugsPorData, calcularDatasLiturgicas, calcularDestinoSolenidade } from '../server/utils/liturgical-calendar'

const prisma = new PrismaClient()
const ANOS = [2024, 2025, 2026, 2027, 2028, 2029, 2030]

const MOVEIS = new Set(DIAS.filter((d) => d.tipo === 'movel').map((d) => d.slug))

async function main() {
  let erros = 0

  for (const ano of ANOS) {
    await prisma.calendario.deleteMany({ where: { ano } })
    await gerarCalendarioAno(ano)

    const datas = calcularDatasLiturgicas(ano)
    const mapa = mapSlugsPorData(ano)
    const dataPorSlug = new Map<string, string>()
    for (const [data, slug] of mapa.entries()) dataPorSlug.set(slug, data)

    const entradas = await prisma.calendario.findMany({
      where: { ano },
      select: { data: true, diaLiturgico: { select: { slug: true } } },
    })
    const presentes = new Set(entradas.map((e) => `${e.data}|${e.diaLiturgico.slug}`))

    let faltando = 0
    for (const dia of DIAS) {
      let esperada: string | null = null
      if (MOVEIS.has(dia.slug)) {
        esperada = dataPorSlug.get(dia.slug) ?? null
      } else if (dia.dataFixa) {
        if (dia.ordemDestaque >= 70) {
          const [mm, dd] = dia.dataFixa.split('-').map(Number)
          const destino = calcularDestinoSolenidade(new Date(Date.UTC(ano, mm - 1, dd, 12)), datas, dia.dataFixa)
          esperada = destino || `${ano}-${dia.dataFixa}`
        } else {
          esperada = `${ano}-${dia.dataFixa}`
        }
      }
      if (!esperada) continue
      if (!presentes.has(`${esperada}|${dia.slug}`)) {
        faltando++
        if (faltando <= 15) console.log(`  ❌ ${ano}: ${dia.slug} ausente em ${esperada}`)
      }
    }

    const totalAssoc = entradas.length
    const domingos = await prisma.calendario.count({
      where: { ano, data: { in: diasDomingo(ano) } },
    })
    console.log(`📅 ${ano}: ${totalAssoc} associações; ${faltando} canônicos faltando; ${domingos} em domingos.`)
    erros += faltando
  }

  if (erros) {
    console.error(`\n❌ ${erros} divergência(s) encontrada(s).`)
    process.exit(1)
  }
  console.log('\n✅ Calendário 2025–2029 confere com o dataset canônico.')
}

function diasDomingo(ano: number): string[] {
  const out: string[] = []
  for (let d = new Date(Date.UTC(ano, 0, 1, 12)); d.getUTCFullYear() === ano; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0) out.push(d.toISOString().slice(0, 10))
  }
  return out
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
