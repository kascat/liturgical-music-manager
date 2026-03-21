import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico } from '~/server/utils/liturgical-calendar'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const data = query.data as string

  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
  }

  const ano = Number(data.split('-')[0])
  const existeAno = await prisma.calendario.count({ where: { ano } })
  if (existeAno === 0) await gerarCalendarioAno(ano)

  const q = obterQueryDiaLiturgico(data)

  // Buscar dias da data com cantos do dia
  const entradas = await prisma.calendario.findMany({
    where: { data },
    include: {
      diaLiturgico: {
        include: {
          semana: true,
          cantos: {
            include: { canto: { include: { links: true } } },
          },
        },
      },
    },
  })

  // Para cada dia, buscar também cantos da semana vinculada
  const diasComCantos = await Promise.all(
    entradas.map(async (entrada) => {
      const dia = entrada.diaLiturgico
      let cantosSemanais: any[] = []

      if (dia.semanaId) {
        const semanaCantos = await prisma.cantoSemana.findMany({
          where: { semanaId: dia.semanaId },
          include: { canto: { include: { links: true } } },
        })
        cantosSemanais = semanaCantos.map((cs) => ({ ...cs, daDia: false, daSemana: true }))
      }

      const cantosDoDia = dia.cantos.map((c: any) => ({ ...c, daDia: true, daSemana: false }))

      return {
        ...dia,
        cantos: cantosDoDia,
        cantosSemana: cantosSemanais,
      }
    })
  )

  // Cantos genéricos do tempo
  const todosCantosNaoRascunho = await prisma.canto.findMany({
    where: { rascunho: false },
    include: { links: true },
  })

  const cantosGenericos = todosCantosNaoRascunho.filter((c) => {
    try {
      return (JSON.parse(c.genericoTempos) as string[]).includes(q.tempo)
    } catch { return false }
  })

  // Ordenar: solenidades primeiro
  const diasOrdenados = diasComCantos.sort((a, b) => {
    if (a.dataFixa && !b.dataFixa) return -1
    if (!a.dataFixa && b.dataFixa) return 1
    return 0
  })

  return {
    data,
    tempo: q.tempo,
    dias: diasOrdenados,
    cantosGenericos,
  }
})

async function gerarCalendarioAno(ano: number) {
  console.log(`Gerando calendário litúrgico para o ano ${ano}...`)
  const { obterQueryDiaLiturgico } = await import('~/server/utils/liturgical-calendar')

  for (let mes = 0; mes < 12; mes++) {
    const diasNoMes = new Date(ano, mes + 1, 0).getDate()
    for (let dia = 1; dia <= diasNoMes; dia++) {
      const dataStr = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      const q = obterQueryDiaLiturgico(dataStr)
      const diasLiturgicos: number[] = []

      const mm_dd = `${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      const solenidade = await prisma.diasLiturgicos.findFirst({ where: { dataFixa: mm_dd } })
      if (solenidade) diasLiturgicos.push(solenidade.id)

      if (q.especialNome) {
        const especial = await prisma.diasLiturgicos.findFirst({
          where: { nome: { contains: q.especialNome.substring(0, 20) } },
        })
        if (especial && !diasLiturgicos.includes(especial.id)) diasLiturgicos.push(especial.id)
      }

      if (q.semanaNumero) {
        const diaRegular = await prisma.diasLiturgicos.findFirst({
          where: { semana: { numero: q.semanaNumero, tempo: q.tempo }, diaSemana: q.diaSemana },
        })
        if (diaRegular && !diasLiturgicos.includes(diaRegular.id)) diasLiturgicos.push(diaRegular.id)
      } else if (!q.especialNome && !solenidade) {
        const diaAvulso = await prisma.diasLiturgicos.findFirst({
          where: { semanaId: null, diaSemana: q.diaSemana, tempo: q.tempo },
        })
        if (diaAvulso && !diasLiturgicos.includes(diaAvulso.id)) diasLiturgicos.push(diaAvulso.id)
      }

      for (const diaLiturgicoId of diasLiturgicos) {
        await prisma.calendario.upsert({
          where: { data_diaLiturgicoId: { data: dataStr, diaLiturgicoId } },
          update: {},
          create: { data: dataStr, ano, diaLiturgicoId },
        })
      }
    }
  }
  console.log(`✅ Calendário ${ano} gerado!`)
}
