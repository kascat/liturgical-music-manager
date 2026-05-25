/**
 * Utilitário de cálculo do Calendário Litúrgico
 * Calculates automatically which liturgical day corresponds to each civil date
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
  d.setUTCDate(d.getUTCDate() + dias)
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
  inicioAdvento: Date
  natal: Date
  sagradaFamilia: Date
  maeDeDeus: Date
  epifania: Date
  batismoSenhor: Date
  quartaCinzas: Date
  pascoa: Date
  ascensao: Date
  pentecostes: Date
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

  const nov30 = criarData(ano, 10, 30)
  const dow30 = nov30.getUTCDay()
  const diffAdvento = dow30 <= 3 ? -dow30 : 7 - dow30
  const inicioAdvento = addDias(nov30, diffAdvento)

  const natal = criarData(ano, 11, 25)

  let sagradaFamilia = cloneData(natal)
  let dias = 1
  while (sagradaFamilia.getUTCDay() !== 0 && dias <= 7) {
    sagradaFamilia = addDias(natal, dias++)
  }
  if (sagradaFamilia.getUTCDay() !== 0) {
    sagradaFamilia = criarData(ano, 11, 30)
  }

  const epifania = calcularEpifania(ano)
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
    maeDeDeus: criarData(ano + 1, 0, 1),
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
// ─────────────────────────────────────────────────────────────────────────────

export interface EntradaCalendario {
  data: string
  tempo: TempoLiturgico
  semanaNumero?: number
  diaSemana: number
  isEspecial: boolean
  especialNome?: string
  dataFixaMM_DD?: string
}

export function gerarCalendarioAno(ano: number): EntradaCalendario[] {
  const datas = calcularDatasLiturgicas(ano)
  const resultado: EntradaCalendario[] = []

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
  const natalAnoAnterior = criarData(d.getUTCFullYear() - 1, 11, 25)
  const batismoAtual = calcularBatismoSenhor(d.getUTCFullYear())
  if (
    d >= datas.natal ||
    (d >= natalAnoAnterior && d <= batismoAtual)
  ) {
    return 'natal'
  }

  const sabadoSanto = addDias(datas.pascoa, -1)
  if (d >= datas.quartaCinzas && d <= sabadoSanto) return 'quaresma'
  if (d >= datas.pascoa && d <= datas.pentecostes) return 'pascal'

  const vespecreNatal = addDias(datas.natal, -1)
  if (d >= datas.inicioAdvento && d <= vespecreNatal) return 'advento'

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

  if (tempo === 'advento') {
    const diffDias = Math.floor((d.getTime() - datas.inicioAdvento.getTime()) / 86400000)
    const semanaNumero = Math.floor(diffDias / 7) + 1
    return { semanaNumero: Math.min(semanaNumero, 4) }
  }

  if (tempo === 'natal') {
    if (dataStr === formatDate(datas.natal)) return { especial: 'Natal do Senhor' }
    if (dataStr === formatDate(datas.sagradaFamilia)) return { especial: 'Sagrada Família' }
    return { semanaNumero: d.getUTCDate() <= 31 && d.getUTCMonth() === 11 ? 1 : 2 }
  }

  if (tempo === 'quaresma') {
    const quartaCinzas = datas.quartaCinzas
    const diffDias = Math.floor((d.getTime() - quartaCinzas.getTime()) / 86400000)

    if (diffDias < 0) return {}
    if (diffDias === 0) return { especial: 'Quarta-feira de Cinzas' }
    if (diffDias === 1) return { especial: 'Quinta-feira após as Cinzas' }
    if (diffDias === 2) return { especial: 'Sexta-feira após as Cinzas' }
    if (diffDias === 3) return { especial: 'Sábado após as Cinzas' }

    const diasApos = diffDias - 4
    const semanaNumero = Math.floor(diasApos / 7) + 1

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

  if (tempo === 'pascal') {
    if (dataStr === formatDate(datas.pascoa)) return { especial: 'Domingo de Páscoa — Ressurreição do Senhor' }
    if (dataStr === formatDate(datas.ascensao)) return { especial: 'Ascensão do Senhor', semanaNumero: 7 }
    if (dataStr === formatDate(datas.pentecostes)) return { especial: 'Pentecostes', semanaNumero: 8 }

    const diffDias = Math.floor((d.getTime() - datas.pascoa.getTime()) / 86400000)
    const semanaNumero = Math.floor(diffDias / 7) + 1
    return { semanaNumero: Math.min(semanaNumero, 8) }
  }

  if (tempo === 'tempo_comum') {
    if (dataStr === formatDate(datas.santissimaTrindade)) return { especial: 'Santíssima Trindade' }
    if (dataStr === formatDate(datas.corpusChristi)) return { especial: 'Corpus Christi — Santíssimo Corpo e Sangue de Cristo' }
    if (dataStr === formatDate(datas.sagradoCoracao)) return { especial: 'Sagrado Coração de Jesus' }
    if (dataStr === formatDate(datas.imaculadoCoracaoMaria)) return { especial: 'Imaculado Coração de Maria' }
    if (dataStr === formatDate(datas.cristoRei)) return { especial: 'Cristo Rei do Universo' }

    const semanaNumero = calcularSemanaTempoComum(d, datas)
    return { semanaNumero }
  }

  return {}
}

function calcularSemanaTempoComum(d: Date, datas: DatasLiturgicas): number {
  const batismoAnoAtual = calcularBatismoSenhor(d.getUTCFullYear())
  const inicioTC1 = addDias(batismoAnoAtual, 1)

  if (d >= inicioTC1 && d < datas.quartaCinzas) {
    const diffDias = Math.floor((d.getTime() - inicioTC1.getTime()) / 86400000)
    const semana = Math.floor(diffDias / 7) + 2
    return Math.min(semana, 8)
  }

  if (d > datas.pentecostes) {
    const tercaAntesCinzas = addDias(datas.quartaCinzas, -1)
    const diasAntesCinzas = Math.floor(
      (tercaAntesCinzas.getTime() - inicioTC1.getTime()) / 86400000
    )

    const ultimaSemanaAntesQuaresma = Math.floor(diasAntesCinzas / 7) + 2
    const reinicioTC = addDias(datas.pentecostes, 1)
    const diffDias = Math.floor((d.getTime() - reinicioTC.getTime()) / 86400000)
    const semanasDepoisPentecostes = Math.floor(diffDias / 7) + 1

    return Math.min(
      ultimaSemanaAntesQuaresma + semanasDepoisPentecostes,
      34
    )
  }

  return 1
}

export function calcularEpifania(ano: number): Date {
  for (let dia = 2; dia <= 8; dia++) {
    const d = criarData(ano, 0, dia)
    if (d.getUTCDay() === 0) return d
  }
  return criarData(ano, 0, 6)
}

export function calcularBatismoSenhor(ano: number): Date {
  const epifania = calcularEpifania(ano)

  if (epifania.getUTCDate() >= 7) {
    return addDias(epifania, 1)
  }

  let batismo = addDias(epifania, 1)
  while (batismo.getUTCDay() !== 0) {
    batismo = addDias(batismo, 1)
  }

  return batismo
}

// ─────────────────────────────────────────────────────────────────────────────
// FUNÇÃO PRINCIPAL DE LEITURA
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
  const datas = calcularDatasLiturgicas(d.getUTCFullYear())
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
