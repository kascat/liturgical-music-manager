/**
 * Testes do motor litúrgico (funções puras, sem banco de dados).
 *
 * Como rodar (host, sem build/seed):
 *   npx tsx --tsconfig .nuxt/tsconfig.json scripts/test-liturgical-calendar.ts
 *   npm run test:liturgical
 */
import assert from 'node:assert'
import type { DatasLiturgicas } from '~/server/utils/liturgical-calendar'
import {
  obterQueryDiaLiturgico,
  calcularDatasLiturgicas,
  calcularPascoa,
  mapSlugsPorData,
  calcularDestinoSolenidade,
} from '~/server/utils/liturgical-calendar'

const ANOS = [2024, 2025, 2026, 2027, 2028, 2029, 2030]

function fmt(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}
function addDias(d: Date, n: number): Date {
  const x = new Date(d.getTime())
  x.setUTCDate(x.getUTCDate() + n)
  return x
}
function dowBR(data: string): number {
  return new Date(data + 'T12:00:00Z').getUTCDay()
}
function identEm(ano: number, data: string): string | undefined {
  return mapSlugsPorData(ano).get(data)
}

let passou = 0
function ok(cond: boolean, label: string) {
  assert.ok(cond, label)
  passou++
}

// ── Páscoa (Computus Gregoriano) ─────────────────────────────────────────────
const PASCOAS: Record<number, string> = {
  2024: '2024-03-31', 2025: '2025-04-20', 2026: '2026-04-05', 2027: '2027-03-28',
  2028: '2028-04-16', 2029: '2029-04-01', 2030: '2030-04-21',
}
for (const [ano, esperada] of Object.entries(PASCOAS)) {
  ok(fmt(calcularPascoa(Number(ano))) === esperada, `Páscoa ${ano} = ${esperada}`)
}

// ── Datas móveis do núcleo (todos os anos) ───────────────────────────────────
for (const ano of ANOS) {
  const d = calcularDatasLiturgicas(ano)
  ok(d.epifania.getUTCDay() === 0 && d.epifania.getUTCDate() >= 2 && d.epifania.getUTCDate() <= 8, `Epifania ${ano} domingo 2-8/jan`)
  ok(dowBR(fmt(d.cristoRei)) === 0, `Cristo Rei ${ano} é domingo`)

  const checks: Array<[string, string]> = [
    ['domingo-de-ramos', fmt(addDias(d.pascoa, -7))],
    ['quarta-feira-de-cinzas', fmt(d.quartaCinzas)],
    ['pascoa', fmt(d.pascoa)],
    ['ascensao', fmt(d.ascensao)],
    ['pentecostes', fmt(d.pentecostes)],
    ['santissima-trindade', fmt(addDias(d.pentecostes, 7))],
    ['corpus-christi', fmt(addDias(d.pentecostes, 11))],
    ['sagrado-coracao', fmt(addDias(d.pentecostes, 19))],
    ['imaculado-coracao', fmt(addDias(d.pentecostes, 20))],
    ['mae-da-igreja', fmt(addDias(d.pentecostes, 1))],
    ['santa-maria-mae-de-deus', `${ano}-01-01`],
    ['epifania', fmt(d.epifania)],
    ['batismo-do-senhor', fmt(d.batismoSenhor)],
    ['cristo-rei', fmt(d.cristoRei)],
  ]
  // Vigílias das solenidades móveis com formulário próprio (Páscoa não tem:
  // o Sábado Santo é `quar-s6-sab`).
  checks.push(['pentecostes-vigilia', fmt(addDias(d.pentecostes, -1))])
  // A vigília da Epifania não se aplica quando a véspera é 01/01 (Santa Maria, Mãe de Deus).
  const vigiliaEpif = addDias(d.epifania, -1)
  if (fmt(vigiliaEpif) !== `${ano}-01-01`) checks.push(['epifania-vigilia', fmt(vigiliaEpif)])
  for (const [ident, data] of checks) {
    ok(identEm(ano, data) === ident, `slug ${ident} ${ano} (${data})`)
  }

  // Sagrada Família: domingo da oitava do Natal (26-31/12) ou 30/12
  const sfData = Array.from(mapSlugsPorData(ano).entries())
    .find(([, v]) => v === 'sagrada-familia')?.[0]
  ok(!!sfData, `Sagrada Família ${ano} presente`)
  const sf = new Date(sfData! + 'T12:00:00Z')
  ok(sf.getUTCDay() === 0, `Sagrada Família ${ano} é domingo`)
  ok(sf.getUTCMonth() === 11 && sf.getUTCDate() >= 26 && sf.getUTCDate() <= 31, `Sagrada Família ${ano} na oitava do Natal (${sfData})`)
}

