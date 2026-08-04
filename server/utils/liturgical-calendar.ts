/**
 * Utilitário de cálculo do Calendário Litúrgico (motor único)
 *
 * Regras do Ano Litúrgico no Brasil (Rito Romano) — ver
 * `docs/calendario-liturgico-brasil.md` (fonte das datas/regras) e
 * `docs/calendario-liturgico.md` (como está implementado).
 *
 * - Datas móveis são mapeadas por `identificador` (coluna `DiasLiturgicos.identificador`).
 * - Tempo Comum: 1ª parte começa na 2ª feira após o Batismo do Senhor; 2ª parte é
 *   calculada regressivamente a partir de Cristo Rei (sempre a 34ª semana).
 * - Este arquivo é a ÚNICA fonte das regras de cálculo. Rotas apenas consomem
 *   `obterQueryDiaLiturgico`/`gerarCalendarioAno`.
 * - As funções puras (datas, tempos, identificadores) não dependem do banco;
 *   o Prisma é carregado dinamicamente apenas no gerador (`gerarCalendarioAno`).
 */

// NOTA: não importar prisma no topo — mantém o módulo testável sem banco.

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

export type TempoLiturgico =
  | 'advento'
  | 'natal'
  | 'tempo_comum'
  | 'quaresma'
  | 'pascal'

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

