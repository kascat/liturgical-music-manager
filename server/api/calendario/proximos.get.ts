import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico, gerarCalendarioAno } from '~/server/utils/liturgical-calendar'
import { corEfetiva } from '~/constants/liturgia'

function addDias(iso: string, delta: number): string {
  const [ano, mes, dia] = iso.split('-').map(Number)
  const d = new Date(Date.UTC(ano, mes - 1, dia))
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

// GET /api/calendario/proximos?data=YYYY-MM-DD&dias=3
// Retorna uma janela de dias ao redor da data (incluindo-a), com o tempo litúrgico,
// domingo e a lista de dias litúrgicos da data (mesmo formato de /calendario/mes).
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const data = String(query.data || '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
  }

  const lateral = Math.min(Math.max(Number(query.dias) || 3, 1), 14)
  const inicio = addDias(data, -lateral)
  const fim = addDias(data, lateral)

  // Garante que os anos envolvidos tenham o calendário gerado (lazy).
  const anos = new Set<number>()
  for (let i = -lateral; i <= lateral; i++) {
    anos.add(Number(addDias(data, i).slice(0, 4)))
  }
  for (const ano of anos) {
    const existe = await prisma.calendario.count({ where: { ano } })
    if (existe === 0) await gerarCalendarioAno(ano)
  }

  const entradas = await prisma.calendario.findMany({
    where: { data: { gte: inicio, lte: fim } },
    select: {
      data: true,
      diaLiturgico: {
        select: { nome: true, ordemDestaque: true, cor: true, grau: true },
      },
    },
  })

  const porData = new Map<string, Array<{
    nome: string
    ordemDestaque: number
    cor: string | null
    grau: string | null
  }>>()
  for (const entrada of entradas) {
    const d = entrada.diaLiturgico
    if (!d) continue
    if (!porData.has(entrada.data)) porData.set(entrada.data, [])
    porData.get(entrada.data)!.push(d)
  }

  const dias = Array.from({ length: lateral * 2 + 1 }, (_, idx) => {
    const dataStr = addDias(data, idx - lateral)
    const q = obterQueryDiaLiturgico(dataStr)
    const isDomingo = new Date(dataStr + 'T12:00:00Z').getUTCDay() === 0

    const diasLiturgicos = (porData.get(dataStr) || [])
      .map((d) => ({
        nome: d.nome,
        cor: corEfetiva(d.cor, q.tempo, d.grau),
        grau: d.grau,
        ordemDestaque: d.ordemDestaque,
      }))
      .sort((a, b) => b.ordemDestaque - a.ordemDestaque)

    return { data: dataStr, tempo: q.tempo, isDomingo, dias: diasLiturgicos }
  })

  return { centro: data, inicio, fim, dias }
})
