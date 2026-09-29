/**
 * Normalização das semanas litúrgicas no banco.
 *
 * Com as semanas agora sendo **constantes** (`constants/liturgia.ts`) e os vínculos
 * em `DiasLiturgicos.semanaSlug` (string) e `Canto.semanas` (array JSON de slugs),
 * este script:
 *
 *   1. Valida/limpa `DiasLiturgicos.semanaSlug` — descarta valores que não sejam
 *      um slug conhecido (deixa `null`).
 *   2. Valida/limpa `Canto.semanas` — faz parse tolerante do JSON, remove slugs
 *      desconhecidos, remove duplicados e regrava em ordem canônica.
 *
 * É **idempotente** e **não-destrutivo** (só corrige valores inválidos; não mexe em
 * `CantoDia`/links). Roda no entrypoint do container (`docker-entrypoint.sh`) após
 * `prisma migrate deploy`, e também pode ser chamado manualmente:
 *
 *   npm run db:normalizar-semanas
 */
import { PrismaClient } from '@prisma/client'
import { SEMANAS, SEMANA_LABELS } from '../constants/liturgia'

const prisma = new PrismaClient()

const ORDEM_SLUG = new Map(SEMANAS.map((s, i) => [s.slug, i]))

function parseArray(json: string | null | undefined): string[] {
  if (!json) return []
  try {
    const v = JSON.parse(json)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function normalizarSemanas(valor: string | null | undefined): string {
  const slugs = parseArray(valor)
    .filter((s) => typeof s === 'string' && s in SEMANA_LABELS)
    .filter((s, i, arr) => arr.indexOf(s) === i)
    .sort((a, b) => (ORDEM_SLUG.get(a) ?? 0) - (ORDEM_SLUG.get(b) ?? 0))
  return JSON.stringify(slugs)
}

async function main() {
  console.log('🔎 Normalizando semanas litúrgicas...')

  // ── 1) Dias: `semanaSlug` válido ou nulo ─────────────────────────────────────
  const dias = await prisma.diasLiturgicos.findMany({
    where: { semanaSlug: { not: null } },
    select: { id: true, semanaSlug: true },
  })
  let diasCorrigidos = 0
  for (const d of dias) {
    if (d.semanaSlug && !(d.semanaSlug in SEMANA_LABELS)) {
      await prisma.diasLiturgicos.update({ where: { id: d.id }, data: { semanaSlug: null } })
      diasCorrigidos++
      console.log(`  ⚠️  Dia ${d.id}: semanaSlug inválido "${d.semanaSlug}" → null`)
    }
  }

  // ── 2) Cantos: `semanas` em JSON canônico ────────────────────────────────────
  const cantos = await prisma.canto.findMany({ select: { id: true, semanas: true } })
  let cantosCorrigidos = 0
  for (const c of cantos) {
    const normalizado = normalizarSemanas(c.semanas)
    if (normalizado !== c.semanas) {
      await prisma.canto.update({ where: { id: c.id }, data: { semanas: normalizado } })
      cantosCorrigidos++
      console.log(`  ⚠️  Canto ${c.id}: semanas "${c.semanas}" → ${normalizado}`)
    }
  }

  console.log('✅ Normalização concluída.')
  console.log(`   Dias corrigidos: ${diasCorrigidos}`)
  console.log(`   Cantos corrigidos: ${cantosCorrigidos}`)
}

main()
  .catch((e) => {
    console.error('❌ Erro na normalização das semanas:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