// ── Transferências CNBB — "domingo seguinte" (com exceções) ──────────────────
const TRANSFERENCIAS: Array<[number, string, string]> = [
  // São Pedro e São Paulo (29/06): 2ª-feira → domingo ANTERIOR; senão domingo seguinte
  [2024, 'santos-pedro-e-sao-paulo', '2024-06-30'], // sáb → dom seguinte
  [2025, 'santos-pedro-e-sao-paulo', '2025-06-29'], // domingo → permanece
  [2026, 'santos-pedro-e-sao-paulo', '2026-06-28'], // seg → dom ANTERIOR
  [2027, 'santos-pedro-e-sao-paulo', '2027-07-04'], // ter → dom seguinte
  [2028, 'santos-pedro-e-sao-paulo', '2028-07-02'], // qui → dom seguinte
  [2029, 'santos-pedro-e-sao-paulo', '2029-07-01'], // sex → dom seguinte
  [2030, 'santos-pedro-e-sao-paulo', '2030-06-30'], // sáb → dom seguinte
  // Assunção (15/08): domingo seguinte
  [2024, 'assuncao', '2024-08-18'], // qui → dom seguinte
  [2026, 'assuncao', '2026-08-16'], // sáb → dom seguinte
  [2027, 'assuncao', '2027-08-15'], // domingo → permanece
  // Todos os Santos (01/11): domingo seguinte; em sábado permanece em 01/11
  [2025, 'todos-os-santos', '2025-11-01'], // sáb → permanece (domingo seguinte seria Finados)
  [2026, 'todos-os-santos', '2026-11-01'], // domingo → permanece
  [2029, 'todos-os-santos', '2029-11-04'], // qui → dom seguinte
]
for (const [ano, ident, data] of TRANSFERENCIAS) {
  ok(identEm(ano, data) === ident, `${ident} ${ano} → ${data}`)
  // Todas as transferências caem em domingo, exceto Todos os Santos em sábado (permanece).
  if (data !== '2025-11-01') ok(dowBR(data) === 0, `${ident} ${ano} cai em domingo`)
}
// O antigo comportamento ("sempre o domingo seguinte") NÃO deve ocorrer:
ok(identEm(2026, '2026-07-05') !== 'santos-pedro-e-sao-paulo', 'SPP 2026 NÃO está em 05/07 (domingo seguinte)')
// Todos os Santos 2025 (sábado) não é transferido para o domingo de Finados:
ok(identEm(2025, '2025-11-02') !== 'todos-os-santos', 'Todos os Santos 2025 permanece em 01/11 (não em 02/11)')

// ── Cristo Rei sempre na 34ª semana do Tempo Comum ───────────────────────────
for (const ano of ANOS) {
  const data = fmt(calcularDatasLiturgicas(ano).cristoRei)
  const q = obterQueryDiaLiturgico(data)
  ok(q.semanaNumero === 34 && q.slug === 'cristo-rei', `Cristo Rei ${ano} = semana 34 (${data})`)
}

// ── Semanas do Tempo Comum (regra regressiva + domingo inicia a semana) ───────
const TC_SEMANAS: Array<[string, number]> = [
  ['2026-05-25', 8],   // 2ª após Pentecostes 2026
  ['2026-10-13', 28],  // terça comum
  ['2026-11-16', 33],  // 2ª da 33ª semana (a 34ª começa em 22/11)
  ['2026-11-22', 34],  // Cristo Rei
  ['2024-05-20', 7],   // 2ª após Pentecostes 2024 (189 dias até Cristo Rei → 34-27)
  ['2024-11-24', 34],  // Cristo Rei 2024
]
for (const [data, semana] of TC_SEMANAS) {
  ok(obterQueryDiaLiturgico(data).semanaNumero === semana, `TC ${data} = semana ${semana}`)
}

