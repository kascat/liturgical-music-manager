import { prisma } from '~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const method = event.method

  if (method === 'GET') {
    // Construir filtros avançados
    const andWhere: any[] = []

    if (query.rascunho !== undefined) andWhere.push({ rascunho: query.rascunho === 'true' })
    if (query.sugestao !== undefined) andWhere.push({ sugestao: query.sugestao === 'true' })

    // Busca em nome, artistas (JSON string) e fonteBiblica
    if (query.busca) {
      const termo = String(query.busca)
      andWhere.push({
        OR: [
          { nome: { contains: termo } },
          { artistas: { contains: termo } },
          { fonteBiblica: { contains: termo } },
        ],
      })
    }

    // Filtro por dia litúrgico através da relação CantoDia
    if (query.diaId) {
      const diaId = Number(query.diaId)
      if (Number.isInteger(diaId)) {
        andWhere.push({ dias: { some: { diaId } } })
      }
    }

    // Filtro por tempo litúrgico nos campos JSON-string tempos OU genericoTempos
    if (query.tempo) {
      const tempo = String(query.tempo)
      const token = `"${tempo}"`
      andWhere.push({ OR: [ { tempos: { contains: token } }, { genericoTempos: { contains: token } } ] })
    }

    // Filtro por momento da missa no campo JSON-string momentos
    if (query.momento) {
      const momento = String(query.momento)
      const token = `"${momento}"`
      andWhere.push({ momentos: { contains: token } })
    }

    const where = andWhere.length ? { AND: andWhere } : {}

    const pagina = Number(query.pagina) || 1
    const porPagina = Number(query.porPagina) || 20
    const skip = (pagina - 1) * porPagina

    const [cantos, total] = await Promise.all([
      prisma.canto.findMany({
        where,
        // Para listagem, retornar apenas campos exibidos na tabela
        select: {
          id: true,
          nome: true,
          artistas: true,
          fonteBiblica: true,
          momentos: true,
          rascunho: true,
          sugestao: true,
        },
        orderBy: { id: 'desc' },
        skip,
        take: porPagina,
      }),
      prisma.canto.count({ where }),
    ])

    return { cantos, total, pagina, porPagina, totalPaginas: Math.ceil(total / porPagina) }
  }

  // Métodos administrativos para criação/alteração foram movidos para /api/admin/cantos
  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
