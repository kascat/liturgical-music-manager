import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const method = event.method

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody(event)

    const canto = await prisma.canto.create({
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

    if (body.diasIds?.length) {
      await prisma.cantoDia.createMany({ data: body.diasIds.map((diaId: number) => ({ cantoId: canto.id, diaId })) })
    }
    if (body.semanasIds?.length) {
      await prisma.cantoSemana.createMany({ data: body.semanasIds.map((semanaId: number) => ({ cantoId: canto.id, semanaId })) })
    }
    if (body.links?.length) {
      await prisma.link.createMany({
        data: body.links.map((l: any) => ({
          cantoId: canto.id, url: l.url, tipo: l.tipo, descricao: l.descricao || null,
          exibirVisualizacao: l.exibirVisualizacao ?? false,
          exibirPartitura: l.exibirPartitura ?? false,
        })),
      })
    }

    return prisma.canto.findUnique({
      where: { id: canto.id },
      include: { links: true, dias: { include: { dia: true } }, semanas: { include: { semana: true } } },
    })
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
