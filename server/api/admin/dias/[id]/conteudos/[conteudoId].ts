import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

// PUT /api/admin/dias/:id/conteudos/:conteudoId
// Edita um item da liturgia importada (DiaConteudo) vinculado ao dia.
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  if (event.method !== 'PUT') {
    throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
  }

  const diaId = Number(getRouterParam(event, 'id'))
  const conteudoId = Number(getRouterParam(event, 'conteudoId'))
  if (!Number.isInteger(diaId) || !Number.isInteger(conteudoId)) {
    throw createError({ statusCode: 400, statusMessage: 'ID inválido' })
  }

  const atual = await prisma.diaConteudo.findFirst({
    where: { id: conteudoId, diaId },
    select: { id: true },
  })
  if (!atual) throw createError({ statusCode: 404, statusMessage: 'Conteúdo não encontrado para este dia' })

  const body = await readBody(event)
  const texto = (v: unknown) => (v === undefined || v === null ? null : String(v))
  const campo = (v: unknown, padrao = '') => (v === undefined || v === null ? padrao : String(v))

  try {
    return await prisma.diaConteudo.update({
      where: { id: conteudoId },
      data: {
        slot: campo(body.slot),
        tipo: campo(body.tipo),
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
        statusMessage: 'Já existe outro item com essa combinação de slot/ciclo/ferial/variante/ordem/opção.',
      })
    }
    throw e
  }
})
