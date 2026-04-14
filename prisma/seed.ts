import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Verificando seed...')

  // Verificação de segurança — nunca duplicar dados
  const totalDias = await prisma.diasLiturgicos.count()
  if (totalDias > 0) {
    console.log(`✅ Seed já executado (${totalDias} dias encontrados). Pulando.`)
    return
  }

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

  // Natal (2 semanas)
  const semanasNatal = [
    { nome: '1ª Semana do Natal', numero: 1, tempo: 'natal' },
    { nome: '2ª Semana do Natal', numero: 2, tempo: 'natal' },
  ]

  // Quaresma (6 semanas)
  const semanasQuaresma: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 6; i++) {
    semanasQuaresma.push({ nome: `${i}ª Semana da Quaresma`, numero: i, tempo: 'quaresma' })
  }

  // Pascal (8 semanas)
  const semanasPascal: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 8; i++) {
    semanasPascal.push({ nome: `${i}ª Semana do Tempo Pascal`, numero: i, tempo: 'pascal' })
  }

  // Tempo Comum (34 semanas)
  const semanasTempoComum: { nome: string; numero: number; tempo: string }[] = []
  for (let i = 1; i <= 34; i++) {
    semanasTempoComum.push({ nome: `${i}ª Semana do Tempo Comum`, numero: i, tempo: 'tempo_comum' })
  }

  const todasSemanas = [
    ...semanasAdvento,
    ...semanasNatal,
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
  // NATAL — dias especiais
  // ─────────────────────────────────────────────
  const diasFixosNatal = [
    { nome: 'Natal do Senhor', dataFixa: '12-25', tempo: 'natal' },
    { nome: 'Sagrada Família', dataFixa: null, tempo: 'natal' }, // domingo após Natal
    { nome: 'Maria, Mãe de Deus', dataFixa: '01-01', tempo: 'natal' },
    { nome: 'Epifania do Senhor', dataFixa: '01-06', tempo: 'natal' },
    { nome: 'Batismo do Senhor', dataFixa: null, tempo: 'natal' },
  ]

  for (const dia of diasFixosNatal) {
    await prisma.diasLiturgicos.create({ data: dia })
  }

  // Semanas do Natal (dias comuns)
  for (let semana = 1; semana <= 2; semana++) {
    const semanaId = semanasMap.get(`natal-${semana}`)!
    for (let dia = 1; dia <= 6; dia++) {
      // Sem domingo (já são solenidades)
      const nomeDia = diasSemanaMap[dia]
      const ordinal = semana === 1 ? '1ª' : '2ª'
      await prisma.diasLiturgicos.create({
        data: {
          nome: `${nomeDia} da ${ordinal} Semana do Natal`,
          semanaId,
          diaSemana: dia,
        },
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
      // Pular Pentecostes e Ascensão do Senhor (semana 7 e 8, domingo)
      if ((semana === 7 || semana === 8) && dia === 0) continue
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

  // ─────────────────────────────────────────────
  // SOLENIDADES E FESTAS FIXAS
  // ─────────────────────────────────────────────
  console.log('Criando solenidades e festas fixas...')

  const solenidadesFixas = [
    // Janeiro
    { nome: 'São Sebastião, mártir', dataFixa: '01-20', tempo: 'tempo_comum' },
    { nome: 'São Francisco de Sales, bispo e doutor', dataFixa: '01-24', tempo: 'tempo_comum' },
    { nome: 'Conversão de São Paulo, apóstolo', dataFixa: '01-25', tempo: 'tempo_comum' },
    // Fevereiro
    { nome: 'Apresentação do Senhor', dataFixa: '02-02', tempo: 'tempo_comum' },
    { nome: 'Santa Brígida', dataFixa: '02-01', tempo: 'tempo_comum' },
    // Março
    { nome: 'São José, esposo da Virgem Maria', dataFixa: '03-19', tempo: 'quaresma' },
    { nome: 'Anunciação do Senhor', dataFixa: '03-25', tempo: 'quaresma' },
    // Abril
    { nome: 'São Marcos, evangelista', dataFixa: '04-25', tempo: 'pascal' },
    // Maio
    { nome: 'São Filipe e São Tiago, apóstolos', dataFixa: '05-03', tempo: 'pascal' },
    { nome: 'Nossa Senhora de Fátima', dataFixa: '05-13', tempo: 'pascal' },
    { nome: 'São Bernardino de Siena', dataFixa: '05-20', tempo: 'pascal' },
    { nome: 'Nossa Senhora Auxiliadora', dataFixa: '05-24', tempo: 'pascal' },
    { nome: 'Visitação de Nossa Senhora', dataFixa: '05-31', tempo: 'pascal' },
    // Junho
    { nome: 'Sagrado Coração de Jesus', dataFixa: null, tempo: 'tempo_comum' }, // móvel
    { nome: 'Imaculado Coração de Maria', dataFixa: null, tempo: 'tempo_comum' }, // móvel
    { nome: 'Natividade de São João Batista', dataFixa: '06-24', tempo: 'tempo_comum' },
    { nome: 'Santos Pedro e Paulo, apóstolos', dataFixa: '06-29', tempo: 'tempo_comum' },
    // Julho
    { nome: 'Santo Tomás, apóstolo', dataFixa: '07-03', tempo: 'tempo_comum' },
    { nome: 'Santa Maria Goretti', dataFixa: '07-06', tempo: 'tempo_comum' },
    { nome: 'São Bento, abade', dataFixa: '07-11', tempo: 'tempo_comum' },
    { nome: 'Nossa Senhora do Carmo', dataFixa: '07-16', tempo: 'tempo_comum' },
    { nome: 'Santa Margarida Maria Alacoque', dataFixa: '07-22', tempo: 'tempo_comum' },
    { nome: 'São Tiago, apóstolo', dataFixa: '07-25', tempo: 'tempo_comum' },
    { nome: 'Santos Joaquim e Ana', dataFixa: '07-26', tempo: 'tempo_comum' },
    // Agosto
    { nome: 'Santo Afonso Maria de Ligório', dataFixa: '08-01', tempo: 'tempo_comum' },
    { nome: 'Transfiguração do Senhor', dataFixa: '08-06', tempo: 'tempo_comum' },
    { nome: 'Santo Domingos de Gusmão', dataFixa: '08-08', tempo: 'tempo_comum' },
    { nome: 'São Lourenço, diácono e mártir', dataFixa: '08-10', tempo: 'tempo_comum' },
    { nome: 'Santa Clara de Assis', dataFixa: '08-11', tempo: 'tempo_comum' },
    { nome: 'Assunção de Nossa Senhora', dataFixa: '08-15', tempo: 'tempo_comum' },
    { nome: 'São Pio X, papa', dataFixa: '08-21', tempo: 'tempo_comum' },
    { nome: 'São Bartolomeu, apóstolo', dataFixa: '08-24', tempo: 'tempo_comum' },
    { nome: 'Santa Mônica', dataFixa: '08-27', tempo: 'tempo_comum' },
    { nome: 'Santo Agostinho, bispo e doutor', dataFixa: '08-28', tempo: 'tempo_comum' },
    // Setembro
    { nome: 'Natividade de Nossa Senhora', dataFixa: '09-08', tempo: 'tempo_comum' },
    { nome: 'Exaltação da Santa Cruz', dataFixa: '09-14', tempo: 'tempo_comum' },
    { nome: 'Nossa Senhora das Dores', dataFixa: '09-15', tempo: 'tempo_comum' },
    { nome: 'São Mateus, apóstolo e evangelista', dataFixa: '09-21', tempo: 'tempo_comum' },
    { nome: 'São Miguel, São Gabriel e São Rafael', dataFixa: '09-29', tempo: 'tempo_comum' },
    { nome: 'São Jerônimo, presbítero e doutor', dataFixa: '09-30', tempo: 'tempo_comum' },
    // Outubro
    { nome: 'Santa Teresinha do Menino Jesus', dataFixa: '10-01', tempo: 'tempo_comum' },
    { nome: 'São Francisco de Assis', dataFixa: '10-04', tempo: 'tempo_comum' },
    { nome: 'Nossa Senhora do Rosário', dataFixa: '10-07', tempo: 'tempo_comum' },
    { nome: 'São Lucas, evangelista', dataFixa: '10-18', tempo: 'tempo_comum' },
    { nome: 'São João Paulo II, papa', dataFixa: '10-22', tempo: 'tempo_comum' },
    { nome: 'Santos Simão e Judas, apóstolos', dataFixa: '10-28', tempo: 'tempo_comum' },
    { nome: 'Todos os Santos', dataFixa: '11-01', tempo: 'tempo_comum' },
    // Novembro
    { nome: 'Fiéis Defuntos (Finados)', dataFixa: '11-02', tempo: 'tempo_comum' },
    { nome: 'São Carlos Borromeo', dataFixa: '11-04', tempo: 'tempo_comum' },
    { nome: 'São Pio de Pietrelcina (Padre Pio)', dataFixa: '11-16', tempo: 'tempo_comum' },
    { nome: 'Dedicação da Basílica de Latrão', dataFixa: '11-09', tempo: 'tempo_comum' },
    { nome: 'São Martinho de Tours', dataFixa: '11-11', tempo: 'tempo_comum' },
    { nome: 'São João Crisóstomo, bispo e doutor', dataFixa: '11-13', tempo: 'tempo_comum' },
    { nome: 'São Alberto Magno', dataFixa: '11-15', tempo: 'tempo_comum' },
    { nome: 'Santa Isabel da Hungria', dataFixa: '11-17', tempo: 'tempo_comum' },
    { nome: 'Apresentação de Nossa Senhora', dataFixa: '11-21', tempo: 'advento' },
    { nome: 'São André, apóstolo', dataFixa: '11-30', tempo: 'advento' },
    // Dezembro
    { nome: 'São Francisco Xavier', dataFixa: '12-03', tempo: 'advento' },
    { nome: 'Imaculada Conceição de Nossa Senhora', dataFixa: '12-08', tempo: 'advento' },
    { nome: 'Nossa Senhora de Guadalupe', dataFixa: '12-12', tempo: 'advento' },
    { nome: 'Santa Luzia', dataFixa: '12-13', tempo: 'advento' },
    { nome: 'São João da Cruz, presbítero e doutor', dataFixa: '12-14', tempo: 'advento' },
    // Solenidades móveis do Tempo Comum
    { nome: 'Santíssima Trindade', dataFixa: null, tempo: 'tempo_comum' },
    { nome: 'Corpus Christi — Santíssimo Corpo e Sangue de Cristo', dataFixa: null, tempo: 'tempo_comum' },
    { nome: 'Cristo Rei do Universo', dataFixa: null, tempo: 'tempo_comum' },
    // Aparecida
    { nome: 'Nossa Senhora Aparecida — Padroeira do Brasil', dataFixa: '10-12', tempo: 'tempo_comum' },
  ]

  for (const s of solenidadesFixas) {
    await prisma.diasLiturgicos.create({ data: s })
  }

  console.log('✅ Seed concluído com sucesso!')
  console.log('\n📊 Resumo:')
  console.log(`  Semanas: ${await prisma.semanasLiturgicas.count()}`)
  console.log(`  Dias litúrgicos: ${await prisma.diasLiturgicos.count()}`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