// ── Regressão: domingo INICIA a semana (bug da fronteira) ─────────────────────
// A 16ª semana de 2026 vai de 19/07 (dom) a 25/07 (sáb); a 2ª-feira continua nela.
const TC_REGRESSAO: Array<[string, number]> = [
  ['2026-07-19', 16],  // 16º Domingo
  ['2026-07-20', 16],  // 2ª-feira AINDA na 16ª semana (fix do bug)
  ['2026-07-25', 16],  // sábado da 16ª semana
  ['2026-07-26', 17],  // domingo seguinte → 17ª
  ['2026-01-12', 1],   // 1ª semana (parcial, sem domingo)
  ['2026-01-18', 2],   // 2º Domingo
  ['2026-01-19', 2],   // 2ª-feira da 2ª semana (fix do bug)
  ['2024-01-09', 1],   // Batismo na 2ª-feira → 1ª semana começa em 3ª-feira
  ['2024-01-15', 2],   // 2º Domingo 2024
]
for (const [data, semana] of TC_REGRESSAO) {
  ok(obterQueryDiaLiturgico(data).semanaNumero === semana, `TC regressão ${data} = semana ${semana}`)
}

// ── consistência via obterQueryDiaLiturgico (rota usa o mesmo resultado) ─────
ok(obterQueryDiaLiturgico('2026-04-05').slug === 'pascoa', '2026-04-05 = pascoa')
ok(obterQueryDiaLiturgico('2026-05-25').slug === 'mae-da-igreja', '2026-05-25 = mae-da-igreja')
ok(obterQueryDiaLiturgico('2026-06-28').slug === 'santos-pedro-e-sao-paulo', '2026-06-28 = SPP (transferida)')
ok(obterQueryDiaLiturgico('2026-01-06').slug !== 'epifania', '2026-01-06 não é Epifania (móvel no Brasil)')

// ── Tempo do Natal: Oitava + antes/depois da Epifania ────────────────────────
// Oitava (26–31/12): resolvida por dataFixa, sem semana.
for (const [data, mmdd] of [['2025-12-26', '12-26'], ['2025-12-29', '12-29'], ['2025-12-31', '12-31']] as Array<[string, string]>) {
  const q = obterQueryDiaLiturgico(data)
  ok(q.tempo === 'natal' && q.semanaNumero === undefined && q.dataFixaMM_DD === mmdd, `Oitava ${data} via dataFixa ${mmdd}`)
}
// 2026: Epifania 04/01, Batismo 11/01.
const N2026: Array<[string, number | undefined, number, string | undefined]> = [
  ['2026-01-01', undefined, 4, 'santa-maria-mae-de-deus'],
  ['2026-01-02', 1, 5, undefined], // antes da Epifania
  ['2026-01-03', 1, 6, 'epifania-vigilia'], // Sábado antes da Epifania (Missa da Vigília)
  ['2026-01-04', undefined, 0, 'epifania'],
  ['2026-01-05', 2, 1, undefined], // depois da Epifania (Segunda)
  ['2026-01-10', 2, 6, undefined], // Sábado depois da Epifania
  ['2026-01-11', undefined, 0, 'batismo-do-senhor'],
]
for (const [data, semana, dow, ident] of N2026) {
  const q = obterQueryDiaLiturgico(data)
  ok(q.tempo === 'natal' && q.semanaNumero === semana && q.diaSemana === dow && q.slug === ident, `Natal 2026 ${data} (semana ${semana}, dow ${dow})`)
}
ok(obterQueryDiaLiturgico('2026-01-12').tempo === 'tempo_comum' && obterQueryDiaLiturgico('2026-01-12').semanaNumero === 1, '2026-01-12 = 1ª Semana do Tempo Comum')
// 2024: Epifania 07/01 (dom), Batismo 08/01 (seg) → NÃO existe faixa "depois da Epifania".
ok(obterQueryDiaLiturgico('2024-01-03').tempo === 'natal' && obterQueryDiaLiturgico('2024-01-03').semanaNumero === 1, '2024-01-03 = Natal antes da Epifania (semana 1)')
ok(obterQueryDiaLiturgico('2024-01-07').slug === 'epifania', '2024-01-07 = epifania')
ok(obterQueryDiaLiturgico('2024-01-08').slug === 'batismo-do-senhor', '2024-01-08 = batismo (segunda)')
ok(obterQueryDiaLiturgico('2024-01-09').tempo === 'tempo_comum' && obterQueryDiaLiturgico('2024-01-09').semanaNumero === 1 && obterQueryDiaLiturgico('2024-01-09').diaSemana === 2, '2024-01-09 = 3ª feira da 1ª Semana do Tempo Comum')
// 2028: Epifania 02/01 (dom) → NÃO existe faixa "antes da Epifania".
ok(obterQueryDiaLiturgico('2028-01-02').slug === 'epifania', '2028-01-02 = epifania')
ok(obterQueryDiaLiturgico('2028-01-03').tempo === 'natal' && obterQueryDiaLiturgico('2028-01-03').semanaNumero === 2, '2028-01-03 = Natal depois da Epifania (semana 2)')
ok(obterQueryDiaLiturgico('2028-01-09').slug === 'batismo-do-senhor', '2028-01-09 = batismo')

