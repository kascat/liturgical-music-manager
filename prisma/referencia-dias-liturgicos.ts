/**
 * Referência canônica dos dias litúrgicos (Brasil) — fonte de dados do
 * `scripts/sync-dias-liturgicos.ts` e do `prisma/seed.ts`.
 *
 * Esta lista espelha `docs/calendario-liturgico-brasil.md` (diretório e regras
 * do Ano Litúrgico — CNBB). Para cada dia fixo/móvel registra o NOME BASE e o
 * GRAU (Solenidade | Festa | Memória | Memória facultativa). O nome completo
 * exibido é `"<nome>, <grau>"` (ex.: "Transfiguração do Senhor, Festa").
 *
 * Convenções de nomes:
 * - Sufixo de grau no final: ", Solenidade", ", Festa", ", Memória", ", Memória
 *   facultativa". "Memória" == memória obrigatória.
 * - Anotações entre parênteses do diretório (transferências, atualizações, etc.)
 *   NÃO entram no nome.
 * - Títulos após "—" (ex.: "— Padroeira Principal do Brasil") são parte do nome.
 * - Dias sem grau (férias, Oitava, Semana Santa, Cinzas) não recebem sufixo.
 *
 * IMPORTANTE: nunca remover/renomear sem atualizar o seed e a doc. A prioridade
 * é derivada do grau (`GRAU_PRIORIDADE`).
 */

export type Grau = 'Solenidade' | 'Festa' | 'Memória' | 'Memória facultativa'

export const GRAU_PRIORIDADE: Record<Grau, number> = {
  Solenidade: 70,
  Festa: 45,
  'Memória': 40,
  'Memória facultativa': 30,
}

export function nomeCompleto(d: { nome: string; grau?: Grau }): string {
  return d.grau ? `${d.nome}, ${d.grau}` : d.nome
}

export function prioridadeDoRef(ref: { grau?: Grau; ordemDestaque?: number }): number {
  return ref.ordemDestaque ?? (ref.grau ? GRAU_PRIORIDADE[ref.grau] : 0)
}

export interface DiaFixoRef {
  dataFixa: string  // 'MM-DD'
  nome: string      // nome base (sem grau)
  tempo: string     // slug do tempo (advento | natal | quaresma | pascal | tempo_comum)
  grau: Grau
  ordemDestaque?: number // prioridade explícita (se o grau não bastar, ex.: Natal 90)
}

export interface DiaMovelRef {
  identificador: string
  nome: string
  tempo: string
  grau?: Grau           // undefined = dia sem grau (não recebe sufixo)
  ordemDestaque?: number // prioridade explícita (se o grau não bastar)
}

// ─────────────────────────────────────────────────────────────────────────────
// DIAS FIXOS (dataFixa MM-DD) — todo o ano litúrgico
// ─────────────────────────────────────────────────────────────────────────────

