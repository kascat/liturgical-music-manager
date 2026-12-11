import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

// POST /api/admin/dias/:id/conteudos
// Adiciona manualmente um item de liturgia (DiaConteudo) ao dia.
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  if (event.method !== 'POST') {
    throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
  }

  const diaId = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(diaId)) {
    throw createError({ statusCode: 400, statusMessage: 'ID do dia inválido' })
  }

  const dia = await prisma.diasLiturgicos.findUnique({
    where: { id: diaId },
    select: { slug: true },
  })
  if (!dia) throw createError({ statusCode: 404, statusMessage: 'Dia não encontrado' })

  const body = await readBody(event)
  const texto = (v: unknown) => (v === undefined || v === null ? null : String(v))
  const campo = (v: unknown, padrao = '') => (v === undefined || v === null ? padrao : String(v))
  const slot = campo(body.slot, 'extra') || 'extra'

  try {
    return await prisma.diaConteudo.create({
      data: {
        diaId,
        diaSlug: dia.slug,
        slot,
        tipo: campo(body.tipo, slot) || slot,
        ordem: Number.isFinite(Number(body.ordem)) ? Number(body.ordem) : 0,
        opcao: Number.isFinite(Number(body.opcao)) ? Number(body.opcao) : 0,
        variante: campo(body.variante),
        uso: campo(body.uso),
        forma: campo(body.forma),
        contextoTempo: campo(body.contextoTempo),
        ciclo: campo(body.ciclo, '*') || '*',
        ferial: campo(body.ferial, '*') || '*',
        referencia: texto(body.referencia),
        titulo: texto(body.titulo),
        refrao: texto(body.refrao),
        texto: texto(body.texto),
        textoLatim: texto(body.textoLatim),
        fonte: texto(body.fonte),
        fonteId: texto(body.fonteId),
        observacao: texto(body.observacao),
      },
    })
  } catch (e: any) {
    if (e?.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Já existe um item com essa combinação de slot/ciclo/ferial/variante/ordem/opção.',
      })
    }
    throw e
  }
})
