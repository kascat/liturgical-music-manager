import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const dia = await prisma.diasLiturgicos.findUnique({
      where: { id },
      include: { semana: true, cantos: { include: { canto: { include: { links: true } } } } },
    })
    if (!dia) throw createError({ statusCode: 404, statusMessage: 'Dia não encontrado' })
    return dia
  }

  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)

    const diaAtual = await prisma.diasLiturgicos.findUnique({ where: { id }, select: { ordemDestaque: true } })

    return prisma.diasLiturgicos.update({
      where: { id },
      data: {
        nome: body.nome,
        semanaId: body.semanaId || null,
        diaSemana: body.diaSemana ?? null,
        tempo: body.tempo || null,
        dataFixa: body.dataFixa || null,
        slug: body.slug || null,
        tipo: body.tipo || null,
        regra: body.regra || null,
        ordemDestaque: body.ordemDestaque ?? 0,
        grau: body.grau || null,
        cor: body.cor || null,
        imagemUrl: body.imagemUrl || null,
      },
      include: { semana: true },
    })
  }

  if (method === 'DELETE') {
    await requireAuth(event)
    await prisma.diasLiturgicos.delete({ where: { id } })
    return { ok: true }
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
