import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const canto = await prisma.canto.findUnique({
      where: { id },
      // Apenas campos utilizados no formulário de edição/criação
      select: {
        id: true,
        nome: true,
        artistas: true,
        cifra: true,
        fonteBiblica: true,
        rascunho: true,
        sugestao: true,
        naoListar: true,
        ritmo: true,
        observacoes: true,
        tempos: true,
        momentos: true,
        genericoTempos: true,
        semanas: true,
        createdAt: true,
        links: { select: { id: true, url: true, tipo: true, descricao: true, exibirVisualizacao: true, exibirPartitura: true } },
        dias: {
          select: {
            diaId: true,
            anos: true,
            paridades: true,
            dia: { select: { id: true, nome: true, slug: true, tempo: true, semanaSlug: true } },
          },
        },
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
                referencia: true,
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

  // Métodos administrativos foram movidos para /api/admin/cantos/[id]
  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
