import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

const TIPOS = new Set([
  'leitura', 'salmo', 'canto', 'evangelho', 'aclamacao', 'sequencia', 'oracao',
  'antifona_entrada', 'antifona_ofertorio', 'antifona_comunhao',
  'coleta', 'sobre_oferendas', 'apos_comunhao', 'extra',
])
const CICLOS = new Set(['*', 'A', 'B', 'C'])
const FERIAIS = new Set(['*', 'I', 'II'])

export default defineEventHandler(async (event) => {
  const method = event.method
  const query = getQuery(event)

  // ── Leitura: itens de conteúdo de um dia ──
  if (method === 'GET') {
    const diaId = Number(query.diaId)
    if (!diaId) throw createError({ statusCode: 400, statusMessage: 'diaId é obrigatório.' })
    const dia = await prisma.diasLiturgicos.findUnique({
      where: { id: diaId },
      select: { id: true, slug: true, nome: true, diaSemana: true, grau: true, tipo: true, semanaSlug: true, ordemDestaque: true },
    })
    if (!dia) throw createError({ statusCode: 404, statusMessage: 'Dia não encontrado.' })
    const items = await prisma.diaConteudo.findMany({
      where: { diaId },
      orderBy: [{ tipo: 'asc' }, { ordem: 'asc' }],
    })
    return { dia, items }
  }

  // ── Escrita: substitui o conteúdo do dia (upsert + prune por chave) ──
  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)
    const diaId = Number(body?.diaId)
    if (!diaId) throw createError({ statusCode: 400, statusMessage: 'diaId é obrigatório.' })
    const dia = await prisma.diasLiturgicos.findUnique({ where: { id: diaId }, select: { id: true, slug: true } })
    if (!dia) throw createError({ statusCode: 404, statusMessage: 'Dia não encontrado.' })

    const brutos = Array.isArray(body?.items) ? body.items : []
    const vistos = new Set<string>()
    const items = brutos.map((raw: any) => {
      const tipo = String(raw.tipo || '')
      if (!TIPOS.has(tipo)) throw createError({ statusCode: 400, statusMessage: `Tipo de conteúdo inválido: "${tipo}".` })
      const ciclo = CICLOS.has(String(raw.ciclo || '*')) ? String(raw.ciclo || '*') : '*'
      const ferial = FERIAIS.has(String(raw.ferial || '*')) ? String(raw.ferial || '*') : '*'
      const ordem = Number.isFinite(Number(raw.ordem)) ? Number(raw.ordem) : 0
      const opcao = Number.isFinite(Number(raw.opcao)) ? Number(raw.opcao) : 0
      const variante = String(raw.variante || '').slice(0, 40)
      const slot = String(raw.slot || '').slice(0, 40)
      const uso = String(raw.uso || '').slice(0, 40)
      const chave = `${ciclo}|${ferial}|${slot || `${tipo}|${ordem}`}|${variante}|${ordem}|${opcao}`
      if (vistos.has(chave)) {
        throw createError({ statusCode: 400, statusMessage: `Item duplicado (${ciclo}/${ferial}/${tipo}/${ordem}/${variante}/${opcao}).` })
      }
      vistos.add(chave)
      return {
        diaSlug: dia.slug,
        ciclo,
        ferial,
        tipo,
        ordem,
        opcao,
        variante,
        uso,
        slot,
        referencia: raw.referencia ? String(raw.referencia).slice(0, 300) : null,
        titulo: raw.titulo ? String(raw.titulo).slice(0, 300) : null,
        refrao: raw.refrao ? String(raw.refrao).slice(0, 1000) : null,
        texto: raw.texto ? String(raw.texto) : null,
        observacao: raw.observacao ? String(raw.observacao).slice(0, 1000) : null,
      }
    })

    await prisma.$transaction(async (tx) => {
      const existentes = await tx.diaConteudo.findMany({
        where: { diaId },
        select: { id: true, ciclo: true, ferial: true, tipo: true, ordem: true, opcao: true, variante: true, slot: true },
      })
      const remover = existentes
        .filter((e) => !vistos.has(`${e.ciclo}|${e.ferial}|${e.slot || `${e.tipo}|${e.ordem}`}|${e.variante}|${e.ordem}|${e.opcao}`))
        .map((e) => e.id)
      if (remover.length) await tx.diaConteudo.deleteMany({ where: { id: { in: remover } } })

      for (const it of items) {
        await tx.diaConteudo.upsert({
          where: {
            diaSlug_ciclo_ferial_slot_variante_ordem_opcao: {
              diaSlug: it.diaSlug,
              ciclo: it.ciclo,
              ferial: it.ferial,
              slot: it.slot,
              variante: it.variante,
              ordem: it.ordem,
              opcao: it.opcao,
            },
          },
          update: {
            diaId,
            referencia: it.referencia,
            titulo: it.titulo,
            refrao: it.refrao,
            texto: it.texto,
            observacao: it.observacao,
            uso: it.uso,
            fonte: 'manual', // marca como curadoria manual
          },
          create: { diaId, fonte: 'manual', ...it },
        })
      }
    })

    return { ok: true, count: items.length }
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
