import { PrismaClient } from '@prisma/client'
import { upsertDiasFixos, upsertDiasMoveis } from './upsert-dias-referencia'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Verificando seed...')

  const totalDias = await prisma.diasLiturgicos.count()
  if (totalDias === 0) {
    await criarDadosIniciais()
  } else {
    console.log(`✅ Seed já executado (${totalDias} dias encontrados). Atualizando identificadores...`)
  }

  await atualizarIdentificadores()
  await migrarTempoNatal()

  console.log('✅ Seed concluído com sucesso!')
  console.log('\n📊 Resumo:')
  console.log(`  Semanas: ${await prisma.semanasLiturgicas.count()}`)
  console.log(`  Dias litúrgicos: ${await prisma.diasLiturgicos.count()}`)
}

async function criarDadosIniciais() {
  console.log('🌱 Iniciando seed do calendário litúrgico...')

  // ─────────────────────────────────────────────
  // SEMANAS LITÚRGICAS
  // ─────────────────────────────────────────────
  console.log('Criando semanas litúrgicas...')

  // Advento (4 semanas)
  const semanasAdvento: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 4; i++) {
    semanasAdvento.push({ nome: `${i}ª Semana do Advento`, numero: i, tempo: 'advento' })
  }

  // Natal: faixas antes/depois da Epifania são criadas na seção NATAL abaixo.

  // Quaresma (6 semanas)
  const semanasQuaresma: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 6; i++) {
    semanasQuaresma.push({ nome: `${i}ª Semana da Quaresma`, numero: i, tempo: 'quaresma' })
  }

  // Pascal (8 semanas)
  const semanasPascal: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 8; i++) {
    semanasPascal.push({ nome: `${i}ª Semana da Páscoa`, numero: i, tempo: 'pascal' })
  }

  // Tempo Comum (34 semanas)
  const semanasTempoComum: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 34; i++) {
    semanasTempoComum.push({ nome: `${i}ª Semana do Tempo Comum`, numero: i, tempo: 'tempo_comum' })
  }

  const todasSemanas = [
    ...semanasAdvento,
    ...semanasQuaresma,
    ...semanasPascal,
    ...semanasTempoComum,
  ]

  const semanasMap = new Map<string, number>()

  for (const semana of todasSemanas) {
    const created = await prisma.semanasLiturgicas.upsert({
      where: { id: (await prisma.semanasLiturgicas.findFirst({ where: { nome: semana.nome } }))?.id ?? -1 },
      update: {},
      create: semana,
    })
    semanasMap.set(`${semana.tempo}-${semana.numero}`, created.id)
  }

  // ─────────────────────────────────────────────
  // DIAS DA SEMANA (helper)
  // ─────────────────────────────────────────────
  const diasSemanaMap: Record<number, string> = {
    0: 'Domingo',
    1: 'Segunda-feira',
    2: 'Terça-feira',
    3: 'Quarta-feira',
    4: 'Quinta-feira',
    5: 'Sexta-feira',
    6: 'Sábado',
  }

  console.log('Criando dias litúrgicos...')

  // ─────────────────────────────────────────────
  // ADVENTO — dias da semana de cada semana
  // ─────────────────────────────────────────────
  for (let semana = 1; semana <= 4; semana++) {
    const semanaId = semanasMap.get(`advento-${semana}`)!
    for (let dia = 0; dia <= 6; dia++) {
      const nomeDia = diasSemanaMap[dia]
      const ordinal = ['1ª', '2ª', '3ª', '4ª'][semana - 1]
      await prisma.diasLiturgicos.create({
        data: {
          nome: `${nomeDia} da ${ordinal} Semana do Advento`,
          semanaId,
          diaSemana: dia,
        },
      })
    }
  }

  // ─────────────────────────────────────────────
  // NATAL — oitava + faixas antes/depois da Epifania
  // ─────────────────────────────────────────────
  // Os dias fixos/móveis do Natal (Natal, Sagrada Família, Mãe de Deus, Epifania,
  // Batismo) e todas as solenidades/festas/memórias são criados pelo upsert da
  // referência canônica em `atualizarIdentificadores` (prisma/upsert-dias-referencia.ts).

  // Oitava do Natal (26–31/12): dias fixos por dataFixa (25/12 = 1º Dia)
  for (let dia = 26; dia <= 31; dia++) {
    await prisma.diasLiturgicos.create({
      data: {
        nome: `${dia - 24}º Dia na Oitava do Natal`,
        dataFixa: `12-${String(dia).padStart(2, '0')}`,
        tempo: 'natal',
        ordemDestaque: 20,
      },
    })
  }

  // Faixas do Tempo do Natal (dias 2ª a sábado; domingos são solenidades)
  const faixasNatal: { numero: number; nome: string }[] = [
    { numero: 1, nome: 'Tempo do Natal antes da Epifania' },
    { numero: 2, nome: 'Tempo do Natal depois da Epifania' },
  ]
  for (const faixa of faixasNatal) {
    const semanaId = (
      await prisma.semanasLiturgicas.create({
        data: { nome: faixa.nome, numero: faixa.numero, tempo: 'natal' },
      })
    ).id
    semanasMap.set(`natal-${faixa.numero}`, semanaId)
    for (let dia = 1; dia <= 6; dia++) {
      await prisma.diasLiturgicos.create({
        data: { nome: `${diasSemanaMap[dia]} do ${faixa.nome}`, semanaId, diaSemana: dia },
      })
    }
  }

  // ─────────────────────────────────────────────
  // QUARESMA — dias da semana de cada semana
  // ─────────────────────────────────────────────
  const ordinaisQuaresma = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª']

  // Quarta-feira de Cinzas (antes da 1ª semana)
  await prisma.diasLiturgicos.create({
    data: { nome: 'Quarta-feira de Cinzas', tempo: 'quaresma', diaSemana: 3 },
  })
  // Quinta após Cinzas
  await prisma.diasLiturgicos.create({
    data: { nome: 'Quinta-feira após as Cinzas', tempo: 'quaresma', diaSemana: 4 },
  })
  // Sexta após Cinzas
  await prisma.diasLiturgicos.create({
    data: { nome: 'Sexta-feira após as Cinzas', tempo: 'quaresma', diaSemana: 5 },
  })
  // Sábado após Cinzas
  await prisma.diasLiturgicos.create({
    data: { nome: 'Sábado após as Cinzas', tempo: 'quaresma', diaSemana: 6 },
  })

  for (let semana = 1; semana <= 5; semana++) {
    const semanaId = semanasMap.get(`quaresma-${semana}`)!
    for (let dia = 0; dia <= 6; dia++) {
      const nomeDia = diasSemanaMap[dia]
      await prisma.diasLiturgicos.create({
        data: {
          nome: `${nomeDia} da ${ordinaisQuaresma[semana - 1]} Semana da Quaresma`,
          semanaId,
          diaSemana: dia,
        },
      })
    }
  }

  // Semana Santa (6ª semana da Quaresma)
  const semanaSantaId = semanasMap.get('quaresma-6')!
  const diasSemanaSanta = [
    { nome: 'Domingo de Ramos', diaSemana: 0 },
    { nome: 'Segunda-feira Santa', diaSemana: 1 },
    { nome: 'Terça-feira Santa', diaSemana: 2 },
    { nome: 'Quarta-feira Santa', diaSemana: 3 },
    { nome: 'Quinta-feira Santa — Missa da Ceia do Senhor', diaSemana: 4 },
    { nome: 'Sexta-feira Santa — Paixão do Senhor', diaSemana: 5 },
    { nome: 'Sábado Santo — Vigília Pascal', diaSemana: 6 },
  ]
  for (const dia of diasSemanaSanta) {
    await prisma.diasLiturgicos.create({ data: { ...dia, semanaId: semanaSantaId } })
  }

  // ─────────────────────────────────────────────
  // TEMPO PASCAL
  // ─────────────────────────────────────────────
  const ordinaisPascal = ['1ª', '2ª', '3ª', '4ª', '5ª', '6ª', '7ª', '8ª']

  // Domingo de Páscoa (sem semana)
  await prisma.diasLiturgicos.create({
    data: { nome: 'Domingo de Páscoa — Ressurreição do Senhor', tempo: 'pascal', diaSemana: 0 },
  })

  for (let semana = 1; semana <= 8; semana++) {
    const semanaId = semanasMap.get(`pascal-${semana}`)!
    for (let dia = 0; dia <= 6; dia++) {
      // Pular domingos resolvidos por solenidade própria (avulsa/identificador):
      // Páscoa (semana 1), Ascensão do Senhor (semana 7) e Pentecostes (semana 8).
      if (dia === 0 && (semana === 1 || semana === 7 || semana === 8)) continue
      const nomeDia = diasSemanaMap[dia]
      await prisma.diasLiturgicos.create({
        data: {
          nome: `${nomeDia} da ${ordinaisPascal[semana - 1]} Semana da Páscoa`,
          semanaId,
          diaSemana: dia,
        },
      })
    }
  }

  // Solenidades pascais
  await prisma.diasLiturgicos.create({
    data: { nome: 'Ascensão do Senhor', tempo: 'pascal', diaSemana: 0 },
  })
  await prisma.diasLiturgicos.create({
    data: { nome: 'Pentecostes', tempo: 'pascal', diaSemana: 0 },
  })

  // ─────────────────────────────────────────────
  // TEMPO COMUM — todos os dias
  // ─────────────────────────────────────────────
  const ordinaisTC = [
    '1ª','2ª','3ª','4ª','5ª','6ª','7ª','8ª','9ª','10ª',
    '11ª','12ª','13ª','14ª','15ª','16ª','17ª','18ª','19ª','20ª',
    '21ª','22ª','23ª','24ª','25ª','26ª','27ª','28ª','29ª','30ª',
    '31ª','32ª','33ª','34ª',
  ]

  for (let semana = 1; semana <= 34; semana++) {
    const semanaId = semanasMap.get(`tempo_comum-${semana}`)!
    for (let dia = 0; dia <= 6; dia++) {
      const nomeDia = diasSemanaMap[dia]
      await prisma.diasLiturgicos.create({
        data: {
          nome: `${nomeDia} da ${ordinaisTC[semana - 1]} Semana do Tempo Comum`,
          semanaId,
          diaSemana: dia,
        },
      })
    }
  }
}

