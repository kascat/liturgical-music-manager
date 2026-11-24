/**
 * Testes leves da regra de exibição de Glória/Creio na lista do dia
 * (`server/utils/regras-cantos-dia.ts`). Sem dependências externas.
 *
 * Como rodar (no container ou local):
 *   npm run test:regras-cantos
 */
import {
  MOMENTO_GLORIA,
  MOMENTO_CREIO,
  permiteMomentoNoDia,
  type ContextoDia,
} from '../server/utils/regras-cantos-dia'

interface Caso {
  nome: string
  ctx: ContextoDia
  gloria: boolean
  creio: boolean
}

const casos: Caso[] = [
  { nome: 'Domingo do Tempo Comum', ctx: { diaSemana: 0, tempo: 'tempo_comum', semanaNumero: 15 }, gloria: true, creio: true },
  { nome: 'Terça do Tempo Comum', ctx: { diaSemana: 2, tempo: 'tempo_comum', semanaNumero: 15 }, gloria: false, creio: false },
  { nome: 'Domingo do Advento', ctx: { diaSemana: 0, tempo: 'advento', semanaNumero: 2 }, gloria: false, creio: true },
  { nome: 'Domingo da Quaresma', ctx: { diaSemana: 0, tempo: 'quaresma', semanaNumero: 2 }, gloria: false, creio: true },
  { nome: 'Festa no Advento (Guadalupe)', ctx: { diaSemana: 6, tempo: 'advento', grau: 'Festa' }, gloria: true, creio: false },
  { nome: 'Solenidade na Quaresma (São José)', ctx: { diaSemana: 4, tempo: 'quaresma', grau: 'Solenidade' }, gloria: true, creio: true },
  { nome: 'Memória no Tempo Comum', ctx: { diaSemana: 3, tempo: 'tempo_comum', grau: 'Memória' }, gloria: false, creio: false },
  { nome: 'Quarta-feira de Cinzas', ctx: { diaSemana: 3, tempo: 'quaresma', semanaNumero: undefined }, gloria: false, creio: false },
  { nome: 'Quinta-feira Santa (Ceia)', ctx: { diaSemana: 4, tempo: 'quaresma', semanaNumero: 6 }, gloria: true, creio: false },
  { nome: 'Sexta-feira Santa (Paixão)', ctx: { diaSemana: 5, tempo: 'quaresma', semanaNumero: 6 }, gloria: false, creio: false },
  { nome: 'Sábado Santo (Vigília Pascal)', ctx: { diaSemana: 6, tempo: 'quaresma', semanaNumero: 6 }, gloria: true, creio: false },
  { nome: 'Segunda da Oitava da Páscoa', ctx: { diaSemana: 1, tempo: 'pascal', semanaNumero: 1 }, gloria: true, creio: true },
  { nome: 'Domingo de Páscoa', ctx: { diaSemana: 0, tempo: 'pascal', semanaNumero: 1, grau: 'Solenidade' }, gloria: true, creio: true },
  { nome: 'Féria depois da Oitava da Páscoa', ctx: { diaSemana: 2, tempo: 'pascal', semanaNumero: 3 }, gloria: false, creio: false },
  { nome: '5º Dia na Oitava do Natal', ctx: { diaSemana: 2, tempo: 'natal', dataFixaMM_DD: '12-29' }, gloria: true, creio: false },
  { nome: 'Natal do Senhor', ctx: { diaSemana: 5, tempo: 'natal', dataFixaMM_DD: '12-25', grau: 'Solenidade' }, gloria: true, creio: true },
  { nome: 'Féria do Tempo do Natal', ctx: { diaSemana: 2, tempo: 'natal', dataFixaMM_DD: '01-05' }, gloria: false, creio: false },
]

let falhas = 0

for (const c of casos) {
  const gloria = permiteMomentoNoDia(MOMENTO_GLORIA, c.ctx)
  const creio = permiteMomentoNoDia(MOMENTO_CREIO, c.ctx)

  const okGloria = gloria === c.gloria
  const okCreio = creio === c.creio

  if (!okGloria || !okCreio) {
    falhas++
    console.log(`❌ ${c.nome}`)
    if (!okGloria) console.log(`   Glória: esperado ${c.gloria}, obtido ${gloria}`)
    if (!okCreio) console.log(`   Creio:  esperado ${c.creio}, obtido ${creio}`)
  } else {
    console.log(`✅ ${c.nome} (Glória=${gloria}, Creio=${creio})`)
  }
}

// Momento comum deve ser sempre permitido
if (!permiteMomentoNoDia('Salmo', { diaSemana: 3, tempo: 'quaresma' })) {
  falhas++
  console.log('❌ Momento comum deveria ser sempre permitido')
}

console.log(falhas === 0 ? '\n🎉 Todos os casos passaram.' : `\n💥 ${falhas} caso(s) falharam.`)
process.exit(falhas === 0 ? 0 : 1)