// ── Transferência de solenidades fixas sobre domingos fortes ─────────────────
function destinoSolenidade(ano: number, mes: number, dia: number, dataFixa: string): string | null {
  const datas = calcularDatasLiturgicas(ano)
  return calcularDestinoSolenidade(new Date(Date.UTC(ano, mes - 1, dia, 12, 0, 0, 0)), datas, dataFixa)
}
// São José 2028: 19/03 = 3º Dom. da Quaresma → 2ª-feira seguinte
ok(destinoSolenidade(2028, 3, 19, '03-19') === '2028-03-20', 'São José 2028 transfere p/ 20/03')
// Anunciação 2029: 25/03 = Domingo de Ramos → 2ª após o 2º Dom. da Páscoa
ok(destinoSolenidade(2029, 3, 25, '03-25') === '2029-04-09', 'Anunciação 2029 transfere p/ 09/04')
// Imaculada e Natal assumem o domingo (não transferem)
ok(destinoSolenidade(2024, 12, 8, '12-08') === null, 'Imaculada 2024 permanece no domingo de Advento')
ok(destinoSolenidade(2024, 12, 25, '12-25') === null, 'Natal 2024 permanece')
// Solenidade em dia útil da Quaresma permanece
ok(destinoSolenidade(2024, 3, 19, '03-19') === null, 'São José 2024 (3ª-feira) permanece')
// Casos especiais (fora de 2024-2030): São José na Semana Santa e Anunciação na Oitava
ok(destinoSolenidade(2008, 3, 19, '03-19') === '2008-03-15', 'São José 2008 (Semana Santa) → sábado antes de Ramos')
ok(destinoSolenidade(2008, 3, 25, '03-25') === '2008-03-31', 'Anunciação 2008 (Oitava da Páscoa) → 2ª após 2º Dom. da Páscoa')

// ── Advento 17–24/12: féria por DATA (sem semana), exceto o Domingo ───────────
ok(obterQueryDiaLiturgico('2026-12-16').semanaNumero === 3, '2026-12-16 = 3ª semana do Advento')
ok(obterQueryDiaLiturgico('2026-12-17').semanaNumero === undefined, '2026-12-17 = féria por data (sem semana)')
ok(obterQueryDiaLiturgico('2026-12-19').semanaNumero === undefined, '2026-12-19 = féria por data (sem semana)')
ok(obterQueryDiaLiturgico('2026-12-20').semanaNumero === 4 && obterQueryDiaLiturgico('2026-12-20').diaSemana === 0, '2026-12-20 = 4º Domingo do Advento (semana 4)')
ok(obterQueryDiaLiturgico('2025-12-21').semanaNumero === 4 && obterQueryDiaLiturgico('2025-12-21').diaSemana === 0, '2025-12-21 = 4º Domingo do Advento (semana 4)')
ok(obterQueryDiaLiturgico('2025-12-22').semanaNumero === undefined, '2025-12-22 = féria por data (sem semana)')

console.log(`🎉 ${passou} verificações passaram.`)
