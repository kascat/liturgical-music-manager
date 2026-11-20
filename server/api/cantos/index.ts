import { prisma } from '~/server/utils/prisma'
import { normalizarTexto } from '~/server/utils/text'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const method = event.method

  if (method === 'GET') {
    // Construir filtros avançados
    const andWhere: any[] = []

    if (query.rascunho !== undefined) andWhere.push({ rascunho: query.rascunho === 'true' })
    if (query.sugestao !== undefined) andWhere.push({ sugestao: query.sugestao === 'true' })
    if (query.naoListar !== undefined) andWhere.push({ naoListar: query.naoListar === 'true' })

    // Busca em nome, artistas (JSON string) e fonteBiblica.
    // Acentos são ignorados (ex.: "amem" encontra "Amém") — filtro em memória,
    // já que o SQLite/Prisma não fazem unaccent.
    const buscaNorm = query.busca ? normalizarTexto(query.busca) : ''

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

    const select = {
      id: true,
      nome: true,
      artistas: true,
      fonteBiblica: true,
      momentos: true,
      rascunho: true,
      sugestao: true,
      naoListar: true,
    }

    if (buscaNorm) {
      // Busca acento-insensível: traz o conjunto que atende aos demais filtros
      // e filtra/pagina em memória.
      const todos = await prisma.canto.findMany({ where, select, orderBy: { id: 'desc' } })
      const filtrados = todos.filter((c) =>
        [c.nome, c.artistas, c.fonteBiblica].some((v) => normalizarTexto(v).includes(buscaNorm))
      )
      const cantos = filtrados.slice(skip, skip + porPagina)
      return { cantos, total: filtrados.length, pagina, porPagina, totalPaginas: Math.ceil(filtrados.length / porPagina) }
    }

    const [cantos, total] = await Promise.all([
      prisma.canto.findMany({
        where,
        // Para listagem, retornar apenas campos exibidos na tabela
        select,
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
