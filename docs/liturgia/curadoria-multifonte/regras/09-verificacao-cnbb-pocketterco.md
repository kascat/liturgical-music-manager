# Verificação no site CNBB (pocketterco.com.br)

> Conferência dos dias **em dúvida/divergentes** entre a lista de `dados/referencia/`
> (base, GCatholic 2025–2029) e a referência antiga do sistema
> (`sistema/prisma/referencia-dias-liturgicos.ts`).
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

## Próxima etapa de conferência: coleta de conteúdo (anotado — não urgente)

- **Percorrer todos os dias** no `pocketterco` (`.../DD/MM/AAAA`) para capturar o
  **conteúdo litúrgico completo** (antífonas, leituras, salmo, aclamação, evangelho,
  orações) — há textos próprios de **solenidades e festas** (não da féria).
- Cobertura sugerida: **2021 → atual** (e anos variáveis relevantes), repetindo em mais
  anos para datas que variam e celebrações **omitidas** em certos anos.
- Objetivo: base de conteúdo litúrgico por dia (ver plano
  [`estado-atual/PLANO-PT-conteudo-por-dia.md`](estado-atual/PLANO-PT-conteudo-por-dia.md) §§12–13).

## Fonte estruturada alternativa: API `liturgia-diaria` v3 (pesquisa 29/09/2026)

Para a coleta em massa, foi pesquisada a API **`liturgia-diaria`**
(`github.com/Dancrf/liturgia-diaria`, 217★) — `https://liturgia.up.railway.app/v3/`,
`GET /v3/?dia=DD&mes=MM&ano=AAAA`. Retorna **JSON** em pt-BR:

- `{ data, celebracoes: [ { id, liturgia, cor, principal, oracoes, antifonas, leituras } ] }`.
- `oracoes`: `coleta`, `oferendas`, `comunhao`, `extras[]`.
- `antifonas`: **entrada** e **comunhao** (⚠️ **não** traz **aclamação** nem **ofertório**).
- `leituras[]`: `ordem`, `tipo` (`leitura|salmo|evangelho|extra`), `rotulo`, `opcoes[]`
  (`referencia`, `titulo`, `refrao`, `texto`); opções = forma longa/breve; Vigília Pascal
  traz 7 leituras + salmos + Exulte.
- **Múltiplas celebrações/dia** (`principal: true|false`), cobrindo féria × memória e
  formulários (24/12: "Missa da Manhã" + "Missa da Noite").

**Cobertura verificada:** **2024 em diante** (2023 e anteriores → 404; 2027 OK).
Consequência: **2024+2025+2026** cobrem os ciclos **A, B e C** (jan–nov) **e** o
Advento/Natal de **dezembro** (2024=C, 2025=A, 2026=B).

**Decisão do plano de conteúdo:** usar a **API como fonte primária estruturada** e o
**Pocket Terço** apenas para **aclamação ao Evangelho** e **antífona do ofertório** (campos
ausentes na API) + verificação cruzada. Textos completos © CNBB não vão para o git — ficam
no volume `dados/`/banco. Ver `estado-atual/PLANO-PT-conteudo-por-dia.md` §3.

## Coleta do HTML do Pocket Terço (fonte primária de conteúdo — 2026)

O Pocket Terço é a **fonte primária de conteúdo** (mais completa que a API). Para preservar
tudo sem depender de parser frágil, `sistema/scripts/coletar-pocketterco.ts` salva **só o `<main>`** de
cada dia (**2021→hoje**, 2.095 dias) em
`dados/fontes/pocketterco/html/YYYY-MM-DD.html` (sem scripts, menus e anúncios). Estrutura
verificada:

- Seções: Antífona de entrada · Coleta · 1ª Leitura · Salmo (refrão+estrofes+**vídeo**) ·
  **Aclamação** · Evangelho · **Antífona do Ofertório** · Sobre as Oferendas · **Antífona da
  Comunhão** · Depois da Comunhão · Homilia · Santo do dia.
- Entrada/Comunhão têm **Missal + Gradual** em `id='antifonaEntradaMissal/Gradual'` (idem
  comunhão), com latim+vernáculo; ofertório em bloco único (latim+vernáculo).
- O **`<h1>`** indica a celebração do dia (féria × memória × solenidade) e aplica a **regra da
  extensão** (o link do Gradual aponta para o domingo nas férias).
- O **Comum** **não** é rotulado → inferir por comparação e mandar para revisão.
- A extração estruturada (JSON) é feita na **análise dia a dia**, pois a estrutura do site
  variou entre 2021 e 2026 — ver `estado-atual/PLANO-PT-conteudo-por-dia.md` §7.6.

### ⚠️ Cuidados ao coletar (importante)

1. **Nem toda celebração tem a liturgia completa no site.** Em dias com **mais de um
   formulário** (Natal — Vigília/Noite/Aurora/Dia; vigílias; Vigília Pascal), o site costuma
   exibir **apenas um ou dois**. **Anotar os dias/celebrações faltantes** e buscar a
   liturgia em **outra fonte**.
   - **24/12/2025 (exemplo real):** o site traz **"Dia"** = **féria do Advento**
     (`Lc 1,67-79`) e **"Noite"** = **Missa da Noite** (`Lc 2,1-14`). **Não** traz a
     **Missa da Vigília** (`Mt 1`) nem a **Aurora** (`Lc 2,15-20`) — ficam pendentes de
     consulta em outra fonte.
2. **Cuidado ao associar a liturgia ao dia do BD.** O rótulo do site ("Dia"/"Noite") **não**
   corresponde necessariamente ao registro do sistema. No exemplo, "Dia" é a **féria**
   (`adv-d24`), não a "Missa do Dia do Natal"; "Noite" é `natal-noite`, não `natal-vigilia`.
3. **Verificação cruzada obrigatória:** conferir leituras, salmo, **versículo de aclamação**,
   evangelho, antífonas e orações em **≥ 2 fontes** confiáveis (CNBB/Missal oficial etc.)
   antes de cadastrar; registrar a fonte e divergências em `observação`.
4. **Processo não automático:** baixar **vários dias por vez** e salvar em arquivos nomeados
   pela data litúrgica; a decisão final de "qual texto é o do dia/qual ciclo" é
   **analisada** (humana/assistida) antes de montar o dataset — **não** gravar direto no BD.

