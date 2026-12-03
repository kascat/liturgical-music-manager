# Revisão Cristo Rei + 34ª Semana do Tempo Comum (2026-11-24)

> **Status:** liturgia da 34ª semana importada; cantos da importação de Cristo Rei
> revisados/reclassificados. **87 próprios de Cristo Rei**, **29 genéricos**, **1 da 34ª
> semana** (`#318`) e **0 incertos**; restam **7 sem vídeo** e cifras/letras que não estavam
> na descrição. Ver pendências no fim.

## 1. Liturgia importada

- **Cristo Rei:** reimportado (23 itens; 0 criados, 23 atualizados).
- **34ª semana:** 6 dias (`tc-s34-seg` … `tc-s34-sab`) importados do JSON v3:
  **90 itens criados** (15 por dia), **0 erros**.
- **Total local:** **23 dias + 7 Comuns = 362 itens** (`DiaConteudo`), contra 272 antes.
- **Antífonas da 34ª semana** (todas as férias):
  - Entrada: cf. Sl 84,9 (Missal/Gradual).
  - Ofertório: cf. Sl 91,2.
  - Comunhão: cf. Sl 116,1-2 / Mt 28,20 / Sl 121,3-4.
  - Leituras: Daniel (Dn 1–7), Apocalipse (Ap 14–22) e Lc 21.
- Como as antífonas da semana são **genéricas/repetidas**, **não há novos cantos próprios
  da 34ª semana** além de `#318` (“O Senhor vai falar-nos de paz”), que é da 34ª semana
  **Ano A**.

## 2. Classificação dos cantos da importação de Cristo Rei

**118 itens / 117 cantos únicos** (o `#319` apareceu em Abertura e Final e foi unificado).

| Classe | Qtde | Situação |
|---|---:|---|
| **Cristo Rei** | **87** | `CantoDia` em `cristo-rei`, com ano quando aplicável; listados |
| **Genérico do TC** | **29** | sem dia/semana; `genericoTempos`; listados |
| **34ª semana** | **1** | `#318`, 34ª semana/34º Domingo (A/B/C), com `Canto.semanas`; listado |
| **Incerto** | **0** | todos resolvidos |

No conjunto dos dois lotes (33º + Cristo Rei): **206 cantos únicos** — 58 próprios do 33º,
87 próprios de Cristo Rei, 60 genéricos e 1 da 34ª semana.

### 2.1 Próprios de Cristo Rei (decisões e confirmações)

| Canto | Decisão | Evidência |
|---|---|---|
| `#291` Jesus, lembra-te de mim | **Cristo Rei Ano C** | Lc 23,35-43 (bom ladrão), Evangelho do Ano C; Taizé |
| `#294` A Ele a glória e o poder! | Cristo Rei (já era próprio; cifra/nota) | Ap 1,6; usado também na Missa do Crisma |
| `#312` O Seu Reino é um Reino eterno | **Cristo Rei Ano B** | Dn 7,13-14 |
| `#353` Igual pastor | **Cristo Rei Ano A** | vídeo “Cristo Rei do Universo — Igual Pastor, Ovelhas Separando”; Mt 25 |
| `#383` Ele será grande em toda a terra | Cristo Rei | antífona de comunhão do Gradual Simples (Mq 5,3-4; 1Cr 29) |
| `#384` Ele será grande | Cristo Rei | antífona de comunhão do Gradual Simples |
| `#385` Ao Pai agradecemos… | **Cristo Rei Ano C** | Cl 1,12-20, 2ª leitura do Ano C |
| `#390` Honra, Glória, Louvor Sempiterno | Cristo Rei | cifra/letra “Cristo Rei do universo Senhor” |
| `#391` Glória, louvor e honra a ti | Cristo Rei | letra “Cristo Rei, Redentor”; também usado em Ramos |

### 2.2 Novos genéricos

`#321` Vimos te louvar (descrição: Missa do Tempo Comum), `#323` Banhados em Cristo e
`#324` Lavados na Fonte Viva (Aspersão; disponíveis em todos os tempos), `#362` Vou sair
pelos prados buscando (pastoral), `#386` O meu Reino tem muito a dizer (parábolas do Reino)
e `#396` A luz brilhou (envio; vídeo de Cristo Rei, mas letra não confirma propriedade).

### 2.3 34ª semana

- `#318` “O Senhor vai falar-nos de paz” (Pe. Jocy Rodrigues) — **34ª semana/34º Domingo**,
  **A/B/C**: a antífona do Tempo Comum é estável por semana/domingo; variam as leituras/
  salmo/evangelho. `Canto.semanas=["tempo-comum-34"]` + `CantoDia` em `tc-s34-dom`; **sem**
  restrição de ano. A limitação anterior ao Ano A foi **corrigida**.

## 3. Ano litúrgico e conteúdo

- **Ano A:** Salmo 22(23) (`#325`–`#338`), Vinde benditos/Mt 25 (`#290`, `#361`,
  `#365`–`#367`), `#353`, `#363`, `#364`, `#382`.
- **Ano B:** `#312`.
- **Ano C:** `#291`, `#385`.
- **Aclamação** (`#339`–`#345`): mesma aclamação em A/B/C; `anos=[]` e vínculos com os três
  ciclos de conteúdo.
- **Conteúdo:** 141 vínculos `CantoConteudo` (antes 124). Novos/ajustados:
  - `#291` → `cristo-rei:evangelho` (C);
  - `#353` → `cristo-rei:evangelho` (A);
  - `#385` → `cristo-rei:segunda_leitura` (C);
  - `#339`–`#345` → `cristo-rei:aclamacao` A/B/C.
