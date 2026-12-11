import { prisma } from '~/server/utils/prisma'
import { requireAuth } from '~/server/utils/auth'

// GET /api/admin/dias/:id/conteudos[?preview=1]
// Lista os itens de DiaConteudo do dia. Com preview=1, não devolve o texto integral
// (apenas um recorte) — usado pelo seletor de conteúdo do formulário de canto.
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = Number(getRouterParam(event, 'id'))
  const q = getQuery(event)
  const preview = q.preview === '1' || q.preview === 'true'

  const itens = await prisma.diaConteudo.findMany({
    where: { diaId: id },
    orderBy: [{ slot: 'asc' }, { ordem: 'asc' }, { opcao: 'asc' }, { id: 'asc' }],
  })

  if (!preview) return itens

  return itens.map((i) => ({
    id: i.id,
    diaId: i.diaId,
    diaSlug: i.diaSlug,
    slot: i.slot,
    tipo: i.tipo,
    ordem: i.ordem,
    opcao: i.opcao,
    variante: i.variante,
    uso: i.uso,
    forma: i.forma,
    contextoTempo: i.contextoTempo,
    ciclo: i.ciclo,
    ferial: i.ferial,
    referencia: i.referencia,
    titulo: i.titulo,
    refrao: i.refrao,
    textoPreview: (i.texto || '').replace(/\s+/g, ' ').trim().slice(0, 220),
    fonte: i.fonte,
    observacao: i.observacao,
  }))
})
