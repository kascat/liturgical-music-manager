/**
 * Utilitário de cálculo do Calendário Litúrgico
 * Calcula automaticamente qual dia litúrgico corresponde a cada data civil
 */

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

export type TempoLiturgico =
  | 'advento'
  | 'natal'
  | 'tempo_comum'
  | 'quaresma'
  | 'pascal'

export interface DiaCalculado {
  data: string           // YYYY-MM-DD
  tempo: TempoLiturgico
  semanaNumero?: number  // número da semana dentro do tempo
  diaSemana: number      // 0=Dom ... 6=Sab
  especial?: string      // nome do dia especial/solenidade se houver
}

// ─────────────────────────────────────────────────────────────────────────────
// ALGORITMO DE PÁSCOA (Computus Gregoriano)
// ─────────────────────────────────────────────────────────────────────────────

export function calcularPascoa(ano: number): Date {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return criarData(ano, mes - 1, dia)
}

// ─────────────────────────────────────────────────────────────────────────────
// DATAS MÓVEIS DO ANO LITÚRGICO
// ─────────────────────────────────────────────────────────────────────────────

function addDias(data: Date, dias: number): Date {
  const d = cloneData(data)
  d.setDate(d.getUTCDate() + dias)
  return d
}

function formatDate(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')

  return `${y}-${m}-${day}`
}

function dateFromStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return criarData(y, m - 1, d)
}

export interface DatasLiturgicas {
  ano: number
  // Advento
  inicioAdvento: Date
  // Natal
  natal: Date        // 25/12
  sagradaFamilia: Date
  maeDeDeus: Date   // 01/01
  epifania: Date     // 06/01
  batismoSenhor: Date
  // Quaresma
  quartaCinzas: Date
  // Páscoa
  pascoa: Date
  ascensao: Date
  pentecostes: Date
  // Pós-Pentecostes
  santissimaTrindade: Date
  corpusChristi: Date
  sagradoCoracao: Date
  imaculadoCoracaoMaria: Date
  cristoRei: Date
}

function criarData(
  ano: number,
  mes: number,
  dia: number
): Date {
  return new Date(Date.UTC(ano, mes, dia, 12, 0, 0, 0))
}

function cloneData(date: Date): Date {
  return criarData(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  )
}