/**
 * Atualiza identificadores, nomes e prioridades das datas móveis/fixas usando a
 * referência canônica (`prisma/upsert-dias-referencia.ts`). Idempotente; roda em
 * bancos novos e já existentes. NÃO deleta registros (preserva vínculos de cantos).
 */
async function atualizarIdentificadores() {
  console.log('🔖 Sincronizando dias com a referência canônica...')

  const fixos = await upsertDiasFixos(prisma)
  const moveis = await upsertDiasMoveis(prisma)
  console.log(`  Fixos  — criados: ${fixos.criados}, atualizados: ${fixos.atualizados}`)
  console.log(`  Móveis — criados: ${moveis.criados}, atualizados: ${moveis.atualizados}`)

  // Remove o "Domingo da 1ª Semana da Páscoa" (duplicado da Páscoa — o Domingo de
  // Páscoa é resolvido pela solenidade avulsa com identificador PASCOA). Bancos
  // novos já não o criam; aqui só limpa bancos existentes.
  const domingoPascoa = await prisma.diasLiturgicos.findFirst({
    where: { nome: 'Domingo da 1ª Semana da Páscoa' },
  })
  if (domingoPascoa) {
    await prisma.calendario.deleteMany({ where: { diaLiturgicoId: domingoPascoa.id } })
    await prisma.cantoDia.deleteMany({ where: { diaId: domingoPascoa.id } })
    await prisma.diasLiturgicos.delete({ where: { id: domingoPascoa.id } })
    console.log('  🗑️ Removido: Domingo da 1ª Semana da Páscoa (duplicado da Páscoa)')
  }
}

