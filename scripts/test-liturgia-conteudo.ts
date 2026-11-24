/**
 * Teste de fumaça do motor/resolver de conteúdo litúrgico.
 * Usa o banco local (data/liturgy.db) e os conteúdos de teste importados.
 *
 * Uso (container):
 *   npx tsx --tsconfig .nuxt/tsconfig.json scripts/test-liturgia-conteudo.ts
 */
import { PrismaClient } from '@prisma/client'
import { obterLiturgiaPorData } from '../server/utils/liturgia-resolver'

const prisma = new PrismaClient()
let falhas = 0
function check(nome: string, cond: boolean, detalhe = '') {
  console.log(`${cond ? 'OK ' : 'FALHA'} ${nome}${detalhe ? ` — ${detalhe}` : ''}`)
  if (!cond) falhas++
}

async function main() {
  const casos: { nome: string; data: string; dia: string; min: number; extra?: (m: any[]) => void }[] = [
    { nome: '33º Domingo do TC', data: '2026-11-15', dia: 'tc-s33-dom', min: 10 },
    { nome: 'Cristo Rei', data: '2026-11-22', dia: 'cristo-rei', min: 10 },
    {
      nome: 'Vigília Pascal',
      data: '2026-04-04',
      dia: 'quar-s6-sab',
      min: 30,
      extra: (m) => {
        const slots = new Set(m.map((i) => i.slot))
        for (const s of ['primeira_leitura','segunda_leitura','terceira_leitura','quarta_leitura','quinta_leitura','sexta_leitura','setima_leitura','epistola','evangelho']) {
          check(`Vigília tem ${s}`, slots.has(s))
        }
      },
    },
    { nome: 'Natal — Noite', data: '2026-12-24', dia: 'natal-noite', min: 10 },
    { nome: 'Natal — Dia', data: '2026-12-25', dia: 'natal-do-senhor', min: 10 },
    {
      nome: 'Santo Agostinho (Comum)',
      data: '2026-08-28',
      dia: 'santo-agostinho-bispo-e-doutor-da-igreja',
      min: 5,
      extra: (m) => check('Agostinho tem fallback de Comum', m.some((i) => i.origem === 'comum')),
    },
  ]

  for (const c of casos) {
    const out = await obterLiturgiaPorData(c.data, { dia: c.dia })
    check(`${c.nome}: itens`, out.mesclado.length >= c.min, `${out.mesclado.length} itens`)
    check(`${c.nome}: diaPrincipal`, out.diaPrincipal === c.dia, String(out.diaPrincipal))
    c.extra?.(out.mesclado as any[])
  }

  const o33 = await obterLiturgiaPorData('2026-11-15', { dia: 'tc-s33-dom' })
  check('33º: dimensão ciclo', o33.dimensoes.ciclo)
  check('33º: sem dimensão ferial', !o33.dimensoes.ferial)
  check('33º: tem texto latim em algum item', o33.mesclado.some((i) => i.textoLatim))

  const cecilia = await obterLiturgiaPorData('2026-11-22', { dia: 'santa-cecilia-virgem-e-martir' })
  check('Santa Cecília: itens', cecilia.mesclado.length > 0)
  check('Santa Cecília: leituras do dia principal', cecilia.mesclado.some((i) => i.origem === 'principal'))

  const ferial = await prisma.calendario.findFirst({
    where: { ano: 2026, diaLiturgico: { slug: 'tc-s15-qua' } },
    orderBy: { data: 'asc' },
  })
  if (ferial) {
    const out = await obterLiturgiaPorData(ferial.data, { dia: 'tc-s15-qua' })
    check('Féria tc-s15-qua: itens', out.mesclado.length > 0, `${out.mesclado.length} itens em ${ferial.data}`)
    check('Féria tc-s15-qua: herança do domingo', out.mesclado.some((i) => i.origem === 'domingo'))
    check('Féria tc-s15-qua: dimensão ferial', out.dimensoes.ferial)
    check('Féria tc-s15-qua: sem dimensão ciclo', !out.dimensoes.ciclo)
    check('Féria tc-s15-qua: não usa fallback do principal', !out.mesclado.some((i) => i.origem === 'principal'))
  } else {
    check('Féria tc-s15-qua: data encontrada', false)
  }

  const total = await prisma.diaConteudo.count()
  const comuns = await prisma.diasLiturgicos.count({ where: { tipo: 'comum' } })
  console.log(`\nDiaConteudo: ${total} itens · Comuns sintéticos: ${comuns}`)
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram')
  process.exitCode = falhas ? 1 : 0
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
