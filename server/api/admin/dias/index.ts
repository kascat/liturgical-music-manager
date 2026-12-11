import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { slugify } from '~/utils/slug'

export default defineEventHandler(async (event) => {
  const method = event.method
  const query = getQuery(event)

  if (method === 'GET') {
    const where: Record<string, unknown> = {}
    if (query.tempo) where.tempo = query.tempo
    if (query.semanaSlug) where.semanaSlug = query.semanaSlug
    if (query.busca) where.nome = { contains: query.busca as string }

    return prisma.diasLiturgicos.findMany({
      where,
      orderBy: { nome: 'asc' },
      include: {
        _count: { select: { conteudos: true, cantos: true, calendario: true } },
      },
    })
  }

  if (method === 'POST') {
    await requireAuth(event)
    const body = await readBody(event)
    const slug = (body.slug ? String(body.slug) : slugify(body.nome || '')).trim()
    if (!slug) throw createError({ statusCode: 400, statusMessage: 'O slug é obrigatório.' })
    try {
      return await prisma.diasLiturgicos.create({
        data: {
          nome: body.nome,
          semanaSlug: body.semanaSlug || null,
          diaSemana: body.diaSemana ?? null,
          tempo: body.tempo || null,
          dataFixa: body.dataFixa || null,
          slug,
          tipo: body.tipo || null,
          regra: body.regra || null,
          ordemDestaque: body.ordemDestaque ?? 0,
          grau: body.grau || null,
          cor: body.cor || null,
          imagemUrl: body.imagemUrl || null,
          categorias: JSON.stringify(Array.isArray(body.categorias) ? body.categorias : []),
          nomeLiturgicoCurto: body.nomeLiturgicoCurto || null,
        },
      })
    } catch (e: any) {
      if (e?.code === 'P2002') throw createError({ statusCode: 409, statusMessage: 'Já existe um dia com esse slug.' })
      throw e
    }
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
