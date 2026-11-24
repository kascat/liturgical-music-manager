import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico, gerarCalendarioAno } from '~/server/utils/liturgical-calendar'
import { corEfetiva } from '~/constants/liturgia'

function addDias(iso: string, delta: number): string {
  const [ano, mes, dia] = iso.split('-').map(Number)
  const d = new Date(Date.UTC(ano, mes - 1, dia))
  d.setUTCDate(d.getUTCDate() + delta)
  return d.toISOString().slice(0, 10)
}

function isoValida(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso)
}

// GET /api/calendario/proximos?inicio=YYYY-MM-DD&fim=YYYY-MM-DD
// GET /api/calendario/proximos?data=YYYY-MM-DD&dias=3   (modo legado, janela ao redor)
//
// Retorna os dias do intervalo (incluindo as pontas), com o tempo litúrgico, domingo e a
// lista de dias litúrgicos da data (mesmo formato de /calendario/mes).
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const inicioParam = String(query.inicio || '')
  const fimParam = String(query.fim || '')
  const dataParam = String(query.data || '')

  let inicio: string
  let fim: string
  let centro: string | null = null

  if (inicioParam || fimParam) {
    if (!isoValida(inicioParam) || !isoValida(fimParam)) {
      throw createError({ statusCode: 400, statusMessage: 'início/fim inválidos. Use YYYY-MM-DD' })
    }
    inicio = inicioParam
    fim = fimParam
    if (inicio > fim) [inicio, fim] = [fim, inicio]
  } else {
    if (!isoValida(dataParam)) {
      throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
    }
    const lateral = Math.min(Math.max(Number(query.dias) || 3, 1), 14)
    centro = dataParam
    inicio = addDias(dataParam, -lateral)
    fim = addDias(dataParam, lateral)
  }

  // Lista fechada de datas do intervalo (limite de segurança de 31 dias).
  const listaDias: string[] = []
  let cursor = inicio
  while (cursor <= fim) {
    listaDias.push(cursor)
    if (listaDias.length > 31) {
      throw createError({ statusCode: 400, statusMessage: 'intervalo máximo de 31 dias' })
    }
    cursor = addDias(cursor, 1)
  }

  // Garante que os anos envolvidos tenham o calendário gerado (lazy).
  const anos = new Set<number>(listaDias.map((d) => Number(d.slice(0, 4))))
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

  const dias = listaDias.map((dataStr) => {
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

  return { centro, inicio, fim, dias }
})