export interface QueryDiaLiturgico {
  tempo: TempoLiturgico
  semanaNumero?: number
  diaSemana: number // 0=Dom ... 6=Sab
  identificador?: string
  dataFixaMM_DD: string
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS DE DATA (sempre UTC, hora 12:00)
// ─────────────────────────────────────────────────────────────────────────────

function criarData(ano: number, mes: number, dia: number): Date {
  return new Date(Date.UTC(ano, mes, dia, 12, 0, 0, 0))
}

function cloneData(date: Date): Date {
  return criarData(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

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

const MS_DIA = 86400000

// ─────────────────────────────────────────────────────────────────────────────
// PÁSCOA (Computus Gregoriano)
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

export function calcularEpifania(ano: number): Date {
  for (let dia = 2; dia <= 8; dia++) {
    const d = criarData(ano, 0, dia)
    if (d.getUTCDay() === 0) return d
  }
  return criarData(ano, 0, 6)
}

export function calcularBatismoSenhor(ano: number): Date {
  const epifania = calcularEpifania(ano)

  // Se Epifania >= 7/jan, Batismo na segunda-feira seguinte (8 ou 9/jan)
  if (epifania.getUTCDate() >= 7) {
    return addDias(epifania, 1)
  }

  let batismo = addDias(epifania, 1)
  while (batismo.getUTCDay() !== 0) {
    batismo = addDias(batismo, 1)
  }
  return batismo
}

export function calcularDatasLiturgicas(ano: number): DatasLiturgicas {
  const pascoa = calcularPascoa(ano)

  // Advento: domingo mais próximo de 30/nov
  const nov30 = criarData(ano, 10, 30)
  const dow30 = nov30.getUTCDay()
  const diffAdvento = dow30 <= 3 ? -dow30 : 7 - dow30
  const inicioAdvento = addDias(nov30, diffAdvento)

  const natal = criarData(ano, 11, 25)

  // Sagrada Família: domingo dentro da oitava de Natal (ou 30/dez se Natal é domingo)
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

  // Quarta de Cinzas: Páscoa − 46
  const quartaCinzas = addDias(pascoa, -46)

  // Ascensão: celebrada no domingo no Brasil (Páscoa + 42; quinta seria Páscoa + 39)
  const ascensao = addDias(pascoa, 42)

  const pentecostes = addDias(pascoa, 49)
  const santissimaTrindade = addDias(pentecostes, 7)
  const corpusChristi = addDias(pentecostes, 11)
  const sagradoCoracao = addDias(corpusChristi, 8)
  const imaculadoCoracaoMaria = addDias(sagradoCoracao, 1)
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
// TEMPO LITÚRGICO DE UMA DATA
// ─────────────────────────────────────────────────────────────────────────────

function determinarTempo(d: Date, datas: DatasLiturgicas): TempoLiturgico {
  const natalAnoAnterior = criarData(d.getUTCFullYear() - 1, 11, 25)
  const batismoAtual = calcularBatismoSenhor(d.getUTCFullYear())

  if (d >= datas.natal || (d >= natalAnoAnterior && d <= batismoAtual)) {
    return 'natal'
  }

  const sabadoSanto = addDias(datas.pascoa, -1)
  if (d >= datas.quartaCinzas && d <= sabadoSanto) return 'quaresma'
  if (d >= datas.pascoa && d <= datas.pentecostes) return 'pascal'

  const vesperaNatal = addDias(datas.natal, -1)
  if (d >= datas.inicioAdvento && d <= vesperaNatal) return 'advento'

  return 'tempo_comum'
}

// ─────────────────────────────────────────────────────────────────────────────
// NÚMERO DA SEMANA POR TEMPO
// ─────────────────────────────────────────────────────────────────────────────

function calcularSemanaEEspecial(
  d: Date,
  datas: DatasLiturgicas,
  tempo: TempoLiturgico
): { semanaNumero?: number } {
  if (tempo === 'advento') {
    const diffDias = Math.floor((d.getTime() - datas.inicioAdvento.getTime()) / MS_DIA)
    return { semanaNumero: Math.min(Math.floor(diffDias / 7) + 1, 4) }
  }

  if (tempo === 'natal') {
    // Dezembro (25 = Natal, 26-31 = Oitava): resolvidos por dataFixa no gerador.
    if (d.getUTCMonth() === 11) return {}
    // 01/01 (Maria, Mãe de Deus), Epifania e Batismo: resolvidos por identificador.
    if (d.getUTCDate() === 1) return {}
    if (d.getTime() === datas.epifania.getTime()) return {}
    if (d.getTime() === datas.batismoSenhor.getTime()) return {}
    // Faixas do Tempo do Natal (só existem entre 01/01 e o Batismo):
    //   antes da Epifania (jan/02 até a véspera) e depois da Epifania.
    if (d.getTime() < datas.epifania.getTime()) return { semanaNumero: 1 }
    return { semanaNumero: 2 }
  }

  if (tempo === 'quaresma') {
    const diffDias = Math.floor((d.getTime() - datas.quartaCinzas.getTime()) / MS_DIA)
    if (diffDias < 0) return {}
    // Quarta de Cinzas (identificador) e dias pós-Cinzas (avulsos) não têm semana.
    if (diffDias <= 3) return {}
    const diasApos = diffDias - 4
    const semanaNumero = Math.floor(diasApos / 7) + 1
    return { semanaNumero: Math.min(semanaNumero, 6) }
  }

  if (tempo === 'pascal') {
    // Páscoa, Ascensão e Pentecostes são resolvidos por identificador.
    const diffDias = Math.floor((d.getTime() - datas.pascoa.getTime()) / MS_DIA)
    const semanaNumero = Math.floor(diffDias / 7) + 1
    return { semanaNumero: Math.min(semanaNumero, 8) }
  }

  if (tempo === 'tempo_comum') {
    return { semanaNumero: calcularSemanaTempoComum(d, datas) }
  }

  return {}
}

/**
 * Número da semana do Tempo Comum.
 * A semana vai de domingo a sábado: o **domingo inicia a semana**, então todos os
 * dias após o domingo continuam na mesma semana (`weekSunday = d - dow(d)`).
 * - 1ª parte: começa na 2ª feira após o Batismo do Senhor; o domingo seguinte ao
 *   Batismo é o "2º Domingo" → semana = 2 + floor((weekSunday - firstSunday)/7).
 *   A 1ª semana é parcial (sem domingo), quando weekSunday < início do TC.
 * - 2ª parte: regressiva a partir de Cristo Rei, que é SEMPRE a 34ª semana.
 */
function calcularSemanaTempoComum(d: Date, datas: DatasLiturgicas): number {
  const inicioTC1 = addDias(datas.batismoSenhor, 1) // 2ª feira após o Batismo
  const weekSunday = addDias(d, -d.getUTCDay()) // domingo que inicia a semana de d

  if (d >= inicioTC1 && d < datas.quartaCinzas) {
    if (weekSunday < inicioTC1) return 1
    const firstSunday = addDias(inicioTC1, 7 - inicioTC1.getUTCDay()) // 2º Domingo do TC
    const diffSemanas = Math.floor((weekSunday.getTime() - firstSunday.getTime()) / (7 * MS_DIA))
    return 2 + diffSemanas
  }

  if (d > datas.pentecostes) {
    const diasAteFim = Math.floor((datas.cristoRei.getTime() - weekSunday.getTime()) / MS_DIA)
    const domingosAteFim = Math.floor(diasAteFim / 7) + 1
    return 34 - (domingosAteFim - 1)
  }

  return 1
}

// ─────────────────────────────────────────────────────────────────────────────
// IDENTIFICADORES DE DATAS MÓVEIS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Mapeia a data real (YYYY-MM-DD) de cada identificador de data móvel no ano civil `ano`.
 * A lista de identificadores fica em `constants/liturgia.ts` (`IDENTIFICADORES_MOVEIS`).
 */
export function mapIdentificadoresPorData(ano: number): Map<string, string> {
  const datas = calcularDatasLiturgicas(ano)
  const mapa = new Map<string, string>() // dateStr -> IDENT

  // Núcleo Pascal
  mapa.set(formatDate(addDias(datas.pascoa, -7)), 'DOMINGO_RAMOS')
  mapa.set(formatDate(datas.quartaCinzas), 'QUARTA_CINZAS')
  mapa.set(formatDate(datas.pascoa), 'PASCOA')
  mapa.set(formatDate(datas.ascensao), 'ASCENSAO')
  mapa.set(formatDate(datas.pentecostes), 'PENTECOSTES')
  mapa.set(formatDate(addDias(datas.pentecostes, 7)), 'SANTISSIMA_TRINDADE')
  mapa.set(formatDate(addDias(datas.pentecostes, 11)), 'CORPUS_CHRISTI')
  mapa.set(formatDate(addDias(datas.pentecostes, 19)), 'SAGRADO_CORACAO') // Corpus + 8
  mapa.set(formatDate(addDias(datas.pentecostes, 20)), 'IMACULADO_CORACAO_MARIA')

  // Pós-Pentecostes (Tempo Comum — 2ª parte)
  mapa.set(formatDate(addDias(datas.pentecostes, 1)), 'MAE_DA_IGREJA')          // 2ª feira
  mapa.set(formatDate(addDias(datas.pentecostes, 4)), 'JESUS_SUMO_SACERDOTE')   // 5ª feira

  // Ciclo do Natal
  mapa.set(formatDate(criarData(ano, 0, 1)), 'MAE_DE_DEUS') // Maria, Mãe de Deus
  // Epifania no Brasil: domingo entre 2 e 8 de janeiro
  for (let dia = 2; dia <= 8; dia++) {
    const d = criarData(ano, 0, dia)
    if (d.getUTCDay() === 0) {
      mapa.set(formatDate(d), 'EPIFANIA')
      // Batismo: se Epifania >= 7 → segunda-feira seguinte; senão, domingo seguinte
      if (dia >= 7) {
        mapa.set(formatDate(addDias(d, 1)), 'BATISMO_DO_SENHOR')
      } else {
        let x = addDias(d, 1)
        while (x.getUTCDay() !== 0) x = addDias(x, 1)
        mapa.set(formatDate(x), 'BATISMO_DO_SENHOR')
      }
      break
    }
  }

  // Sagrada Família: domingo dentro da oitava do Natal; se 25/12 cair no domingo, 30/12
  const natal = datas.natal
  let sagradaFamilia = cloneData(natal)
  let dias = 1
  while (sagradaFamilia.getUTCDay() !== 0 && dias <= 7) {
    sagradaFamilia = addDias(natal, dias++)
  }
  if (sagradaFamilia.getUTCDay() === 0) {
    mapa.set(formatDate(sagradaFamilia), 'SAGRADA_FAMILIA')
  } else {
    mapa.set(formatDate(criarData(ano, 11, 30)), 'SAGRADA_FAMILIA')
  }

  // Cristo Rei: último domingo do Tempo Comum (domingo anterior ao Advento)
  mapa.set(formatDate(datas.cristoRei), 'CRISTO_REI')

  // Transferências para o domingo no Brasil: São Pedro e São Paulo (29/06),
  // Assunção (15/08), Todos os Santos (01/11) — DOMINGO MAIS PRÓXIMO
  // (anterior se cair de 2ª a 4ª; seguinte se cair de 5ª a sábado; se já for domingo, permanece).
  const transferencias: Array<{ mes: number; dia: number; ident: string }> = [
    { mes: 5, dia: 29, ident: 'SAO_PEDRO_E_SAO_PAULO' },
    { mes: 7, dia: 15, ident: 'ASSUNCAO' },
    { mes: 10, dia: 1, ident: 'TODOS_OS_SANTOS' },
  ]
  for (const t of transferencias) {
    const fixa = criarData(ano, t.mes, t.dia)
    const dow = fixa.getUTCDay()
    // domingo mais próximo: anterior (dow 1-3) ou seguinte (dow 4-6); dow 0 permanece
    const x = dow === 0 ? cloneData(fixa) : dow <= 3 ? addDias(fixa, -dow) : addDias(fixa, 7 - dow)
    mapa.set(formatDate(x), t.ident)
  }

  // Domingo da Palavra de Deus: 3º domingo do Tempo Comum.
  // Reservado: não há dia litúrgico próprio no seed (é tema do 3º domingo do TC),
  // portanto o gerador resolve a data normalmente pela semana.
  let encontrados = 0
  for (let dia = 10; dia <= 31; dia++) {
    const d = criarData(ano, 0, dia)
    if (d.getUTCDay() === 0) {
      encontrados++
      if (encontrados === 3) {
        mapa.set(formatDate(d), 'DOMINGO_PALAVRA_DE_DEUS')
        break
      }
    }
  }

  return mapa
}

// ─────────────────────────────────────────────────────────────────────────────
// FUNÇÃO PRINCIPAL DE LEITURA
// ─────────────────────────────────────────────────────────────────────────────

export function obterQueryDiaLiturgico(dataStr: string): QueryDiaLiturgico {
  const d = dateFromStr(dataStr)
  const ano = d.getUTCFullYear()
  return montarQuery(d, calcularDatasLiturgicas(ano), mapIdentificadoresPorData(ano))
}

function montarQuery(
  d: Date,
  datas: DatasLiturgicas,
  mapaIdent: Map<string, string>
): QueryDiaLiturgico {
  const tempo = determinarTempo(d, datas)
  const { semanaNumero } = calcularSemanaEEspecial(d, datas, tempo)

  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')

  return {
    tempo,
    semanaNumero,
    diaSemana: d.getUTCDay(),
    identificador: mapaIdent.get(formatDate(d)),
    dataFixaMM_DD: `${mm}-${dd}`,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TRANSFERÊNCIA DE SOLENIDADES FIXAS (precedência sobre domingos fortes)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Data para onde uma solenidade fixa (`dataFixa` MM-DD) deve ser transferida no
 * ano, ou `null` se permanece na própria data.
 *
 * Regras (CNBB / Normas Universais do Ano Litúrgico):
 * - Domingos de Advento, Quaresma e Páscoa têm precedência sobre solenidades.
 * - Regra geral: a solenidade transfere para a 2ª-feira seguinte.
 * - Exceções que NÃO transferem (assumem o domingo): Natal (12-25) e Imaculada
 *   Conceição (12-08).
 * - São José (03-19): se cair em Domingo de Ramos ou na Semana Santa → sábado
 *   anterior ao Domingo de Ramos; senão, em domingo forte → 2ª-feira seguinte.
 * - Anunciação (03-25): se cair em Domingo de Ramos, Semana Santa ou Oitava da
 *   Páscoa → 2ª-feira após o 2º Domingo da Páscoa (Páscoa + 8); senão, em
 *   domingo forte → 2ª-feira seguinte.
 */
export function calcularDestinoSolenidade(
  d: Date,
  datas: DatasLiturgicas,
  dataFixa: string
): string | null {
  if (dataFixa === '12-08' || dataFixa === '12-25') return null

  const dow = d.getUTCDay()
  const tempo = determinarTempo(d, datas)
  const ramos = addDias(datas.pascoa, -7)
  const sabadoSanto = addDias(datas.pascoa, -1)

  if (dataFixa === '03-19') {
    if (d >= ramos && d <= sabadoSanto) return formatDate(addDias(ramos, -1))
    if (dow === 0 && (tempo === 'quaresma' || tempo === 'pascal' || tempo === 'advento')) {
      return formatDate(addDias(d, 1))
    }
    return null
  }

  if (dataFixa === '03-25') {
    const sabadoOitava = addDias(datas.pascoa, 6)
    if ((d >= ramos && d <= sabadoSanto) || (d >= datas.pascoa && d <= sabadoOitava)) {
      return formatDate(addDias(datas.pascoa, 8))
    }
    if (dow === 0 && (tempo === 'quaresma' || tempo === 'pascal' || tempo === 'advento')) {
      return formatDate(addDias(d, 1))
    }
    return null
  }

  if (dow === 0 && (tempo === 'advento' || tempo === 'quaresma' || tempo === 'pascal')) {
    return formatDate(addDias(d, 1))
  }
  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// GERADOR DO ANO (persistência lazy da tabela Calendario)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Popula a tabela `Calendario` para um ano inteiro. Ordem de associação:
 * 1) datas fixas (dataFixa MM-DD); 2) datas móveis (identificador);
 * 3) solenidades transferidas (chegando); 4) dia regular da semana
 * (semana + dia da semana); 5) dia avulso (tempo + dia).
 *
 * As etapas 4 e 5 (dias "comuns") são SEMPRE executadas, mesmo quando há dia
 * especial na mesma data: assim o domingo/féria nunca fica órfão (ex.: se um dia
 * especial for editado/removido/transferido), e a tela do dia mostra cantos dos
 * dois, com a prioridade (`ordemDestaque`) decidindo o título. IDs são
 * deduplicados.
 */
export async function gerarCalendarioAno(ano: number): Promise<number> {
  const { prisma } = await import('~/server/utils/prisma')
  const datas = calcularDatasLiturgicas(ano)
  const mapaIdent = mapIdentificadoresPorData(ano)
  const { saindo, chegando } = await calcularTransferenciasSolenidades(prisma, ano, datas, mapaIdent)
  let criados = 0

  const inicio = criarData(ano, 0, 1)
  const fim = criarData(ano, 11, 31)

  for (let d = cloneData(inicio); d <= fim; d = addDias(d, 1)) {
    const dataStr = formatDate(d)
    const q = montarQuery(d, datas, mapaIdent)
    const diasLiturgicos: number[] = []
    const adicionar = (id: number) => { if (!diasLiturgicos.includes(id)) diasLiturgicos.push(id) }

    // 1) Datas fixas por MM-DD (pode haver várias no mesmo dia)
    const saindoHoje = saindo.get(dataStr)
    const fixas = await prisma.diasLiturgicos.findMany({ where: { dataFixa: q.dataFixaMM_DD } })
    for (const f of fixas) {
      if (saindoHoje?.has(f.id)) continue // solenidade transferida para outra data
      adicionar(f.id)
    }

    // 2) Datas móveis por identificador
    if (q.identificador) {
      const moveis = await prisma.diasLiturgicos.findMany({ where: { identificador: q.identificador } })
      for (const m of moveis) adicionar(m.id)
    }

    // 3) Solenidades transferidas que chegam nesta data
    const chegandoHoje = chegando.get(dataStr)
    if (chegandoHoje) for (const id of chegandoHoje) adicionar(id)

    // 4) Dia regular da semana — SEMPRE gerado (mesmo com dia especial na data)
    if (q.semanaNumero !== undefined) {
      const diaRegular = await prisma.diasLiturgicos.findFirst({
        where: { semana: { numero: q.semanaNumero, tempo: q.tempo }, diaSemana: q.diaSemana },
      })
      if (diaRegular) adicionar(diaRegular.id)
    } else {
      // 5) Dia avulso por tempo/dia da semana (sem semanaId) — SEMPRE gerado
      const diaAvulso = await prisma.diasLiturgicos.findFirst({
        where: { semanaId: null, diaSemana: q.diaSemana, tempo: q.tempo },
      })
      if (diaAvulso) adicionar(diaAvulso.id)
    }

    for (const diaLiturgicoId of diasLiturgicos) {
      await prisma.calendario.upsert({
        where: { data_diaLiturgicoId: { data: dataStr, diaLiturgicoId } },
        update: {},
        create: { data: dataStr, ano, diaLiturgicoId },
      })
      criados++
    }
  }

  return criados
}

/**
 * Decide, para o ano, quais solenidades fixas (dataFixa + ordemDestaque >= 70)
 * devem sair do seu dia e para onde vão, por causa de domingos fortes.
 *
 * A transferência vai para o **primeiro dia livre seguinte** (em geral a 2ª-feira):
 * se a data inicial de destino já estiver ocupada por outra solenidade (fixa que
 * permanece, transferida, ou domingo de Advento/Quaresma/Páscoa), avança-se até o
 * próximo dia livre.
 *
 * Retorna `saindo` (origem → ids que saem) e `chegando` (destino → ids que entram).
 */
async function calcularTransferenciasSolenidades(
  prisma: any,
  ano: number,
  datas: DatasLiturgicas,
  mapaIdent: Map<string, string>
): Promise<{ saindo: Map<string, Set<number>>; chegando: Map<string, Set<number>> }> {
  const saindo = new Map<string, Set<number>>()
  const chegando = new Map<string, Set<number>>()

  const solenidades = await prisma.diasLiturgicos.findMany({
    where: { dataFixa: { not: null }, ordemDestaque: { gte: 70 } },
  })

  const ocupados = new Set<string>()
  const transferencias: Array<{ id: number; origem: string; destino: string }> = []

  for (const sol of solenidades) {
    const [mes, dia] = sol.dataFixa.split('-').map(Number)
    const dataSolem = criarData(ano, mes - 1, dia)
    const origem = formatDate(dataSolem)
    const destino = calcularDestinoSolenidade(dataSolem, datas, sol.dataFixa)
    if (destino) transferencias.push({ id: sol.id, origem, destino })
    else ocupados.add(origem) // solenidade permanece no próprio dia
  }

  const diaOcupado = (dataStr: string): boolean => {
    if (ocupados.has(dataStr) || chegando.has(dataStr)) return true
    const d = dateFromStr(dataStr)
    const q = montarQuery(d, datas, mapaIdent)
    return d.getUTCDay() === 0 && (q.tempo === 'advento' || q.tempo === 'quaresma' || q.tempo === 'pascal')
  }

  for (const t of transferencias) {
    let destino = t.destino
    let salvaguarda = 0
    while (diaOcupado(destino) && salvaguarda < 10) {
      destino = formatDate(addDias(dateFromStr(destino), 1))
      salvaguarda++
    }
    if (!saindo.has(t.origem)) saindo.set(t.origem, new Set())
    saindo.get(t.origem)!.add(t.id)
    if (!chegando.has(destino)) chegando.set(destino, new Set())
    chegando.get(destino)!.add(t.id)
  }

  return { saindo, chegando }
}
