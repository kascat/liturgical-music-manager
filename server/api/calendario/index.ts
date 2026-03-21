import { prisma } from '~/server/utils/prisma'
import { obterQueryDiaLiturgico } from '~/server/utils/liturgical-calendar'

// GET /api/calendario?data=YYYY-MM-DD
// Retorna os dias litúrgicos e cantos de uma data específica
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const data = query.data as string

  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw createError({ statusCode: 400, statusMessage: 'data inválida. Use YYYY-MM-DD' })
  }

  const ano = Number(data.split('-')[0])

  // Verificar se o ano já foi gerado no calendário
  const existeAno = await prisma.calendario.count({ where: { ano } })

  if (existeAno === 0) {
    // Gerar calendário para o ano automaticamente
    await gerarCalendarioAno(ano)
  }

  // Buscar mapeamentos para a data
  const entradas = await prisma.calendario.findMany({
    where: { data },
    include: {
      diaLiturgico: {
        include: {
          semana: true,
          cantos: {
            include: {
              canto: {
                include: { links: true },
              },
            },
          },
        },
      },
    },
  })

  // Também buscar cantos genéricos do tempo litúrgico
  const q = obterQueryDiaLiturgico(data)
  const cantosGenericos = await prisma.canto.findMany({
    where: {
      rascunho: false,
    },
    include: { links: true },
  })

  // Filtrar cantos onde genericoTempos inclui o tempo do dia
  const genericos = cantosGenericos.filter((c) => {
    try {
      const arr = JSON.parse(c.genericoTempos) as string[]
      return arr.includes(q.tempo)
    } catch {
      return false
    }
  })

  // Separar dias: solenidade (com dataFixa ou especial) vem primeiro
  const diasOrdenados = entradas
    .map((e) => e.diaLiturgico)
    .sort((a, b) => {
      // Solenidades (com dataFixa) primeiro
      if (a.dataFixa && !b.dataFixa) return -1
      if (!a.dataFixa && b.dataFixa) return 1
      return 0
    })

  return {
    data,
    tempo: q.tempo,
    dias: diasOrdenados,
    cantosGenericos: genericos,
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GERAR CALENDÁRIO PARA UM ANO
// ─────────────────────────────────────────────────────────────────────────────

async function gerarCalendarioAno(ano: number) {
  console.log(`Gerando calendário litúrgico para o ano ${ano}...`)

  const { obterQueryDiaLiturgico, calcularDatasLiturgicas } = await import('~/server/utils/liturgical-calendar')

  const datas = calcularDatasLiturgicas(ano)

  // Iterar por todos os dias do ano
  for (let mes = 0; mes < 12; mes++) {
    const diasNoMes = new Date(ano, mes + 1, 0).getDate()
    for (let dia = 1; dia <= diasNoMes; dia++) {
      const dataStr = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      const q = obterQueryDiaLiturgico(dataStr)

      const diasLiturgicos: number[] = []

      // 1. Verificar se há solenidade com dataFixa para MM-DD
      const mm_dd = `${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      const solenidade = await prisma.diasLiturgicos.findFirst({
        where: { dataFixa: mm_dd },
      })
      if (solenidade) diasLiturgicos.push(solenidade.id)

      // 2. Verificar dia especial móvel
      if (q.especialNome) {
        const especial = await prisma.diasLiturgicos.findFirst({
          where: { nome: { contains: q.especialNome.substring(0, 20) } },
        })
        if (especial && !diasLiturgicos.includes(especial.id)) {
          diasLiturgicos.push(especial.id)
        }
      }

      // 3. Dia regular (semana + dia da semana)
      if (q.semanaNumero) {
        const diaRegular = await prisma.diasLiturgicos.findFirst({
          where: {
            semana: {
              numero: q.semanaNumero,
              tempo: q.tempo,
            },
            diaSemana: q.diaSemana,
          },
        })
        if (diaRegular && !diasLiturgicos.includes(diaRegular.id)) {
          diasLiturgicos.push(diaRegular.id)
        }
      } else if (!q.especialNome && !solenidade) {
        // Dia sem semana específica (dias após cinzas antes da 1ª semana, etc)
        const diaAvulso = await prisma.diasLiturgicos.findFirst({
          where: {
            semanaId: null,
            diaSemana: q.diaSemana,
            tempo: q.tempo,
          },
        })
        if (diaAvulso && !diasLiturgicos.includes(diaAvulso.id)) {
          diasLiturgicos.push(diaAvulso.id)
        }
      }

      // Salvar no calendário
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
