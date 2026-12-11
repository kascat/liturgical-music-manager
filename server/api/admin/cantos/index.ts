import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { parseDiasPayload } from '~/server/utils/canto-dias'
import { sanitizarCifra } from '~/server/utils/cifra-html'

export default defineEventHandler(async (event) => {
  const method = event.method

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody(event)

    const canto = await prisma.canto.create({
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

    const dias = parseDiasPayload(body)
    if (dias.length) {
      await prisma.cantoDia.createMany({
        data: dias.map((d) => ({
          cantoId: canto.id,
          diaId: d.diaId,
          anos: JSON.stringify(d.anos),
          paridades: JSON.stringify(d.paridades),
        })),
      })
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

    const conteudos = Array.isArray(body.conteudos) ? body.conteudos : []
    const vistos = new Set<number>()
    const conteudosValidos = conteudos
      .filter((c: any) => Number.isInteger(Number(c?.diaConteudoId)))
      .map((c: any) => ({ diaConteudoId: Number(c.diaConteudoId), observacao: c.observacao || null }))
      .filter((c) => {
        if (vistos.has(c.diaConteudoId)) return false
        vistos.add(c.diaConteudoId)
        return true
      })
    if (conteudosValidos.length) {
      await prisma.cantoConteudo.createMany({
        data: conteudosValidos.map((c) => ({ cantoId: canto.id, ...c })),
      })
    }

    return prisma.canto.findUnique({
      where: { id: canto.id },
      include: { links: true, dias: { include: { dia: true } } },
    })
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