const DIAS_SEMANA_NOME: Record<number, string> = {
  1: 'Segunda-feira',
  2: 'Terça-feira',
  3: 'Quarta-feira',
  4: 'Quinta-feira',
  5: 'Sexta-feira',
  6: 'Sábado',
}

/**
 * Migração da estrutura do Tempo do Natal (idempotente):
 * - Remove as antigas semanas "1ª/2ª Semana do Natal" e seus dias (com limpeza
 *   das referências em `Calendario`).
 * - Garante os dias fixos da Oitava do Natal (12-26..12-31).
 * - Garante as semanas/faixas "antes" e "depois" da Epifania (dias 2ª a sábado).
 */
async function migrarTempoNatal() {
  console.log('🎄 Migrando estrutura do Tempo do Natal...')

  // 1) Remove as semanas antigas "1ª/2ª Semana do Natal" e seus dias
  const antigas = await prisma.semanasLiturgicas.findMany({
    where: { tempo: 'natal', OR: [{ nome: '1ª Semana do Natal' }, { nome: '2ª Semana do Natal' }] },
    include: { dias: true },
  })
  for (const semana of antigas) {
    const diaIds = semana.dias.map((d) => d.id)
    if (diaIds.length) {
      await prisma.calendario.deleteMany({ where: { diaLiturgicoId: { in: diaIds } } })
      await prisma.cantoDia.deleteMany({ where: { diaId: { in: diaIds } } })
      await prisma.diasLiturgicos.deleteMany({ where: { id: { in: diaIds } } })
    }
    await prisma.semanasLiturgicas.delete({ where: { id: semana.id } })
    console.log(`  🗑️ Removida semana antiga: ${semana.nome}`)
  }

  // 2) Oitava do Natal (25/12 = 1º Dia → 26/12 = 2º ... 31/12 = 7º)
  for (let dia = 26; dia <= 31; dia++) {
    const nome = `${dia - 24}º Dia na Oitava do Natal`
    const existe = await prisma.diasLiturgicos.findFirst({ where: { nome } })
    if (existe) {
      await prisma.diasLiturgicos.update({
        where: { id: existe.id },
        data: { dataFixa: `12-${String(dia).padStart(2, '0')}`, tempo: 'natal', ordemDestaque: 20 },
      })
    } else {
      await prisma.diasLiturgicos.create({
        data: { nome, dataFixa: `12-${String(dia).padStart(2, '0')}`, tempo: 'natal', ordemDestaque: 20 },
      })
      console.log(`  ➕ Oitava: ${nome}`)
    }
  }

  // 3) Faixas antes/depois da Epifania
  const faixas: { numero: number; nome: string }[] = [
    { numero: 1, nome: 'Tempo do Natal antes da Epifania' },
    { numero: 2, nome: 'Tempo do Natal depois da Epifania' },
  ]
  for (const faixa of faixas) {
    let semana = await prisma.semanasLiturgicas.findFirst({ where: { nome: faixa.nome } })
    if (!semana) {
      semana = await prisma.semanasLiturgicas.create({ data: { nome: faixa.nome, numero: faixa.numero, tempo: 'natal' } })
      console.log(`  ➕ Semana: ${faixa.nome}`)
    }
    for (let dia = 1; dia <= 6; dia++) {
      const nome = `${DIAS_SEMANA_NOME[dia]} do ${faixa.nome}`
      const existe = await prisma.diasLiturgicos.findFirst({ where: { semanaId: semana.id, diaSemana: dia } })
      if (existe) {
        if (existe.nome !== nome) await prisma.diasLiturgicos.update({ where: { id: existe.id }, data: { nome } })
      } else {
        await prisma.diasLiturgicos.create({ data: { nome, semanaId: semana.id, diaSemana: dia } })
        console.log(`  ➕ ${nome}`)
      }
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