export function calcularDatasLiturgicas(ano: number): DatasLiturgicas {
  const pascoa = calcularPascoa(ano)

  // Advento: Domingo mais próximo de 30/11 (dentro do mesmo ano)
  const nov30 = criarData(ano, 10, 30)
  const dow30 = nov30.getUTCDay()
  const diffAdvento = dow30 <= 3 ? -dow30 : 7 - dow30
  const inicioAdvento = addDias(nov30, diffAdvento)

  // Natal
  const natal = criarData(ano, 11, 25)

  // Sagrada Família: domingo entre 25/12 e 01/01 (ou 30/12 se não houver domingo)
  let sagradaFamilia = cloneData(natal)
  let dias = 1
  while (sagradaFamilia.getUTCDay() !== 0 && dias <= 7) {
    sagradaFamilia = addDias(natal, dias++)
  }
  if (sagradaFamilia.getUTCDay() !== 0) {
    sagradaFamilia = criarData(ano, 11, 30)
  }

  // Batismo do Senhor: domingo após 06/01
  // const epifania = criarData(ano, 0, 6)
  const epifania = calcularEpifania(ano, true)
  const batismoSenhor = calcularBatismoSenhor(ano)

  // Quarta de Cinzas: Páscoa - 46
  const quartaCinzas = addDias(pascoa, -46)

  // Ascensão: Páscoa + 39, Quinta-feira porém celebrado no domíngo = Páscoa + 42
  const ascensao = addDias(pascoa, 42)

  // Pentecostes: Páscoa + 49
  const pentecostes = addDias(pascoa, 49)

  // Santíssima Trindade: Pentecostes + 7
  const santissimaTrindade = addDias(pentecostes, 7)

  // Corpus Christi: Pentecostes + 11 (Quinta-feira)
  const corpusChristi = addDias(pentecostes, 11)

  // Sagrado Coração: Corpus Christi + 8 (Sexta-feira)
  const sagradoCoracao = addDias(corpusChristi, 8)

  // Imaculado Coração de Maria: dia após Sagrado Coração (Sábado)
  const imaculadoCoracaoMaria = addDias(sagradoCoracao, 1)

  // Cristo Rei: último domingo antes de 01/12 = 4 domingos antes de 01/12
  // = domingo da 34ª semana do Tempo Comum = domingo antes do Advento
  const cristoRei = addDias(inicioAdvento, -7)

  return {
    ano,
    inicioAdvento,
    natal,
    sagradaFamilia,
    maeDeDeus: criarData(ano + 1, 0, 1), // 01/01 do próximo ano
    epifania,
    batismoSenhor,
    quartaCinzas,
    pascoa,
    ascensao,
    pentecostes,
    santissimaTrindade,
    corpusChristi,
    sagradoCoracao,
    imaculadoCoracaoMaria,
    cristoRei,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GERAR CALENDÁRIO COMPLETO PARA UM ANO
// Retorna um Map: 'YYYY-MM-DD' → array de IDs de dias litúrgicos
// ─────────────────────────────────────────────────────────────────────────────

export interface EntradaCalendario {
  data: string
  tempo: TempoLiturgico
  semanaNumero?: number
  diaSemana: number
  isEspecial: boolean
  especialNome?: string
  dataFixaMM_DD?: string // para dias fixos como solenidades
}

export function gerarCalendarioAno(ano: number): EntradaCalendario[] {
  const datas = calcularDatasLiturgicas(ano)
  const resultado: EntradaCalendario[] = []

  // Iterar por todos os dias do ano
  const inicio = criarData(ano, 0, 1)
  const fim = criarData(ano, 11, 31)

  for (let d = cloneData(inicio); d <= fim; d = addDias(d, 1)) {
    const dataStr = formatDate(d)
    const diaSemana = d.getUTCDay()
    const tempo = determinarTempo(d, datas)
    const { semanaNumero, especial } = calcularSemanaEEspecial(d, datas, tempo)

    resultado.push({
      data: dataStr,
      tempo,
      semanaNumero,
      diaSemana,
      isEspecial: !!especial,
      especialNome: especial,
      dataFixaMM_DD: `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`,
    })
  }

  return resultado
}

// ─────────────────────────────────────────────────────────────────────────────
// DETERMINAR TEMPO LITÚRGICO DE UMA DATA
// ─────────────────────────────────────────────────────────────────────────────

function determinarTempo(d: Date, datas: DatasLiturgicas): TempoLiturgico {
  // Advento do ano anterior (novembro/dezembro do ano anterior)
  // — não precisa calcular aqui pois iteramos só no ano corrente

  // // Natal: 25/12 até Batismo do Senhor (não incluso)
  // // Mas o Batismo é em janeiro do ano seguinte, então:
  // // Natal = 25/12 em diante (até fim do ano)
  // if (
  //   d >= datas.natal ||
  //   (d.getUTCMonth() === 0 && d.getUTCDate() === 1) // 01/01 = Mãe de Deus, ainda natal
  // ) {
  //   // Para o ano atual, natal = 25/12 até fim do ano
  //   if (d >= datas.natal) return 'natal'
  // }
  // Natal: 25/12 até Batismo do Senhor
  const natalAnoAnterior = criarData(d.getFullYear() - 1, 11, 25)
  const batismoAtual = calcularBatismoSenhor(d.getFullYear())
  if (
    d >= datas.natal ||
    (d >= natalAnoAnterior && d <= batismoAtual)
  ) {
    return 'natal'
  }


  // Quaresma: Quarta de Cinzas até Sábado Santo (dia antes da Páscoa)
  const sabadoSanto = addDias(datas.pascoa, -1)
  if (d >= datas.quartaCinzas && d <= sabadoSanto) return 'quaresma'

  // Pascal: Domingo de Páscoa até Pentecostes
  if (d >= datas.pascoa && d <= datas.pentecostes) return 'pascal'

  // Advento: início do Advento até 24/12
  const vespecreNatal = addDias(datas.natal, -1)
  if (d >= datas.inicioAdvento && d <= vespecreNatal) return 'advento'

  // Resto = Tempo Comum
  return 'tempo_comum'
}

// ─────────────────────────────────────────────────────────────────────────────
// CALCULAR NÚMERO DA SEMANA E NOME ESPECIAL
// ─────────────────────────────────────────────────────────────────────────────

function calcularSemanaEEspecial(
  d: Date,
  datas: DatasLiturgicas,
  tempo: TempoLiturgico
): { semanaNumero?: number; especial?: string } {
  const dataStr = formatDate(d)

  // ── ADVENTO ──
  if (tempo === 'advento') {
    const diffDias = Math.floor((d.getTime() - datas.inicioAdvento.getTime()) / 86400000)
    const semanaNumero = Math.floor(diffDias / 7) + 1
    return { semanaNumero: Math.min(semanaNumero, 4) }
  }

  // ── NATAL ──
  if (tempo === 'natal') {
    if (dataStr === formatDate(datas.natal)) return { especial: 'Natal do Senhor' }
    if (dataStr === formatDate(datas.sagradaFamilia)) return { especial: 'Sagrada Família' }
    return { semanaNumero: d.getUTCDate() <= 31 && d.getUTCMonth() === 11 ? 1 : 2 }
  }

  // ── QUARESMA ──
  if (tempo === 'quaresma') {
    const quartaCinzas = datas.quartaCinzas
    const diffDias = Math.floor((d.getTime() - quartaCinzas.getTime()) / 86400000)

    // Dias antes da 1ª semana (Quarta, Quinta, Sexta, Sábado)
    if (diffDias < 0) return {}
    if (diffDias === 0) return { especial: 'Quarta-feira de Cinzas' }
    if (diffDias === 1) return { especial: 'Quinta-feira após as Cinzas' }
    if (diffDias === 2) return { especial: 'Sexta-feira após as Cinzas' }
    if (diffDias === 3) return { especial: 'Sábado após as Cinzas' }

    // 1ª domingo é diffDias=4 (domingo após cinzas)
    // Semana 1 começa no domingo após cinzas
    const diasApos = diffDias - 4
    const semanaNumero = Math.floor(diasApos / 7) + 1

    // Semana Santa (semana 6)
    if (semanaNumero >= 6) {
      const diasDaSemana = ['Domingo de Ramos', 'Segunda-feira Santa', 'Terça-feira Santa',
        'Quarta-feira Santa', 'Quinta-feira Santa — Missa da Ceia do Senhor',
        'Sexta-feira Santa — Paixão do Senhor', 'Sábado Santo — Vigília Pascal']
      const diaOffset = diasApos - 5 * 7
      if (diaOffset >= 0 && diaOffset <= 6) {
        return { semanaNumero: 6, especial: diasDaSemana[diaOffset] }
      }
    }
    return { semanaNumero: Math.min(semanaNumero, 6) }
  }

  // ── PASCAL ──
  if (tempo === 'pascal') {
    if (dataStr === formatDate(datas.pascoa)) return { especial: 'Domingo de Páscoa — Ressurreição do Senhor' }
    if (dataStr === formatDate(datas.ascensao)) return { especial: 'Ascensão do Senhor', semanaNumero: 7 }
    if (dataStr === formatDate(datas.pentecostes)) return { especial: 'Pentecostes', semanaNumero: 8 }

    const diffDias = Math.floor((d.getTime() - datas.pascoa.getTime()) / 86400000)
    const semanaNumero = Math.floor(diffDias / 7) + 1
    return { semanaNumero: Math.min(semanaNumero, 8) }
  }

  // ── TEMPO COMUM ──
  if (tempo === 'tempo_comum') {
    // Solenidades móveis
    if (dataStr === formatDate(datas.santissimaTrindade)) return { especial: 'Santíssima Trindade' }
    if (dataStr === formatDate(datas.corpusChristi)) return { especial: 'Corpus Christi — Santíssimo Corpo e Sangue de Cristo' }
    if (dataStr === formatDate(datas.sagradoCoracao)) return { especial: 'Sagrado Coração de Jesus' }
    if (dataStr === formatDate(datas.imaculadoCoracaoMaria)) return { especial: 'Imaculado Coração de Maria' }
    if (dataStr === formatDate(datas.cristoRei)) return { especial: 'Cristo Rei do Universo' }

    // Calcular semana do Tempo Comum
    // Tempo Comum 1ª parte: após Batismo do Senhor até Cinzas
    // Tempo Comum 2ª parte: após Pentecostes até Advento
    const semanaNumero = calcularSemanaTempoComum(d, datas)
    return { semanaNumero }
  }

  return {}
}

function calcularSemanaTempoComum(d: Date, datas: DatasLiturgicas): number {
  // Primeira parte do Tempo Comum começa na Segunda após o Batismo do Senhor
  // Batismo do Senhor = domingo, então TC começa segunda-feira seguinte

  // Para o Batismo do Senhor do ano ANTERIOR ao ano litúrgico atual
  // (pois o ano litúrgico começa no Advento do ano anterior)
  // Simplificação: calculamos pelo ano civil

  const batismoAnoAtual = calcularBatismoSenhor(d.getFullYear())
  const inicioTC1 = addDias(batismoAnoAtual, 1) // Segunda após Batismo

  if (d >= inicioTC1 && d < datas.quartaCinzas) {
    // 1ª parte do TC
    const diffDias = Math.floor((d.getTime() - inicioTC1.getTime()) / 86400000)
    // Semana 1 começa na segunda após Batismo, mas o domingo anterior (Batismo) é semana 1
    // Na prática: semana 2 começa no domingo seguinte
    const semana = Math.floor(diffDias / 7) + 2 // começa na semana 2 (semana 1 = Batismo)
    return Math.min(semana, 8)
  }

  // Cálculo abaixo não considera pausa do TC na Quaresma e Páscoa, lógica atualizada logo abaixo.
  // if (d > datas.pentecostes) {
  //   // 2ª parte do TC — continua de onde parou
  //   // A semana que continua após Pentecostes é calculada a partir da semana
  //   // que teria sido se não houvesse o tempo Pascal
  //   // Método: contar semanas a partir de uma data fixa de referência
  //
  //   // O Tempo Comum "base" começa na segunda após o Batismo do Senhor
  //   // e a semana do Pentecostes corresponde à semana que seria se tivesse continuado
  //   const baseDate = addDias(batismoAnoAtual, 1)
  //   const diffTotal = Math.floor((d.getTime() - baseDate.getTime()) / 86400000)
  //   const semanaBase = Math.floor(diffTotal / 7) + 2
  //
  //   // Subtrair as semanas do Tempo Pascal (aprox. 7 semanas perdidas)
  //   // Pentecostes = Páscoa + 49 dias ≈ 7 semanas
  //   // A semana do Pentecostes é a semana onde "retomamos"
  //   // Na prática, a semana após Pentecostes = semana após Pentecostes no calendário contínuo
  //   return Math.min(Math.max(semanaBase, 1), 34)
  // }

  // Novo Cálculo para considerar pausa do TC na Quaresma e Páscoa.
  if (d > datas.pentecostes) {
    // Semana em que o Tempo Comum parou antes da Quaresma
    const tercaAntesCinzas = addDias(datas.quartaCinzas, -1)
    const diasAntesCinzas = Math.floor(
      (tercaAntesCinzas.getTime() - inicioTC1.getTime()) / 86400000
    )

    const ultimaSemanaAntesQuaresma =
      Math.floor(diasAntesCinzas / 7) + 2

    // Segunda-feira após Pentecostes
    const reinicioTC = addDias(datas.pentecostes, 1)

    // Semanas decorridas desde retorno do TC
    const diffDias = Math.floor(
      (d.getTime() - reinicioTC.getTime()) / 86400000
    )

    const semanasDepoisPentecostes =
      Math.floor(diffDias / 7) + 1

    return Math.min(
      ultimaSemanaAntesQuaresma + semanasDepoisPentecostes,
      34
    )
  }

  return 1
}

function calcularEpifania(ano: number, geracao: any = false): Date {

  // Epifania celebrada no domingo entre 02 e 08 de janeiro
  // console.log('Vendo epifania')
  for (let dia = 2; dia <= 8; dia++) {
    // console.log('++++++++++++', dia)
    const d = criarData(ano, 0, dia)
    // console.log('--------', d.getUTCDay(), d)
    if (d.getUTCDay() === 0) {
      if (geracao) {
        console.log('geracao', d)
      }
      return d
    }
  }

  if (geracao) {
    console.log('DEFAULT')
  }
  return criarData(ano, 0, 6)
}

// function calcularBatismoSenhor(ano: number): Date {
//   // const epifania = criarData(ano, 0, 6)
//   const epifania = calcularEpifania(ano)
//   let batismo = addDias(epifania, 1)
//   while (batismo.getUTCDay() !== 0) {
//     batismo = addDias(batismo, 1)
//   }
//   return batismo
// }
function calcularBatismoSenhor(ano: number): Date {
  const epifania = calcularEpifania(ano)

  // Se Epifania cair em 7 ou 8 janeiro,
  // Batismo é na segunda-feira seguinte
  if (epifania.getUTCDate() >= 7) {
    return addDias(epifania, 1)
  }

  // Senão é no domingo seguinte
  let batismo = addDias(epifania, 1)

  while (batismo.getUTCDay() !== 0) {
    batismo = addDias(batismo, 1)
  }

  return batismo
}


// ─────────────────────────────────────────────────────────────────────────────
// FUNÇÃO PRINCIPAL: dado uma data, retornar query para o banco
// ─────────────────────────────────────────────────────────────────────────────

export interface QueryDiaLiturgico {
  tempo: TempoLiturgico
  semanaNumero?: number
  diaSemana: number
  especialNome?: string
  dataFixaMM_DD: string
}

export function obterQueryDiaLiturgico(dataStr: string): QueryDiaLiturgico {
  const d = dateFromStr(dataStr)
  const datas = calcularDatasLiturgicas(d.getFullYear())
  const tempo = determinarTempo(d, datas)
  const { semanaNumero, especial } = calcularSemanaEEspecial(d, datas, tempo)
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')

  return {
    tempo,
    semanaNumero,
    diaSemana: d.getUTCDay(),
    especialNome: especial,
    dataFixaMM_DD: `${mm}-${dd}`,
  }
}
