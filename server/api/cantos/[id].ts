import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const canto = await prisma.canto.findUnique({
      where: { id },
      include: { links: true, dias: { include: { dia: { include: { semana: true } } } }, semanas: { include: { semana: true } } },
    })
    if (!canto) throw createError({ statusCode: 404, statusMessage: 'Canto não encontrado' })
    return canto
  }

  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)

    await prisma.canto.update({
      where: { id },
      data: {
        nome: body.nome,
        artistas: JSON.stringify(body.artistas || []),
        cifra: body.cifra || null,
        fonteBiblica: body.fonteBiblica || null,
        rascunho: body.rascunho ?? false,
        sugestao: body.sugestao ?? false,
        anos: JSON.stringify(body.anos || []),
        tempos: JSON.stringify(body.tempos || []),
        momentos: JSON.stringify(body.momentos || []),
        genericoTempos: JSON.stringify(body.genericoTempos || []),
        ritmo: body.ritmo || null,
        observacoes: body.observacoes || null,
      },
    })

    await prisma.cantoDia.deleteMany({ where: { cantoId: id } })
    if (body.diasIds?.length) {
      await prisma.cantoDia.createMany({ data: body.diasIds.map((diaId: number) => ({ cantoId: id, diaId })) })
    }

    await prisma.cantoSemana.deleteMany({ where: { cantoId: id } })
    if (body.semanasIds?.length) {
      await prisma.cantoSemana.createMany({ data: body.semanasIds.map((semanaId: number) => ({ cantoId: id, semanaId })) })
    }

    await prisma.link.deleteMany({ where: { cantoId: id } })
    if (body.links?.length) {
      await prisma.link.createMany({
        data: body.links.map((l: { url: string; tipo: string; descricao?: string; exibirVisualizacao?: boolean }) => ({
          cantoId: id, url: l.url, tipo: l.tipo, descricao: l.descricao || null, exibirVisualizacao: l.exibirVisualizacao ?? false,
        })),
      })
    }

    return prisma.canto.findUnique({ where: { id }, include: { links: true, dias: { include: { dia: true } }, semanas: { include: { semana: true } } } })
  }

  if (method === 'DELETE') {
    await requireAuth(event)
    await prisma.canto.delete({ where: { id } })
    return { ok: true }
  }
})
