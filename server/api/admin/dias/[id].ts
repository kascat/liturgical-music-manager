import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'
import { slugify } from '~/utils/slug'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const method = event.method

  if (method === 'GET') {
    const dia = await prisma.diasLiturgicos.findUnique({
      where: { id },
      include: {
        cantos: { include: { canto: { include: { links: true } } } },
        conteudos: {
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
            ordem: true,
            tipo: true,
          },
        },
      },
    })
    if (!dia) throw createError({ statusCode: 404, statusMessage: 'Dia não encontrado' })
    return dia
  }

  if (method === 'PUT') {
    await requireAuth(event)
    const body = await readBody(event)
    const slug = (body.slug ? String(body.slug) : slugify(body.nome || '')).trim()
    if (!slug) throw createError({ statusCode: 400, statusMessage: 'O slug é obrigatório.' })

    try {
      return await prisma.diasLiturgicos.update({
        where: { id },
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

  if (method === 'DELETE') {
    await requireAuth(event)
    await prisma.diasLiturgicos.delete({ where: { id } })
    return { ok: true }
  }

  throw createError({ statusCode: 405, statusMessage: 'Método não permitido' })
})