- **Correção na API:** `/api/dia/cantos` passou a filtrar os cantos ligados a
  `CantoConteudo` pelo **ciclo** e **ferial** do item. Antes, um canto do Ano C aparecia
  no Ano A (ex.: `#291`); agora não.

## 4. Infos corrigidas

- **Autores limpos:** removidas fontes/rótulos como "Gradual Simples", "Graduale Romanum",
  "Salmo 2", "Cl 1,12-20", "Melodia Alemã", "versos adap. Gregoriano", "Letra (…):",
  "Intérprete:", "Harmonização:", "Adaptação:", "Arr.:", "A.:".
  - Exemplos: `#322`, `#350`, `#351`, `#359`, `#372`, `#377`, `#381`, `#383`, `#385`,
    `#390`.
- **Cifras/letras extraídas das descrições:** **34 cantos** (ex.: `#353`, `#383`, `#384`,
  `#386`, `#390`, `#391`, `#394`, `#395`, `#304`, `#309`, `#310`, `#312`–`#317`,
  `#320`, `#346`, `#354`–`#359`, `#369`–`#381`). Total de cifras no lote: **37**
  (inclui as que já existiam, como `#106`, `#139` e `#360`).
- **Links:** adicionadas partituras de `#351` (MuseScore), `#354` (Drive), `#355`
  (Drive) e `#384` (MuseScore).
- **Flags:** próprios/genéricos listados (`naoListar=false`); 7 próprios sem vídeo seguem
  com `rascunho`/`sugestao` e listados.
- **`#396`**: listado como genérico do TC, com observação de que o vídeo é de envio de
  Cristo Rei, mas a letra não confirma.

## 5. Sem vídeo (7, listados para revisão)

`#303` O Cordeiro que foi imolado · `#325` Salmo 22(23) (Fortunata) · `#328` Salmo 22(23)
(Paulo Neto) · `#331` Salmo 22(23) (Vanessa Piaz) · `#339` É bendito (Fabreti) · `#363` O
Filho do Homem virá · `#364` Cristo Rei do Universo (Como pastor…).

> Os demais sem vídeo do lote (por exemplo, alguns do 33º) não fazem parte desta revisão.

## 6. Validação

- `DiaConteudo`: **399** (CR 23; 34ª semana 90; 7 Comuns; 28 dias).
- `CantoConteudo`: **141**.
- `/api/dia/cantos`:
  - 2026-11-15 (33º A): 152 cantos.
  - 2026-11-22 (Cristo Rei A): 180 cantos; `#291`/`#385` (C) não aparecem; `#353`
    (A) aparece.
  - 2026-11-23…28 (34ª semana): 94 cantos; `#318` aparece com “34ª Semana do Tempo Comum”.
  - 2025-11-23 (Cristo Rei C): `#291`/`#385` aparecem; `#353` e o Salmo 22 (A) não.
  - 2027-11-21 (Cristo Rei B): `#312` aparece; `#291`/`#385`/`#353` não.
  - 2027-11-22…27 (34ª semana B): `#318` **aparece** (antífona estável em A/B/C; leituras variam).
- `/api/dia/conteudo` da 34ª semana: 13 itens por dia (após resolver feria/Comum), sem erro.
- UI `/dia/2026-11-22`, `/dia/2026-11-23` e `/dia/2026-11-28`: 200.
- `test:liturgia-conteudo`, `test:liturgical`, `test:regras-cantos` e `build`: executar ao
  final da sessão (ver estado atual).

## 7. Pendências

1. **7 cantos sem vídeo** acima: procurar vídeo/partitura ou confirmar que não existe.
2. **80 dos 117** cantos de Cristo Rei continuam sem cifra/letra: em muitos casos a
   descrição do YouTube só tem créditos/links; os que tinham letra/cifra completa foram
   preenchidos. Fazer uma segunda passada por fonte externa (cifra/partitura) se o dono
   quiser.
3. **`#396`**: decidir se é próprio de Cristo Rei ou genérico; hoje está genérico do TC.
4. **33º Domingo**: ainda falta a revisão completa dos 99 cantos (título, autores,
   descrição, cifra/letra, links, ano/paridade) — ver
   [`../../revisao-completa-33-cristo-rei.md`](../../revisao-completa-33-cristo-rei.md).
5. **Conteúdo litúrgico** do Pocket Terço é draft; a 34ª semana foi importada para validar
   a estrutura, não como texto final. Em **2026-12-03** as leituras pt-PT dos 5 santos foram
   revisadas/delimitadas e reimportadas; a semana e a 1ª do Advento também foram revisadas.
6. **`tc-s34-dom` sem conteúdo próprio:** o 34º Domingo do TC é sempre Cristo Rei, então o
   dia estrutural `tc-s34-dom` (alternativo, ordem 60) fica vazio. Decidir no calendário se
   ele deve ser suprimido ou marcado `sem-conteudo-proprio` (não duplicar o conteúdo de
   `cristo-rei`).
6. **`#318`:** restaurado `Canto.semanas=["tempo-comum-34"]` + `CantoDia` em `tc-s34-dom`,
   sem restrição de ano. Antífonas do TC são estáveis por semana/domingo em A/B/C; não
   limitar a um ciclo sem comparar os outros anos.

## 8. Referências

- [`inventario-33-cristo-rei.csv`](inventario-33-cristo-rei.csv) — 206 cantos (33º + CR +
  #318), com classificação, vínculos, flags, cifra, links e observações.
- [`2026-cristo-rei/`](2026-cristo-rei/) — post, decisão, relatórios e auditoria.
- [`revisao-genericos-2026-11-24.md`](revisao-genericos-2026-11-24.md) — revisão anterior
  de genéricos/próprios/incertos.
- [`../../../liturgia/conteudo/dias/`](../../../liturgia/conteudo/dias/) — JSONs canônicos
  (34ª semana e Cristo Rei).
