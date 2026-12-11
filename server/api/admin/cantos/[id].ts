import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { parseDiasPayload } from '~/server/utils/canto-dias'
import { sanitizarCifra } from '~/server/utils/cifra-html'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  // GET administrativo: inclui a nota interna (não exposta na API pública).
  if (method === 'GET') {
    await requireAuth(event)
    const canto = await prisma.canto.findUnique({
      where: { id },
      include: {
        links: true,
        dias: { select: { diaId: true, anos: true, paridades: true } },
        conteudos: {
          select: {
            diaConteudoId: true,
            observacao: true,
            diaConteudo: {
              select: {
                id: true,
                diaId: true,
                diaSlug: true,
                slot: true,
                titulo: true,
                variante: true,
                ciclo: true,
                ferial: true,
                opcao: true,
                dia: { select: { id: true, nome: true } },
              },
            },
          },
        },
      },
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
        cifra: sanitizarCifra(body.cifra),
        fonteBiblica: body.fonteBiblica || null,
        rascunho: body.rascunho ?? false,
        sugestao: body.sugestao ?? false,
        naoListar: body.naoListar ?? false,
        tempos: JSON.stringify(body.tempos || []),
        momentos: JSON.stringify(body.momentos || []),
        genericoTempos: JSON.stringify(body.genericoTempos || []),
        semanas: JSON.stringify(body.semanas || []),
        ritmo: body.ritmo || null,
        observacoes: body.observacoes || null,
        nota: body.nota || null,
      },
    })

    await prisma.cantoDia.deleteMany({ where: { cantoId: id } })
    const dias = parseDiasPayload(body)
    if (dias.length) {
      await prisma.cantoDia.createMany({
        data: dias.map((d) => ({
          cantoId: id,
          diaId: d.diaId,
          anos: JSON.stringify(d.anos),
          paridades: JSON.stringify(d.paridades),
        })),
      })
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

    if (body.conteudos !== undefined) {
      await prisma.cantoConteudo.deleteMany({ where: { cantoId: id } })
      const vistos = new Set<number>()
      const conteudosValidos = (Array.isArray(body.conteudos) ? body.conteudos : [])
        .filter((c: any) => Number.isInteger(Number(c?.diaConteudoId)))
        .map((c: any) => ({ diaConteudoId: Number(c.diaConteudoId), observacao: c.observacao || null }))
        .filter((c) => {
          if (vistos.has(c.diaConteudoId)) return false
          vistos.add(c.diaConteudoId)
          return true
        })
      if (conteudosValidos.length) {
        await prisma.cantoConteudo.createMany({
          data: conteudosValidos.map((c) => ({ cantoId: id, ...c })),
        })
      }
    }

    return prisma.canto.findUnique({
      where: { id },
      include: { links: true, dias: { include: { dia: true } }, conteudos: true },
    })
  }

  if (method === 'DELETE') {
    await requireAuth(event)
    await prisma.canto.delete({ where: { id } })
    return { ok: true }
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
