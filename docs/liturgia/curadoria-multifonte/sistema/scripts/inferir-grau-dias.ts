/**
 * Infere o `grau` dos dias litúrgicos a partir do sufixo do nome
 * (ex.: "Transfiguração do Senhor, Festa" → "Festa").
 *
 * Preenche apenas os dias com `grau` nulo (não-destrutivo). Os dias cujo nome
 * não traz o sufixo de grau permanecem nulos e devem ser ajustados manualmente
 * no admin (`/admin/dias`).
 *
 * Como rodar (no container):
 *   npm run db:inferir-grau
 */
import { PrismaClient } from '@prisma/client'
import type { Grau } from '../prisma/referencia-dias-liturgicos'

const prisma = new PrismaClient()

// Ordem importa: checar o sufixo mais longo primeiro.
const SUFIXOS: Grau[] = ['Memória facultativa', 'Solenidade', 'Memória', 'Festa']

function inferirGrau(nome: string): Grau | null {
  const n = nome.trim()
  for (const grau of SUFIXOS) {
    if (n.endsWith(`, ${grau}`)) return grau
  }
  return null
}

async function main() {
  const dias = await prisma.diasLiturgicos.findMany({
    where: { grau: null },
    select: { id: true, nome: true },
    orderBy: { nome: 'asc' },
  })

  let atualizados = 0
  const naoIdentificados: string[] = []

  for (const dia of dias) {
    const grau = inferirGrau(dia.nome)
    if (grau) {
      await prisma.diasLiturgicos.update({ where: { id: dia.id }, data: { grau } })
      atualizados++
    } else {
      naoIdentificados.push(dia.nome)
    }
  }

  console.log(`✅ Grau inferido em ${atualizados} dia(s).`)
  console.log(`ℹ️  ${naoIdentificados.length} dia(s) sem sufixo de grau no nome (editar manualmente se necessário).`)
  if (naoIdentificados.length) {
    console.log('   Primeiros não identificados:')
    for (const nome of naoIdentificados.slice(0, 20)) console.log(`   - ${nome}`)
    if (naoIdentificados.length > 20) console.log(`   ... e mais ${naoIdentificados.length - 20}.`)
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
