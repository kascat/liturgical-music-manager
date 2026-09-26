# Verificação no site CNBB (pocketterco.com.br)

> Conferência dos dias **em dúvida/divergentes** entre a lista de `docs/liturgia/`
> (base, GCatholic 2025–2029) e a referência antiga do sistema
> (`prisma/referencia-dias-liturgicos.ts`).
>
> **Fonte:** `https://pocketterco.com.br/liturgia/DD/MM/AAAA` — textos litúrgicos
> **© CNBB**. O formato da URL é **dia/mês/ano**. Cada data foi consultada em **dois
> anos** (2025 e 2026). No site, a celebração com grau aparece no **título (H1)** e/ou
> no bloco do topo; o santo também aparece na seção inferior **"Santo do dia"** com o
> grau entre parênteses.

## Resultado (graus confirmados)

Todos batem com `dias-fixos.csv` (e divergiam apenas da referência antiga do sistema):

| Data | Celebração | Nosso grau | Site (CNBB) |
|---|---|---|---|
| 01/05 | São José Operário | `m` | Memória Facultativa (2025 e 2026) |
| 16/07 | Nossa Senhora do Carmo | `F` | **Festa** (H1) |
| 23/08 | Santa Rosa de Lima | `F` | **Festa** (H1; em 2026 domingo, listada como Festa no "Santo do dia") |
| 03/10 | Mártires do RN (André de Soveral e comp.) | `M` | **Memória** (H1) |
| 03/01 | Santíssimo Nome de Jesus | `m` | Memória Facultativa |
| 13/01 | Santo Hilário | `m` | Memória Facultativa |
| 08/06 | Santo Efrém | `m` | Memória Facultativa (2026; em 2025 omitida por Pentecostes) |
| 08/07 | Agostinho Zhao Rong e comp. | `m` | Memória Facultativa |
| 17/07 | Inácio de Azevedo e comp. | `M` | Memória (H1) |
| 20/07 | Santo Apolinário | `m` | Memória Facultativa (2026; em 2025 omitida por domingo) |
| 09/08 | Teresa Benedita da Cruz | `m` | Memória Facultativa |
| 13/08 | Santa Dulce Lopes Pontes | `M` | Memória (H1) |
| 05/09 | Santa Teresa de Calcutá | `m` | **existe** — Memória Facultativa (seção "Santo do dia") |
| 25/10 | Antônio de Sant'Ana Galvão | `M` | Memória (H1) |
| 19/11 | Roque González e comp. | `M` | Memória (H1) |
| 09/12 | São João Diego | `m` | Memória Facultativa |
| 12/08 | Ponciano e Hipólito | `m` | Facultativa, no **12/08** ("Santa Joana ... ou Santos Ponciano ...") |

**Teresa de Calcutá (05/09):** confirmada. Ela **não** aparece no título do dia (que é a
féria / "Santa Maria no Sábado"), mas está na seção **"Santo do dia"** como
"Santa Teresa de Calcutá, Religiosa e Fundadora (Memória Facultativa)".

## Dias particulares acrescentados (só no site/CNBB, ausentes no GCatholic)

| Data | Celebração | Grau (site) | Observação |
|---|---|---|---|
| 02/01 | Santa Brígida de Kildare | Memória Facultativa | presente em 2025 e 2026 |
| 24/05 | Nossa Senhora Auxiliadora | Memória Facultativa | presente em 2025 e 2026 |
| 24/05 | São Vicente de Lérins, abade | Memória Facultativa | ausente também na referência antiga — **confirmar inclusão** |

> Isso indica que o **GCatholic omite algumas celebrações particulares do Brasil**.
> Pode haver outras. Se quiser, faço um **crawl do site para todo o ano de 2026** e
> comparo com `dias-fixos.csv` para garantir que nenhuma ficou de fora.

## Memórias que caem no domingo

Regra a implementar: **memória (obrigatória ou facultativa) não é exibida como celebração
do dia quando a data é domingo** — o domingo tem precedência.

Confirmado em:
- **GCatholic:** omite a memória do calendário quando cai no domingo
  (ex.: Santa Maria Goretti 06/07/2025, São Benedito 05/10/2025).
- **Site CNBB:** no domingo, o **título litúrgico é o domingo**; o santo fica apenas na
  seção "Santo do dia" (ex.: Brígida 01/02/2026; Benedita 09/08/2026; Rosa de Lima
  23/08/2026; Alberto Magno 15/11/2026). Vale também para **festas de santos** em domingo
  do Tempo Comum.

## Resolvido (verdades confirmadas)

- **02/11 (Finados) = Solenidade.** O conteúdo do `pocketterco` é a referência; atualizado
  em `dias-fixos.csv` e na Parte 1.
- **24/05 São Vicente de Lérins = Memória Facultativa** (celebrado no calendário CNBB).
- **Santa Dulce (13/08) = Memória** (título litúrgico do site), apesar do texto inferior
  dizer "facultativa".
- **Memórias no domingo: exibir.** O site mostra a memória facultativa mesmo no domingo
  (abaixo do conteúdo, com o grau); o domingo permanece como celebração principal.
  Portanto o sistema **não** deve omitir a memória só por ser domingo.

## Próxima etapa de conferência (anotado — não urgente)

- **Percorrer todos os dias de um ano** no `pocketterco`
  (`.../liturgia/DD/MM/AAAA`) para capturar o **conteúdo litúrgico completo** (antífonas,
  leituras, orações), pois há antífonas/leituras próprias de **solenidades e festas** (não da
  féria) que precisam ser confirmadas.
- **Repetir em mais anos** para cobrir datas que variam e celebrações **omitidas** em certos
  anos (ex.: dias que caem em domingo/solenidade), consultando pontualmente as dúvidas.
- Objetivo futuro: uma base de conteúdo litúrgico por dia, além dos metadados (nome/grau/cor).