export const DIAS_FIXOS: DiaFixoRef[] = [
  // Janeiro
  { dataFixa: '01-01', nome: 'Santa Maria, Mãe de Deus', tempo: 'natal', grau: 'Solenidade' },
  { dataFixa: '01-02', nome: 'São Basílio Magno e São Gregório Nazianzeno, bispos e doutores', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-07', nome: 'São Raimundo de Penaforte, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '01-17', nome: 'Santo Antão, abade', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-20', nome: 'São Sebastião, mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-21', nome: 'Santa Inês, virgem e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-22', nome: 'São Vicente, diácono e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '01-24', nome: 'São Francisco de Sales, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-25', nome: 'Conversão de São Paulo, apóstolo', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '01-26', nome: 'Santos Timóteo e Tito, bispos', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-27', nome: 'Santa Ângela Merici, virgem', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '01-28', nome: 'São Tomás de Aquino, presbítero e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '01-31', nome: 'São João Bosco, presbítero', tempo: 'tempo_comum', grau: 'Memória' },

  // Fevereiro
  { dataFixa: '02-01', nome: 'Santa Brígida', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '02-02', nome: 'Apresentação do Senhor', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '02-03', nome: 'São Brás, bispo e mártir, e São Óscar, bispo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '02-05', nome: 'Santa Águeda, virgem e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '02-06', nome: 'Santos Paulo Miki e companheiros, mártires', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '02-08', nome: 'São Jerônimo Emiliani e Santa Josefina Bakhita, virgem', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '02-10', nome: 'Santa Escolástica, virgem', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '02-11', nome: 'Nossa Senhora de Lourdes', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '02-14', nome: 'Santos Cirilo, monge, e Metódio, bispo', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '02-17', nome: 'Santos Sete Fundadores dos Servitas', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '02-21', nome: 'São Pedro Damião, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '02-22', nome: 'Cátedra de São Pedro, apóstolo', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '02-23', nome: 'São Policarpo, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '02-27', nome: 'São Gregório de Narek, abade e doutor da Igreja', tempo: 'tempo_comum', grau: 'Memória facultativa' },

  // Março
  { dataFixa: '03-04', nome: 'São Casimiro', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-07', nome: 'Santas Perpétua e Felicidade, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-08', nome: 'São João de Deus, religioso', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-09', nome: 'Santa Francisca Romana, religiosa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-17', nome: 'São Patrício, bispo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-18', nome: 'São Cirilo de Jerusalém, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-19', nome: 'São José, esposo da Bem-aventurada Virgem Maria', tempo: 'quaresma', grau: 'Solenidade' },
  { dataFixa: '03-23', nome: 'São Toríbio de Mogrovejo, bispo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '03-25', nome: 'Anunciação do Senhor', tempo: 'quaresma', grau: 'Solenidade' },

  // Abril
  { dataFixa: '04-02', nome: 'São Francisco de Paula, eremita', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-04', nome: 'São Isidoro, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-05', nome: 'São Vicente Ferrer, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-07', nome: 'São João Batista de La Salle, presbítero', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '04-11', nome: 'São Estanislau, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '04-13', nome: 'São Martinho I, papa e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-21', nome: 'Santo Anselmo, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-23', nome: 'São Jorge, mártir, e São Adalberto, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-24', nome: 'São Fidélis de Sigmaringa, presbítero e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-25', nome: 'São Marcos, evangelista', tempo: 'pascal', grau: 'Festa' },
  { dataFixa: '04-28', nome: 'São Pedro Chanel, presbítero e mártir, e São Luís Maria Grignion de Montfort', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '04-29', nome: 'Santa Catarina de Sena, virgem e doutora', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '04-30', nome: 'São Pio V, papa', tempo: 'tempo_comum', grau: 'Memória facultativa' },

  // Maio
  { dataFixa: '05-01', nome: 'São José Operário', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '05-02', nome: 'Santo Atanásio, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '05-03', nome: 'Santos Filipe e Tiago, apóstolos', tempo: 'pascal', grau: 'Festa' },
  { dataFixa: '05-10', nome: 'São João de Ávila, presbítero e doutor da Igreja', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-12', nome: 'Santos Nereu, Aquileu e Pancrácio, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-13', nome: 'Nossa Senhora de Fátima', tempo: 'pascal', grau: 'Memória facultativa' },
  { dataFixa: '05-14', nome: 'São Matias, apóstolo', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '05-18', nome: 'São João I, papa e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-20', nome: 'São Bernardino de Sena, presbítero', tempo: 'pascal', grau: 'Memória facultativa' },
  { dataFixa: '05-21', nome: 'Santos Cristóvão Magalhães e companheiros, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-22', nome: 'Santa Rita de Cássia, religiosa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-24', nome: 'Nossa Senhora Auxiliadora', tempo: 'pascal', grau: 'Memória' },
  { dataFixa: '05-25', nome: 'São Beda Venerável, São Gregório VII e Santa Maria Madalena de Pazzi', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-26', nome: 'São Filipe Néri, presbítero', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '05-27', nome: 'Santo Agostinho de Cantuária, bispo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-29', nome: 'São Paulo VI, papa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '05-31', nome: 'Visitação de Nossa Senhora', tempo: 'pascal', grau: 'Festa' },

  // Junho
  { dataFixa: '06-01', nome: 'São Justino, mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-02', nome: 'Santos Marcelino e Pedro, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '06-03', nome: 'Santos Carlos Lwanga e companheiros, mártires', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-05', nome: 'São Bonifácio, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-06', nome: 'São Norberto, bispo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '06-09', nome: 'São José de Anchieta, presbítero — Apóstolo do Brasil', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '06-11', nome: 'São Barnabé, apóstolo', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-13', nome: 'Santo Antônio de Pádua, presbítero e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-19', nome: 'São Romualdo, abade', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '06-21', nome: 'São Luís Gonzaga, religioso', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-22', nome: 'São Paulino de Nola, e Santos João Fisher e Thomas More, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '06-24', nome: 'Natividade de São João Batista', tempo: 'tempo_comum', grau: 'Solenidade' },
  { dataFixa: '06-27', nome: 'São Cirilo de Alexandria, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '06-28', nome: 'São Ireneu, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '06-30', nome: 'Santos Protomártires da Igreja de Roma', tempo: 'tempo_comum', grau: 'Memória facultativa' },

  // Julho
  { dataFixa: '07-03', nome: 'São Tomé, apóstolo', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '07-04', nome: 'Santa Isabel de Portugal', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-05', nome: 'Santo Antônio Maria Zaccaria, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-06', nome: 'Santa Maria Goretti, virgem e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-09', nome: 'Santa Paulina do Coração Agonizante de Jesus, virgem — Primeira Santa do Brasil', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '07-11', nome: 'São Bento, abade', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '07-13', nome: 'Santo Henrique', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-14', nome: 'São Camilo de Lellis, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-15', nome: 'São Boaventura, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '07-16', nome: 'Nossa Senhora do Carmo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-21', nome: 'São Lourenço de Brindisi, presbítero e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-22', nome: 'Santa Maria Madalena', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '07-23', nome: 'Santa Brígida, religiosa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-24', nome: 'São Sarbélio Makhluf, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-25', nome: 'São Tiago, apóstolo', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '07-26', nome: 'Santos Joaquim e Ana, pais de Nossa Senhora', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '07-29', nome: 'Santos Marta, Maria e Lázaro, de Betânia', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '07-30', nome: 'São Pedro Crisólogo, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '07-31', nome: 'São Inácio de Loyola, presbítero', tempo: 'tempo_comum', grau: 'Memória' },

  // Agosto
  { dataFixa: '08-01', nome: 'Santo Afonso Maria de Ligório, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-02', nome: 'São Eusébio de Vercelli e São Pedro Julião Eymard', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-04', nome: 'São João Maria Vianney, presbítero — Padroeiro dos Párocos', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-05', nome: 'Dedicação da Basílica de Santa Maria Maior', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-06', nome: 'Transfiguração do Senhor', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '08-07', nome: 'São Sisto II, papa, e companheiros, mártires, e São Caetano, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-08', nome: 'São Domingos de Gusmão, presbítero', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-10', nome: 'São Lourenço, diácono e mártir', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '08-11', nome: 'Santa Clara, virgem', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-12', nome: 'Santa Joana Francisca de Chantal, religiosa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-13', nome: 'Santos Ponciano, papa, e Hipólito, presbítero, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-14', nome: 'São Maximiliano Maria Kolbe, presbítero e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-16', nome: 'São Estêvão da Hungria', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-19', nome: 'São João Eudes, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-20', nome: 'São Bernardo, abade e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-21', nome: 'São Pio X, papa', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-22', nome: 'Nossa Senhora Rainha', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-23', nome: 'Santa Rosa de Lima, virgem — Padroeira da América Latina', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-24', nome: 'São Bartolomeu, apóstolo', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '08-25', nome: 'São Luís de França e São José de Calasanz, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '08-27', nome: 'Santa Mônica', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-28', nome: 'Santo Agostinho, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '08-29', nome: 'Martírio de São João Batista', tempo: 'tempo_comum', grau: 'Memória' },

  // Setembro
  { dataFixa: '09-03', nome: 'São Gregório Magno, papa e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-08', nome: 'Natividade de Nossa Senhora', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '09-09', nome: 'São Pedro Claver, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '09-12', nome: 'Santíssimo Nome de Maria', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '09-13', nome: 'São João Crisóstomo, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-14', nome: 'Exaltação da Santa Cruz', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '09-15', nome: 'Nossa Senhora das Dores', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-16', nome: 'Santos Cornélio, papa, e Cipriano, bispo, mártires', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-17', nome: 'São Roberto Belarmino, bispo e doutor, e Santa Hildegarda de Bingen, virgem e doutora', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '09-19', nome: 'São Januário, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '09-20', nome: 'Santos André Kim Taegon, Paulo Chong Hasang e companheiros, mártires', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-21', nome: 'São Mateus, apóstolo e evangelista', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '09-23', nome: 'São Pio de Pietrelcina, presbítero', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-26', nome: 'Santos Cosme e Damião, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '09-27', nome: 'São Vicente de Paulo, presbítero', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '09-28', nome: 'São Venceslau, mártir, e Santos Lourenço Ruiz e companheiros, mártires', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '09-29', nome: 'Santos Miguel, Gabriel e Rafael, Arcanjos', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '09-30', nome: 'São Jerônimo, presbítero e doutor', tempo: 'tempo_comum', grau: 'Memória' },

  // Outubro
  { dataFixa: '10-01', nome: 'Santa Teresinha do Menino Jesus, virgem e doutora', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '10-02', nome: 'Santos Anjos da Guarda', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '10-03', nome: 'Santos André de Soveral, Ambrósio Francisco Ferro, presbíteros, Mateus Moreira e companheiros — Protocanonizados e Mártires do Rio Grande do Norte', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '10-04', nome: 'São Francisco de Assis', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '10-05', nome: 'Santa Faustina Kowalska, virgem', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-06', nome: 'São Bruno, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-07', nome: 'Nossa Senhora do Rosário', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '10-09', nome: 'São Dionísio, bispo, e companheiros, mártires, e São João Leonardo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-11', nome: 'São João XXIII, papa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-12', nome: 'Nossa Senhora da Conceição Aparecida — Padroeira Principal do Brasil', tempo: 'tempo_comum', grau: 'Solenidade' },
  { dataFixa: '10-14', nome: 'São Calisto I, papa e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-15', nome: 'Santa Teresa de Jesus, virgem e doutora', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '10-16', nome: 'Santa Hedviges, religiosa, e Santa Margarida Maria Alacoque, virgem', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-17', nome: 'Santo Inácio de Antioquia, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '10-18', nome: 'São Lucas, evangelista', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '10-19', nome: 'Santos João de Brébeuf, Isaac Jogues, presbíteros, e companheiros, mártires, e São Paulo da Cruz', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-22', nome: 'São João Paulo II, papa', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-23', nome: 'São João de Capistrano, presbítero', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-24', nome: 'Santo Antônio Maria Claret, bispo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '10-28', nome: 'Santos Simão e Judas, apóstolos', tempo: 'tempo_comum', grau: 'Festa' },

  // Novembro
  { dataFixa: '11-02', nome: 'Comemoração de todos os fiéis defuntos (Finados)', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-03', nome: 'São Martinho de Porres, religioso', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '11-04', nome: 'São Carlos Borromeu, bispo', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-09', nome: 'Dedicação da Basílica de Latrão', tempo: 'tempo_comum', grau: 'Festa' },
  { dataFixa: '11-10', nome: 'São Leão Magno, papa e doutor', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-11', nome: 'São Martinho de Tours, bispo', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-12', nome: 'São Josafá, bispo e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-15', nome: 'São Alberto Magno, bispo e doutor', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '11-16', nome: 'Santa Margarida da Escócia e Santa Gertrudes, virgem', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '11-17', nome: 'Santa Isabel da Hungria, religiosa', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-18', nome: 'Dedicação das Basílicas de São Pedro e São Paulo', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '11-21', nome: 'Apresentação de Nossa Senhora', tempo: 'advento', grau: 'Memória' },
  { dataFixa: '11-22', nome: 'Santa Cecília, virgem e mártir', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-23', nome: 'São Clemente I, papa e mártir, e São Columbano, abade', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '11-24', nome: 'Santos André Dũng-Lạc, presbítero, e companheiros, mártires', tempo: 'tempo_comum', grau: 'Memória' },
  { dataFixa: '11-25', nome: 'Santa Catarina de Alexandria, virgem e mártir', tempo: 'tempo_comum', grau: 'Memória facultativa' },
  { dataFixa: '11-30', nome: 'Santo André, apóstolo', tempo: 'advento', grau: 'Festa' },

  // Dezembro
  { dataFixa: '12-03', nome: 'São Francisco Xavier, presbítero', tempo: 'advento', grau: 'Memória' },
  { dataFixa: '12-04', nome: 'São João Damasceno, presbítero e doutor', tempo: 'advento', grau: 'Memória facultativa' },
  { dataFixa: '12-06', nome: 'São Nicolau, bispo', tempo: 'advento', grau: 'Memória facultativa' },
  { dataFixa: '12-07', nome: 'Santo Ambrósio, bispo e doutor', tempo: 'advento', grau: 'Memória' },
  { dataFixa: '12-08', nome: 'Imaculada Conceição da Bem-aventurada Virgem Maria', tempo: 'advento', grau: 'Solenidade' },
  { dataFixa: '12-10', nome: 'Nossa Senhora de Loreto', tempo: 'advento', grau: 'Memória facultativa' },
  { dataFixa: '12-11', nome: 'São Dâmaso I, papa', tempo: 'advento', grau: 'Memória facultativa' },
  { dataFixa: '12-12', nome: 'Nossa Senhora de Guadalupe — Padroeira da América Latina', tempo: 'advento', grau: 'Festa' },
  { dataFixa: '12-13', nome: 'Santa Luzia, virgem e mártir', tempo: 'advento', grau: 'Memória' },
  { dataFixa: '12-14', nome: 'São João da Cruz, presbítero e doutor', tempo: 'advento', grau: 'Memória' },
  { dataFixa: '12-21', nome: 'São Pedro Canísio, presbítero e doutor', tempo: 'advento', grau: 'Memória facultativa' },
  { dataFixa: '12-23', nome: 'São João da Kenty, presbítero', tempo: 'advento', grau: 'Memória facultativa' },
  { dataFixa: '12-25', nome: 'Natal do Senhor', tempo: 'natal', grau: 'Solenidade', ordemDestaque: 90 },
  { dataFixa: '12-26', nome: 'Santo Estêvão, primeiro mártir', tempo: 'natal', grau: 'Festa' },
  { dataFixa: '12-27', nome: 'São João, apóstolo e evangelista', tempo: 'natal', grau: 'Festa' },
  { dataFixa: '12-28', nome: 'Santos Inocentes, mártires', tempo: 'natal', grau: 'Festa' },
  { dataFixa: '12-29', nome: 'São Tomás Becket, bispo e mártir', tempo: 'natal', grau: 'Memória facultativa' },
  { dataFixa: '12-31', nome: 'São Silvestre I, papa', tempo: 'natal', grau: 'Memória facultativa' },
]

// ─────────────────────────────────────────────────────────────────────────────
// DIAS MÓVEIS (identificadores) — solenidades/festas de data variável
// ─────────────────────────────────────────────────────────────────────────────
// grau undefined = dia sem grau (Semana Santa, Cinzas) — não recebe sufixo.
// ordemDestaque explícito cobre os dias especiais com prioridade própria.

export const DIAS_MOVEIS: DiaMovelRef[] = [
  { identificador: 'SAGRADA_FAMILIA', nome: 'Sagrada Família', tempo: 'natal', grau: 'Festa', ordemDestaque: 45 },
  { identificador: 'EPIFANIA', nome: 'Epifania do Senhor', tempo: 'natal', grau: 'Solenidade', ordemDestaque: 90 },
  { identificador: 'BATISMO_DO_SENHOR', nome: 'Batismo do Senhor', tempo: 'natal', grau: 'Festa', ordemDestaque: 50 },
  { identificador: 'QUARTA_CINZAS', nome: 'Quarta-feira de Cinzas', tempo: 'quaresma', ordemDestaque: 80 },
  { identificador: 'DOMINGO_RAMOS', nome: 'Domingo de Ramos', tempo: 'quaresma', ordemDestaque: 80 },
  { identificador: 'PASCOA', nome: 'Domingo de Páscoa — Ressurreição do Senhor', tempo: 'pascal', grau: 'Solenidade', ordemDestaque: 100 },
  { identificador: 'ASCENSAO', nome: 'Ascensão do Senhor', tempo: 'pascal', grau: 'Solenidade', ordemDestaque: 90 },
  { identificador: 'PENTECOSTES', nome: 'Pentecostes', tempo: 'pascal', grau: 'Solenidade', ordemDestaque: 90 },
  { identificador: 'SANTISSIMA_TRINDADE', nome: 'Santíssima Trindade', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'CORPUS_CHRISTI', nome: 'Corpus Christi — Santíssimo Corpo e Sangue de Cristo', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'SAGRADO_CORACAO', nome: 'Sagrado Coração de Jesus', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'IMACULADO_CORACAO_MARIA', nome: 'Imaculado Coração de Maria', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'CRISTO_REI', nome: 'Cristo Rei do Universo', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'MAE_DA_IGREJA', nome: 'Bem-aventurada Virgem Maria, Mãe da Igreja', tempo: 'tempo_comum', grau: 'Memória', ordemDestaque: 40 },
  { identificador: 'JESUS_SUMO_SACERDOTE', nome: 'Nosso Senhor Jesus Cristo, Sumo e Eterno Sacerdote', tempo: 'tempo_comum', grau: 'Festa', ordemDestaque: 50 },
  { identificador: 'SAO_PEDRO_E_SAO_PAULO', nome: 'São Pedro e São Paulo, apóstolos', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'ASSUNCAO', nome: 'Assunção de Nossa Senhora', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'TODOS_OS_SANTOS', nome: 'Todos os Santos', tempo: 'tempo_comum', grau: 'Solenidade', ordemDestaque: 70 },
  { identificador: 'MAE_DE_DEUS', nome: 'Santa Maria, Mãe de Deus', tempo: 'natal', grau: 'Solenidade', ordemDestaque: 70 },
]

// Chave de busca usada pelo sync para casar o registro existente com o canônico
// (ignora sufixos/graus/anotações). Para nomes compostos com "—", usa só a parte
// inicial antes do travessão/comma.
export function chaveBusca(nomeBase: string): string {
  return nomeBase
    .split('—')[0]
    .split(',')[0]
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}
