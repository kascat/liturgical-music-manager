import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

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
        include: { links: true, dias: { include: { dia: { include: { semana: true } } } }, semanas: { include: { semana: true } } },
        orderBy: { id: 'desc' },
        skip,
        take: porPagina,
      }),
      prisma.canto.count({ where }),
    ])

    return { cantos, total, pagina, porPagina, totalPaginas: Math.ceil(total / porPagina) }
  }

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
          cantoId: canto.id, url: l.url, tipo: l.tipo, descricao: l.descricao || null, exibirVisualizacao: l.exibirVisualizacao ?? false,
        })),
      })
    }

    return prisma.canto.findUnique({
      where: { id: canto.id },
      include: { links: true, dias: { include: { dia: true } }, semanas: { include: { semana: true } } },
    })
  }
})
