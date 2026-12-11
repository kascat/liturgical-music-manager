import { prisma } from '~/server/utils/prisma'
import { normalizarTexto } from '~/server/utils/text'

function parseIds(value: unknown): number[] {
  if (!value) return []
  const raw = Array.isArray(value) ? value : String(value).split(',')
  return raw
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0)
}

// Prefixo do slug das semanas de cada tempo (para uma busca leve no JSON-string).
const TEMPO_SEMANA_PREFIX: Record<string, string> = {
  advento: 'advento-',
  natal: 'natal-',
  quaresma: 'quaresma-',
  pascal: 'pascal-',
  tempo_comum: 'tempo-comum-',
}

const SELECT = {
  id: true,
  nome: true,
  artistas: true,
  fonteBiblica: true,
  momentos: true,
  genericoTempos: true,
  tempos: true,
  semanas: true,
  createdAt: true,
  rascunho: true,
  sugestao: true,
  naoListar: true,
  dias: {
    select: {
      anos: true,
      paridades: true,
      dia: {
        select: {
          id: true,
          nome: true,
          slug: true,
          tempo: true,
          semanaSlug: true,
          nomeLiturgicoCurto: true,
        },
      },
    },
  },
  conteudos: {
    select: {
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
} as const

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const method = event.method

  if (method !== 'GET') {
    throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
  }

  const andWhere: any[] = []

  if (query.rascunho !== undefined) andWhere.push({ rascunho: query.rascunho === 'true' })
  if (query.sugestao !== undefined) andWhere.push({ sugestao: query.sugestao === 'true' })
  if (query.naoListar !== undefined) andWhere.push({ naoListar: query.naoListar === 'true' })

  // Dia litúrgico — um ou vários (OR entre os selecionados).
  const diaIds = parseIds(query.diaIds)
  if (!diaIds.length && query.diaId) {
    const id = Number(query.diaId)
    if (Number.isInteger(id) && id > 0) diaIds.push(id)
  }
  if (diaIds.length) {
    andWhere.push({ dias: { some: { diaId: { in: diaIds } } } })
  }

  // Semana litúrgica: vínculo direto no canto OU canto ligado a um dia da semana.
  if (query.semana) {
    const semana = String(query.semana)
    const orSemana: any[] = [
      { semanas: { contains: `"${semana}"` } },
      { dias: { some: { dia: { is: { semanaSlug: semana } } } } },
    ]
    // O Domingo de Ramos tem tempo=quaresma e semanaSlug nulo; pertence à Semana Santa.
    if (semana === 'quaresma-6') {
      orSemana.push({ dias: { some: { dia: { is: { slug: 'domingo-de-ramos' } } } } })
    }
    andWhere.push({ OR: orSemana })
  }

  // Tempo litúrgico: genérico do tempo OU semana do tempo OU dia do tempo.
  // Santos e outros dias com `tempo` nulo não entram (não são "do tempo").
  if (query.tempo) {
    const tempo = String(query.tempo)
    const token = `"${tempo}"`
    const orTempo: any[] = [
      { genericoTempos: { contains: token } },
      { tempos: { contains: token } },
    ]

    if (tempo === 'semana_santa') {
      orTempo.push({ semanas: { contains: '"quaresma-6"' } })
      orTempo.push({
        dias: {
          some: {
            dia: { is: { OR: [{ semanaSlug: 'quaresma-6' }, { slug: 'domingo-de-ramos' }] } },
          },
        },
      })
    } else {
      const prefixo = TEMPO_SEMANA_PREFIX[tempo]
      if (prefixo) orTempo.push({ semanas: { contains: `"${prefixo}` } })
      orTempo.push({ dias: { some: { dia: { is: { tempo } } } } })
    }

    andWhere.push({ OR: orTempo })
  }

  // Momento da missa no campo JSON-string momentos
  if (query.momento) {
    const momento = String(query.momento)
    andWhere.push({ momentos: { contains: `"${momento}"` } })
  }

  const where = andWhere.length ? { AND: andWhere } : {}

  const pagina = Math.max(1, Number(query.pagina) || 1)
  const porPagina = Math.min(100, Math.max(1, Number(query.porPagina) || 20))
  const skip = (pagina - 1) * porPagina

  // Busca acento-insensível em memória (SQLite/Prisma não fazem unaccent).
  const buscaNorm = query.busca ? normalizarTexto(query.busca) : ''
  if (buscaNorm) {
    const todos = await prisma.canto.findMany({
      where,
      select: SELECT,
      orderBy: { id: 'desc' },
    })
    const filtrados = todos.filter((c) =>
      [c.nome, c.artistas, c.fonteBiblica].some((v) => normalizarTexto(v).includes(buscaNorm))
    )
    const cantos = filtrados.slice(skip, skip + porPagina)
    return {
      cantos,
      total: filtrados.length,
      pagina,
      porPagina,
      totalPaginas: Math.ceil(filtrados.length / porPagina),
    }
  }

  const [cantos, total] = await Promise.all([
    prisma.canto.findMany({
      where,
      select: SELECT,
      orderBy: { id: 'desc' },
      skip,
      take: porPagina,
    }),
    prisma.canto.count({ where }),
  ])

  return { cantos, total, pagina, porPagina, totalPaginas: Math.ceil(total / porPagina) }
})
