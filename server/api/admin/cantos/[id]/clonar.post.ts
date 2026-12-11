import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

// POST /api/admin/cantos/:id/clonar
// Duplica o canto com todos os dados e vínculos. O título recebe o sufixo " (Cópia)".
export default defineEventHandler(async (event) => {
  await requireAuth(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) {
    throw createError({ statusCode: 400, statusMessage: 'ID inválido' })
  }

  const original = await prisma.canto.findUnique({
    where: { id },
    include: { links: true, dias: true, conteudos: true },
  })
  if (!original) throw createError({ statusCode: 404, statusMessage: 'Canto não encontrado' })

  const novo = await prisma.canto.create({
    data: {
      nome: `${original.nome} (Cópia)`,
      artistas: original.artistas,
      cifra: original.cifra,
      fonteBiblica: original.fonteBiblica,
      rascunho: original.rascunho,
      sugestao: original.sugestao,
      naoListar: original.naoListar,
      ritmo: original.ritmo,
      tempos: original.tempos,
      momentos: original.momentos,
      genericoTempos: original.genericoTempos,
      semanas: original.semanas,
      observacoes: original.observacoes,
      nota: original.nota,
      links: {
        create: original.links.map((l) => ({
          url: l.url,
          tipo: l.tipo,
          descricao: l.descricao,
          exibirVisualizacao: l.exibirVisualizacao,
          exibirPartitura: l.exibirPartitura,
        })),
      },
      dias: {
        create: original.dias.map((d) => ({
          diaId: d.diaId,
          anos: d.anos,
          paridades: d.paridades,
        })),
      },
      conteudos: {
        create: original.conteudos.map((c) => ({
          diaConteudoId: c.diaConteudoId,
          observacao: c.observacao,
        })),
      },
    },
    select: { id: true },
  })

  return novo
})
