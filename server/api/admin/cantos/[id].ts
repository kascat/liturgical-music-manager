import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { parseDiasPayload } from '~/server/utils/canto-dias'
import { sanitizarCifra } from '~/server/utils/cifra-html'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)

    await prisma.canto.update({
      where: { id },
      data: {
        nome: body.nome,
        artistas: JSON.stringify(body.artistas || []),
        cifra: sanitizarCifra(body.cifra),
        fonteBiblica: body.fonteBiblica || null,
        rascunho: body.rascunho ?? false,
        sugestao: body.sugestao ?? false,
        tempos: JSON.stringify(body.tempos || []),
        momentos: JSON.stringify(body.momentos || []),
        genericoTempos: JSON.stringify(body.genericoTempos || []),
        ritmo: body.ritmo || null,
        observacoes: body.observacoes || null,
      },
    })

    await prisma.cantoDia.deleteMany({ where: { cantoId: id } })
    const dias = parseDiasPayload(body)
    if (dias.length) {
      await prisma.cantoDia.createMany({
        data: dias.map((d) => ({ cantoId: id, diaId: d.diaId, anos: JSON.stringify(d.anos) })),
      })
    }

    await prisma.cantoSemana.deleteMany({ where: { cantoId: id } })
    if (body.semanasIds?.length) {
      await prisma.cantoSemana.createMany({ data: body.semanasIds.map((semanaId: number) => ({ cantoId: id, semanaId })) })
    }

    await prisma.link.deleteMany({ where: { cantoId: id } })
    if (body.links?.length) {
      await prisma.link.createMany({
        data: body.links.map((l: { url: string; tipo: string; descricao?: string; exibirVisualizacao?: boolean; exibirPartitura?: boolean }) => ({
          cantoId: id, url: l.url, tipo: l.tipo, descricao: l.descricao || null,
          exibirVisualizacao: l.exibirVisualizacao ?? false,
          exibirPartitura: l.exibirPartitura ?? false,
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

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
