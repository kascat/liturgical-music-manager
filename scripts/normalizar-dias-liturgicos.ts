/**
 * Normalização/reconciliação dos dias litúrgicos do banco existente.
 *
 * Etapas (rode no container, com backup prévio do `data/liturgy.db`):
 *   1. Casa cada `DiasLiturgicos` legado com o dataset canônico
 *      (`dataFixa` → `identificador` legado → `semana+tempo+diaSemana` → nome)
 *      e preenche o `slug`.
 *   2. Roda o upsert canônico (por slug): atualiza os casados e cria os faltantes.
 *   3. Remapeia `CantoDia` dos dias legados sem correspondência para o dia canônico
 *      equivalente (quando inequívoco) e remove os legados sem vínculos.
 *   4. Gera o relatório `docs/liturgia/reconciliacao-cantos.md`.
 *
 * NÃO-DESTRUTIVO para vínculos: dias legados com `CantoDia` que não puderem ser
 * remapeados são **mantidos** e listados para revisão manual.
 *
 * Como rodar:
 *   cp data/liturgy.db data/liturgy.db.bak-...   # obrigatório
 *   npx tsx scripts/normalizar-dias-liturgicos.ts
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { PrismaClient } from '@prisma/client'
import { DIAS, type DiaRef } from '../prisma/referencia-dias-liturgicos'
import { upsertDiasReferencia } from '../prisma/upsert-dias-referencia'

const prisma = new PrismaClient()

// Identificadores legados (coluna `identificador` removida) → slug canônico.
const IDENT_LEGADO: Record<string, string> = {
  SAGRADA_FAMILIA: 'sagrada-familia',
  EPIFANIA: 'epifania',
  BATISMO_DO_SENHOR: 'batismo-do-senhor',
  QUARTA_CINZAS: 'quarta-feira-de-cinzas',
  DOMINGO_RAMOS: 'domingo-de-ramos',
  PASCOA: 'pascoa',
  ASCENSAO: 'ascensao',
  PENTECOSTES: 'pentecostes',
  SANTISSIMA_TRINDADE: 'santissima-trindade',
  CORPUS_CHRISTI: 'corpus-christi',
  SAGRADO_CORACAO: 'sagrado-coracao',
  IMACULADO_CORACAO_MARIA: 'imaculado-coracao',
  CRISTO_REI: 'cristo-rei',
  MAE_DA_IGREJA: 'mae-da-igreja',
  MAE_DE_DEUS: 'santa-maria-mae-de-deus',
  SAO_PEDRO_E_SAO_PAULO: 'santos-pedro-e-sao-paulo',
  ASSUNCAO: 'assuncao',
  TODOS_OS_SANTOS: 'todos-os-santos',
}

// Aliases por nome normalizado — usado quando o dia legado NÃO tem `identificador`
// (bancos antigos) e o nome não casa exatamente com o canônico (ex.: "Pentecostes"
// vs "Domingo de Pentecostes"; "Corpus Christi — ..." vs "Santíssimo Corpo e Sangue de Cristo").
const ALIAS_MOVEL: Record<string, string> = {
  'batismo do senhor': 'batismo-do-senhor',
  'ascensao do senhor': 'ascensao',
  pentecostes: 'pentecostes',
  'domingo de pentecostes': 'pentecostes',
  'corpus christi': 'corpus-christi',
  'santissimo corpo e sangue de cristo': 'corpus-christi',
  'sagrado coracao de jesus': 'sagrado-coracao',
  'imaculado coracao de maria': 'imaculado-coracao',
  'imaculado coracao da virgem santa maria': 'imaculado-coracao',
  'santissima trindade': 'santissima-trindade',
  'cristo rei': 'cristo-rei',
  'cristo rei do universo': 'cristo-rei',
  'nosso senhor jesus cristo': 'cristo-rei',
  'mae da igreja': 'mae-da-igreja',
  'bem-aventurada virgem maria': 'mae-da-igreja',
  'santa maria mae de deus': 'santa-maria-mae-de-deus',
  'maria mae de deus': 'santa-maria-mae-de-deus',
  'epifania do senhor': 'epifania',
  'sagrada familia': 'sagrada-familia',
  'quarta-feira de cinzas': 'quarta-feira-de-cinzas',
  'domingo de ramos': 'domingo-de-ramos',
  pascoa: 'pascoa',
  'domingo de pascoa': 'pascoa',
  'domingo de pascoa da ressurreicao do senhor': 'pascoa',
  'assuncao de nossa senhora': 'assuncao',
  'todos os santos': 'todos-os-santos',
  'santos pedro e paulo': 'santos-pedro-e-sao-paulo',
  'sao pedro e sao paulo': 'santos-pedro-e-sao-paulo',
}

/** Chave tolerante de nome (sem acento, antes do 1º "," ou "—"). */
function chave(nome: string): string {
  return nome
    .split('—')[0]
    .split(',')[0]
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function casarPorChave(nome: string, candidatos: DiaRef[]): DiaRef | null {
  if (candidatos.length === 1) return candidatos[0]
  const k = chave(nome)
  const exatos = candidatos.filter((c) => chave(c.nome) === k)
  return exatos.length === 1 ? exatos[0] : null
}

async function main() {
  console.log('🔎 Iniciando reconciliação dos dias litúrgicos...')

  const canonBySlug = new Map(DIAS.map((d) => [d.slug, d]))
  const canonByDataFixa = new Map<string, DiaRef[]>()
  const canonByEstrutura = new Map<string, DiaRef>()
  const canonByAvulso = new Map<string, DiaRef>()
  const canonByChave = new Map<string, DiaRef[]>()
  for (const d of DIAS) {
    if (d.dataFixa) {
      if (!canonByDataFixa.has(d.dataFixa)) canonByDataFixa.set(d.dataFixa, [])
      canonByDataFixa.get(d.dataFixa)!.push(d)
    }
    if (d.semanaTempo && d.semanaNumero != null && d.diaSemana != null) {
      canonByEstrutura.set(`${d.semanaTempo}-${d.semanaNumero}-${d.diaSemana}`, d)
    }
    if (d.tempo && d.semanaTempo == null && d.diaSemana != null) {
      canonByAvulso.set(`${d.tempo}-${d.diaSemana}`, d)
    }
    const k = chave(d.nome)
    if (!canonByChave.has(k)) canonByChave.set(k, [])
    canonByChave.get(k)!.push(d)
  }

  const semanas = await prisma.semanasLiturgicas.findMany()
  const semanaById = new Map(semanas.map((s) => [s.id, s]))

  // Lê os dias via SQL cru: assim funciona tanto antes quanto depois das migrations
  // (o cliente Prisma gerado do schema final não expõe `identificador`; e `slug`
  // pode ser nulo na fase 1).
  const colunas = await prisma.$queryRawUnsafe<Array<{ name: string }>>('PRAGMA table_info(DiasLiturgicos)')
  const temIdent = colunas.some((c) => c.name === 'identificador')
  const temSlug = colunas.some((c) => c.name === 'slug')
  const temTipo = colunas.some((c) => c.name === 'tipo')
  const selecao = [
    'id', 'nome', 'dataFixa', 'semanaId', 'diaSemana', 'tempo',
    temSlug ? 'slug' : 'NULL AS slug',
    temIdent ? 'identificador' : 'NULL AS identificador',
    temTipo ? 'tipo' : 'NULL AS tipo',
  ].join(', ')
  const dias = await prisma.$queryRawUnsafe<Array<{
    id: number; nome: string; dataFixa: string | null; semanaId: number | null
    diaSemana: number | null; tempo: string | null; slug: string | null
    identificador: string | null; tipo: string | null
  }>>(`SELECT ${selecao} FROM DiasLiturgicos ORDER BY id`)
  console.log(`  ${dias.length} dias no banco; ${DIAS.length} no dataset canônico.`)

  // ── 1) Casamento + atribuição de slug ──────────────────────────────────────
  const slugAtribuido = new Map<string, number>() // slug → diaId
  const legadoMap = new Map<number, DiaRef>()      // diaId legado → canonical
  const legados: Array<{ id: number; nome: string; motivo: string }> = []

  for (const diaRaw of dias) {
    const dia = {
      id: Number(diaRaw.id),
      nome: diaRaw.nome,
      dataFixa: diaRaw.dataFixa,
      semanaId: diaRaw.semanaId != null ? Number(diaRaw.semanaId) : null,
      diaSemana: diaRaw.diaSemana != null ? Number(diaRaw.diaSemana) : null,
      tempo: diaRaw.tempo,
      slug: diaRaw.slug,
      identificador: diaRaw.identificador,
    }

    if (dia.slug && canonBySlug.has(dia.slug)) {
      slugAtribuido.set(dia.slug, dia.id)
      legadoMap.set(dia.id, canonBySlug.get(dia.slug)!)
      continue
    }

    let match: DiaRef | null = null
    if (dia.identificador) match = canonBySlug.get(IDENT_LEGADO[dia.identificador]) ?? null
    if (!match && dia.dataFixa) {
      match = casarPorChave(dia.nome, canonByDataFixa.get(dia.dataFixa) || [])
    }
    if (!match && dia.semanaId != null) {
      const sem = semanaById.get(dia.semanaId)
      if (sem) match = canonByEstrutura.get(`${sem.tempo}-${sem.numero}-${dia.diaSemana}`) ?? null
    }
    if (!match && dia.semanaId == null && dia.diaSemana != null && dia.tempo) {
      match = canonByAvulso.get(`${dia.tempo}-${dia.diaSemana}`) ?? null
    }
    if (!match) {
      const candidatos = canonByChave.get(chave(dia.nome)) || []
      if (candidatos.length === 1) match = candidatos[0]
    }
    // Aliases de móveis por nome (bancos sem `identificador`).
    if (!match) match = canonBySlug.get(ALIAS_MOVEL[chave(dia.nome)]) ?? null

    if (match && !slugAtribuido.has(match.slug)) {
      await prisma.diasLiturgicos.update({ where: { id: dia.id }, data: { slug: match.slug } })
      slugAtribuido.set(match.slug, dia.id)
      legadoMap.set(dia.id, match)
    } else {
      legados.push({
        id: dia.id,
        nome: dia.nome,
        motivo: match ? `slug já atribuído a outro dia (${match.slug})` : 'sem correspondência no dataset',
      })
    }
  }
  console.log(`  ${legadoMap.size} dias legados casados; ${legados.length} sem correspondência.`)

  // ── 2) Upsert canônico ─────────────────────────────────────────────────────
  const up = await upsertDiasReferencia(prisma)
  console.log(`  Upsert canônico — criados: ${up.criados}, atualizados: ${up.atualizados}, inalterados: ${up.inalterados}`)

  const canonRows = await prisma.$queryRawUnsafe<Array<{ id: number; slug: string }>>(
    'SELECT id, slug FROM DiasLiturgicos WHERE slug IS NOT NULL'
  )
  const idBySlug = new Map(canonRows.map((d) => [d.slug, Number(d.id)]))

  // ── 3) Remapeamento de CantoDia dos legados ─────────────────────────────────
  const remapeados: Array<{ cantoId: number; deId: number; paraId: number; de: string; para: string }> = []
  const manuais: Array<{ cantoId: number; diaId: number; dia: string; motivo: string }> = []
  const removidos: Array<{ id: number; nome: string; motivo: string }> = []
  const mantidos: Array<{ id: number; nome: string; motivo: string }> = []

  for (const legado of legados) {
    const vinculos = await prisma.cantoDia.findMany({ where: { diaId: legado.id } })

    let destino: { slug: string; id: number } | null = null
    const candidatos = canonByChave.get(chave(legado.nome)) || []
    const slugAlias = ALIAS_MOVEL[chave(legado.nome)]
    if (candidatos.length === 1) {
      // O upsert pode ter acabado de criar o canônico; busca o id por slug.
      destino = { slug: candidatos[0].slug, id: idBySlug.get(candidatos[0].slug)! }
    } else if (slugAlias) {
      destino = { slug: slugAlias, id: idBySlug.get(slugAlias)! }
    }

    if (!vinculos.length) {
      // Sem cantos: remove o legado (primeiro as referências de Calendario).
      await prisma.calendario.deleteMany({ where: { diaLiturgicoId: legado.id } })
      await prisma.diasLiturgicos.delete({ where: { id: legado.id } }).catch(() => {})
      removidos.push({ id: legado.id, nome: legado.nome, motivo: legado.motivo })
      continue
    }

    if (!destino || !destino.id) {
      for (const v of vinculos) {
        manuais.push({ cantoId: v.cantoId, diaId: legado.id, dia: legado.nome, motivo: 'sem destino canônico inequívoco' })
      }
      mantidos.push({ id: legado.id, nome: legado.nome, motivo: legado.motivo })
      continue
    }

    for (const v of vinculos) {
      await prisma.cantoDia.upsert({
        where: { cantoId_diaId: { cantoId: v.cantoId, diaId: destino.id } },
        update: { anos: v.anos },
        create: { cantoId: v.cantoId, diaId: destino.id, anos: v.anos },
      })
      await prisma.cantoDia.delete({ where: { cantoId_diaId: { cantoId: v.cantoId, diaId: legado.id } } })
      remapeados.push({ cantoId: v.cantoId, deId: legado.id, paraId: destino.id, de: legado.nome, para: canonBySlug.get(destino.slug)?.nome || destino.slug })
    }
    await prisma.calendario.deleteMany({ where: { diaLiturgicoId: legado.id } })
    await prisma.diasLiturgicos.delete({ where: { id: legado.id } }).catch(() => {})
    removidos.push({ id: legado.id, nome: legado.nome, motivo: legado.motivo })
  }

  // Um dia legado MANTIDO (com cantos) fica sem slug canônico; garante um slug de
  // fallback para a fase 2 (`slug NOT NULL`). Idempotente.
  await prisma.$executeRawUnsafe("UPDATE DiasLiturgicos SET slug = 'legado-' || id WHERE slug IS NULL")

  // ── 4) Relatório ───────────────────────────────────────────────────────────
  const totalDias = await prisma.diasLiturgicos.count()
  const totalCantoDia = await prisma.cantoDia.count()
  const semSlug = await prisma.$queryRawUnsafe<Array<{ n: bigint }>>('SELECT COUNT(*) AS n FROM DiasLiturgicos WHERE slug IS NULL').then((r) => Number(r[0].n))

  const L: string[] = []
  L.push('# Reconciliação dos dias litúrgicos e cantos')
  L.push('')
  L.push(`> Gerado por \`scripts/normalizar-dias-liturgicos.ts\` em ${new Date().toISOString()}.`)
  L.push('')
  L.push('## Resumo')
  L.push('')
  L.push(`- Dataset canônico: **${DIAS.length}** dias (slug).`)
  L.push(`- Banco final: **${totalDias}** dias litúrgicos; **${totalCantoDia}** vínculos \`CantoDia\`.`)
  L.push(`- Dias sem slug (legados mantidos para revisão): **${semSlug}**.`)
  L.push(`- Dias legados casados: **${legadoMap.size}**.`)
  L.push(`- Dias legados removidos: **${removidos.length}**.`)
  L.push(`- Dias legados mantidos: **${mantidos.length}**.`)
  L.push(`- \`CantoDia\` remapeados: **${remapeados.length}**.`)
  L.push(`- \`CantoDia\` pendentes de revisão manual: **${manuais.length}**.`)
  L.push('')

  L.push('## CantoDia remapeados')
  L.push('')
  if (!remapeados.length) L.push('_Nenhum._')
  else {
    L.push('| cantoId | de (diaId) | para (diaId) | origem | destino |')
    L.push('|---|---|---|---|---|')
    for (const r of remapeados) L.push(`| ${r.cantoId} | ${r.deId} | ${r.paraId} | ${r.de} | ${r.para} |`)
  }
  L.push('')

  L.push('## CantoDia pendentes de revisão manual')
  L.push('')
  if (!manuais.length) L.push('_Nenhum._')
  else {
    L.push('| cantoId | diaId (legado) | dia | motivo |')
    L.push('|---|---|---|---|')
    for (const m of manuais) L.push(`| ${m.cantoId} | ${m.diaId} | ${m.dia} | ${m.motivo} |`)
  }
  L.push('')

  L.push('## Dias legados removidos (sem vínculos)')
  L.push('')
  if (!removidos.length) L.push('_Nenhum._')
  else {
    L.push('| id | nome | motivo |')
    L.push('|---|---|---|')
    for (const d of removidos) L.push(`| ${d.id} | ${d.nome} | ${d.motivo} |`)
  }
  L.push('')

  L.push('## Dias legados mantidos (com vínculos não remapeados)')
  L.push('')
  if (!mantidos.length) L.push('_Nenhum._')
  else {
    L.push('| id | nome | motivo |')
    L.push('|---|---|---|')
    for (const d of mantidos) L.push(`| ${d.id} | ${d.nome} | ${d.motivo} |`)
  }
  L.push('')

  const OUT = resolve(process.cwd(), 'docs/liturgia/reconciliacao-cantos.md')
  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, L.join('\n') + '\n', 'utf8')

  console.log('✅ Reconciliação concluída.')
  console.log(`  Relatório: ${OUT}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
