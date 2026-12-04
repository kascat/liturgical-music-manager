# Revisão completa dos cantos — 33º Domingo do TC e Cristo Rei

> **Handoff para a próxima sessão.** Objetivo: revisar **todos os 206 cantos únicos** das
> duas importações (33º Domingo do Tempo Comum e Cristo Rei), conferindo **liturgia,
> título, autores, momentos, descrição, letra/cifra, links, vínculos, ano/paridade e flags**.
> Não iniciar a importação de outros dias sem pedido do dono.

## 0. Prompt de retomada (copiar na nova sessão)

```text
Leia AGENTS.md, a skill .opencode/skills/importacao-inteligente-liturgia-cantos/SKILL.md,
este handoff e o inventário em
docs/plans/cadastro-automatico-cantos/dados/inventario-33-cristo-rei.csv.
Revise todos os 206 cantos das importações do 33º Domingo do TC (tc-s33-dom / Ano A) e de
Cristo Rei (cristo-rei), com liturgia, título, autores, momentos, descrição, letra/cifra,
links, vínculos de dia/semana/conteúdo, ano/paridade e flags. A revisão de Cristo Rei/34ª
semana já foi feita; concentre-se na revisão integral do 33º e nos 7 sem vídeo do CR.
Ainda há 153 cantos com vídeo e cifra vazia (50 do CR, 51 do 33º, 52 genéricos). Preencha
letra/cifra da descrição somente quando título/créditos baterem e o texto for completo e
inequívoco; senão registre o motivo em nota. Faça backup do banco antes de aplicar,
trabalhe em lotes, atualize relatórios/docs e rode os testes + build ao final.
```

## 1. Escopo

- **206 cantos únicos**:
  - **33º Domingo**: 58 próprios + 41 genéricos do Tempo Comum (99 do post).
  - **Cristo Rei**: 87 próprios + 29 genéricos do TC + 1 da 34ª semana (`#318`) — 117 únicos
    (118 itens; `#319` unificado). **0 incertos**.
  - Há **sobreposição** entre os posts (10 genéricos aparecem nos dois); 205 do relatório
    de genéricos + `#318` = **206**.
- **33º Domingo**: dia `tc-s33-dom`, semana `tempo-comum-33`, **Ano A** (2026-11-15).
  A semana importada tem 7 dias + 3 santos (Santa Isabel da Hungria, Santo Agostinho e
  Santos Roque Gonzalez e companheiros).
- **Cristo Rei**: dia `cristo-rei` (2026-11-22). A semana seguinte é `tempo-comum-34`;
  o canto “O Senhor vai falar-nos de paz” (`#318`) está em `tc-s34-dom` + `tempo-comum-34`
  (não em `cristo-rei`).
- **Conteúdo litúrgico importado**: 23 dias + 7 Comuns sintéticos = **362 itens**
  (`DiaConteudo`), com **141 vínculos `CantoConteudo`**. A 34ª semana foi importada
  (6 dias, 90 itens) e Cristo Rei está em 23 itens.
  - 33º: 7 dias + 3 santos (10 dias) — 24 itens no domingo + férias/santos.
  - Cristo Rei: 23 itens; 34ª semana (seg–sáb): 90 itens.
  - Também importados na amostra: Natal do Senhor e Natal da Noite, Apresentação de Nossa
    Senhora, Quarta-feira Santa, 15º Domingo do TC e 15ª quarta-feira, além dos 7 Comuns.
- **Não** importar os demais dias/conteúdo em massa sem pedido; o conteúdo do Pocket Terço
  ainda não é verdade final.

## 2. Estado atual (2026-11-24)

- Branch: `liturgia-vinculada-ao-dia` (base `main` `503ea0b`); PR a ser aberta pelo dono.
- Banco local (`data/liturgy.db`, **gitignored**): **395 cantos**, **362 `DiaConteudo`**,
  **7 Comuns**, **141 `CantoConteudo`**.
- Backups: `data/liturgy.db.bak-pre-revisao-genericos-20261124-175154` (antes da revisão
  dos genéricos). Fazer novo backup antes da próxima rodada.
- API: `/api/dia/cantos?data=2026-11-15` → **150**; `2026-11-22` → **173** (incertos não
  aparecem; genéricos do TC aparecem).
- Testes/build: `test:liturgia-conteudo` (362 itens/7 Comuns), `test:liturgical` (237),
  `test:regras-cantos` e `npm run build` passando.

> **Atenção:** o banco, `data/liturgia/conteudo` e `data/liturgia/midia` **não vão para o
> git**. A próxima sessão deve acontecer no mesmo workspace (ou restaurar o backup +
> conteúdo local). O código/docs da branch vão para a `main` via PR.

## 3. O que já foi feito

- Estrutura de liturgia: schema `DiaConteudo`/`CantoConteudo`, Comuns, `categorias`,
  `nomeLiturgicoCurto`; motor/resolver; API `/api/dia/conteudo`; UI de seleção de
  celebração/Comum, badges de dimensão e Latim/Vernáculo.
- Importador/validador v3 e testes de conteúdo; conteúdo local de **23 dias + 7 Comuns**.
- Revisão de vínculos dos dois lotes:
  - **33º:** 58 próprios no dia (54 completos + 4 sem vídeo), 41 genéricos do TC
    (dia/semana removidos, `genericoTempos=["tempo_comum"]`), 29 vínculos de semana,
    58 de conteúdo.
  - **Cristo Rei (revisão 2026-11-24):** **87 próprios** (80 com vídeo + 7 sem vídeo),
    **29 genéricos do TC**, **1 da 34ª semana** (`#318`) e **0 incertos**; 37 cifras;
    141 vínculos `CantoConteudo`. `#291` (C), `#312` (B), `#353` (A), `#383`/`#384`,
    `#385` (C), `#390`/`#391` próprios; `#321`, `#323`/`#324`, `#362`, `#386`, `#396`
    genéricos. A API filtra `CantoConteudo` por ciclo/ferial.
  - **`#227`** (salmo de Reginaldo Veloso): cifra/letra da descrição do vídeo.
  - **`#360`** (“Ó Senhor nosso Deus — Salmo 8”): letra da descrição do vídeo.
  - **`#318`** (“O Senhor vai falar-nos de paz”): 34ª semana/34º Domingo, **A/B/C**;
    `Canto.semanas` + `CantoDia` em `tc-s34-dom`; a antífona é estável, variam as leituras.
  - `#210` artistas corrigidos; `#130` momento Final.
- Regra documentada na skill/`PROCESSO.md`: próprio/generico conhecido/incerto, flags e
  extração de letra/cifra das descrições.

## 4. Pendências — prioridade da revisão

### 4.1 Incertos (0) — resolvidos na revisão de 2026-11-24

Os 10 incertos de Cristo Rei foram decididos: **4 próprios** (`#353`, `#383`, `#384`,
`#385`) e **6 genéricos** (`#321`, `#323`, `#324`, `#362`, `#386`, `#396`). Além deles,
`#291` foi de genérico para próprio (C) e `#390`/`#391` de genérico para próprios. Ver
[`revisao-cristo-rei-34-2026-11-24.md`](dados/revisao-cristo-rei-34-2026-11-24.md).
**Não há cantos ocultos por incerteza neste lote.**

### 4.2 Próprios sem vídeo (12 no total; 7 do CR) — conferir descrição/links

Já estão listados (`naoListar=false`), mas com `rascunho`/`sugestao` e sem vídeo seguro.
Tentar achar vídeo/partitura ou confirmar que não existe.

- 33º: `#226`, `#230` (Salmo 127), `#243`, `#249` (Aleluia — Ficai em mim).
- Cristo Rei: `#303` (Cordeiro), `#325`, `#328`, `#331` (Salmo 22/23), `#339`
  (É bendito), `#363` (O Filho do Homem virá), `#364` (Cristo Rei do Universo).
  Esses 7 estão listados, com `rascunho`/`sugestao`.

### 4.3 Vídeo + cifra vazia (153 dos 206) — **segunda passada**

O inventário CSV traz `cifra_chars=0` e `video_url`. Para cada um:

1. Buscar a descrição (`yt-dlp --skip-download --dump-single-json --no-warnings <url>`).
2. Conferir se **título/créditos** da descrição batem com o canto (evitar match errado).
3. Se houver **letra/cifra completa e inequívoca**, preencher `Canto.cifra` limpando
   cabeçalho/rodapé promocional e registrar em `nota` (“extraída da descrição do
   vídeo; conferir formatação/tonalidade”).
4. Se for trecho, créditos, letra de outro canto ou ambíguo, **não preencher**; registrar
   o motivo.
5. Salvar o JSON bruto de cada descrição em `data/liturgia/revisao/descricoes/<id>.json`
   (gitignored) para auditoria.

> **O que já foi feito:** na revisão CR/34ª, 34 cifras/letras foram extraídas das descrições
> (ex.: `#353`, `#383`, `#384`, `#386`, `#390`, `#391`, `#394`, `#395`, `#304`, `#309`,
> `#310`, `#312`–`#317`, `#320`, `#346`, `#354`–`#359`, `#369`–`#381`). Restam **153** com
> vídeo e cifra vazia (50 do CR, 51 do 33º, 52 genéricos); muitas descrições só têm
> créditos/links, então a segunda passada deve usar cifra/partitura externa quando o dono
> autorizar. O `youtube-details.json` **não** guarda a descrição completa.

### 4.4 Migrar notas técnicas de `observacoes` para `nota` — ✅ feito (2026-11-28)

`npm run cantos:migrar-notas -- --apply` moveu os blocos `[auto …]` e `[revisão …]` de
**206 cantos** dos 2 últimos posts/lists de `observacoes` para `nota`; o texto público
permaneceu em `observacoes` (0 marcadores técnicos restantes).

### 4.5 Revisão de todos os 206 (além das pendências acima)

Para cada canto, conferir e corrigir quando necessário:

- **Título**: manter “Salmo X” e a tradução; não fundir versões de autores diferentes sem
  certeza; usar `“ (Cópia)”` só para clones intencionais.
- **Autores**: remover fontes (Missal, Liturgia das Horas, Lecionário, Gradual), referências
  bíblicas e localidades; manter compositores, letristas, adaptadores e grupos.
- **Momentos**: Entrada, Ofertório, Comunhão, Final, etc.; conferir se o post/descrição
  indicam outro momento.
- **Links**: vídeo/áudio/partitura/cifra; deduplicar por `videoId` (YouTube) e `fileId`
  (Drive); marcar partituras do Drive com `exibirPartitura` quando aplicável.
- **Descrição**: usar para autores, referências, links e letra/cifra; registrar no
  `nota` o que foi aproveitado e o que ficou em dúvida.
- **Classificação**: próprio × genérico do TC × incerto. Ver §5.
- **Vínculos**: `CantoDia` (dia), `Canto.semanas` (semana), `CantoConteudo` (item
  litúrgico), `genericoTempos` (tempo). Não duplicar.
- **Ano/paridade**: `CantoDia.anos` (A/B/C) e `paridades` (Par/Ímpar) só quando a liturgia
  ou a fonte restringirem; vazio = todos. Não confundir ano litúrgico com ano civil.
- **Flags**: `naoListar` (visibilidade pública), `rascunho` (Pendente interno),
  `sugestao` (opção sugerida). Ver §5.
- **Dia litúrgico**: validar a celebração, o grau, a cor, a prioridade e o tempo; conferir
  se o canto é do dia, da semana, do Comum ou do tempo.
- **Conteúdo**: validar o item `DiaConteudo` (slot, ciclo A/B/C, ferial I/II, variante,
  tradução) e o vínculo `CantoConteudo`; lembrar que o conteúdo do Pocket Terço é draft.
- **Duplicatas**: comparar título+autor+links; não mesclar sem confirmação; registrar IDs
  relacionados na observação.

## 5. Regras de decisão (obrigatórias)

### 5.1 Classificação

- **Próprio do dia**: antífona, salmo, aclamação, evangelho, hino próprio da celebração —
  `CantoDia` no dia; se a antífona vale para a semana, também `Canto.semanas`; quando for
  item litúrgico, `CantoConteudo`; **listar** (`naoListar=false`).
- **Genérico conhecido**: preces de ofertório, refrão orante, hino geral do tempo —
  **sem** `CantoDia`/semana; `genericoTempos=["tempo_comum"]` (ou outro tempo); **listar**.
  Se veio de uma sugestão com vínculo de dia, remover o vínculo.
- **Incerto**: não decidir por chute — **sem vínculo**; `naoListar=true`, `rascunho=true`,
  `sugestao=true`; explicar em `nota` o que falta conferir.

### 5.2 Flags

- `naoListar=true` oculta de **todas** as listagens públicas (busca e tela do dia), mas
  mantém `/canto/:id`. É a lista de incertos a revisar.
- `rascunho` é marcador interno (Pendente) e **não** oculta listagens.
- `sugestao` é marcador de opção sugerida; **não** oculta listagens.
- Próprio/genérico aprovado: `naoListar=false`; `rascunho/sugestao` podem ficar `true` se
  faltar vídeo/verificação.

### 5.3 Descrição e cifra

- Preencher `Canto.cifra` somente com **letra/cifra completa e inequívoca** da descrição,
  limpa de cabeçalho/rodapé (inscrição, redes, site, álbum).
- Conferir **título/créditos** antes; em match de baixa confiança, não preencher sem
  checagem.
- Se a descrição tiver só **letra** (sem cifra), pode preencher a letra; registrar que não
  há cifra.
- Se for trecho/ambíguo, **não** preencher; observação com o motivo.
- Exemplos: `#227` (cifra/letra) e `#360` (letra) validados.

### 5.4 Liturgia

- Fonte de verdade das regras: `docs/calendario-liturgico-brasil.md`.
- Motor único: `server/utils/liturgical-calendar.ts`; não duplicar regra em rotas.
- Conteúdo: `docs/liturgia/conteudo/INSTRUCOES.md` (slots, tipos, A/B/C, ferial I/II,
  Comuns). **Não** usar `dias-conteudo.csv`/`DiaConteudo` antigo como fonte de texto.
- Resolução: próprio > Comum > domingo/féria; fallback do dia principal; filtros por
  dimensão; ver `server/utils/liturgia-resolver.ts`.
- Comuns: `Comum` sintético; `DiaConteudo.comumSlug`; o canto vinculado ao Comum aparece
  nos dias que o usam.
- 33º é **Ano A**; Cristo Rei é a **34ª semana** (o domingo é Cristo Rei; a semana seguinte
  é `tempo-comum-34`).

## 6. Dados e artefatos

| Caminho | O que é |
|---|---|
| `docs/plans/cadastro-automatico-cantos/dados/inventario-33-cristo-rei.csv` | **Inventário dos 206** (id, canto, classificação, vínculos, flags, cifra, vídeo, links, observações). |
| `docs/plans/cadastro-automatico-cantos/dados/revisao-genericos-2026-11-24.md` | Resultado da revisão de genéricos/próprios/incertos. |
| `docs/plans/cadastro-automatico-cantos/dados/2026-tempo-comum-33/` | Post, matches, decisão, relatório e revisão do 33º. |
| `docs/plans/cadastro-automatico-cantos/dados/2026-cristo-rei/` | Post, matches, decisão, relatório e vínculos de Cristo Rei. |
| `docs/plans/cadastro-automatico-cantos/PROCESSO.md` | Runbook de importação/revisão. |
| `.opencode/skills/importacao-inteligente-liturgia-cantos/SKILL.md` | Skill do processo (classificação, descrição, flags, liturgia). |
| `data/liturgia/conteudo/` | Conteúdo local para importação (gitignored). |
| `docs/liturgia/conteudo/` | Conteúdo canônico em JSON (tracked; draft, revisar). |
| `data/liturgia/midia/` | Mídia local (gitignored). |
| `data/liturgia/revisao/` | Caches/relatórios locais da revisão (gitignored). |
| `data/liturgy.db` | Banco SQLite local (gitignored). |
| `data/liturgy.db.bak-pre-revisao-genericos-20261124-175154` | Backup antes da revisão de genéricos. |

Relatórios de origem: `2026-tempo-comum-33/relatorio-importacao.md`,
`2026-cristo-rei/relatorio-importacao.md`, `matches.md`, `auditoria-similares.md` e
`analise-descricoes.md` (33º).

## 7. Comandos úteis

```bash
# Banco/consultas (container de dev)
docker exec -it liturgical-music-dev npx prisma studio
docker exec -it liturgical-music-dev npm run test:liturgia-conteudo
docker exec -it liturgical-music-dev npm run test:liturgical
docker exec -it liturgical-music-dev npm run test:regras-cantos
docker exec -it liturgical-music-dev npm run build

# Backup/restore manual
cp data/liturgy.db data/liturgy.db.bak-$(date +%Y%m%d-%H%M%S)

# Descrição de um vídeo (yt-dlp disponível no container de dev)
docker exec liturgical-music-dev sh -lc \
  'yt-dlp --skip-download --dump-single-json --no-warnings "<url>" > /tmp/v.json'
```

Consulta rápida dos pendentes (Prisma/tsx ou admin):

- `naoListar=true` + `rascunho=true` + `sugestao=true` → incertos.
- `naoListar=false` + sem link `Video` → próprios sem vídeo.
- link `Video` + `cifra` vazia → candidatos a letra/cifra da descrição.
- `genericoTempos` contém `tempo_comum` + sem `CantoDia` → genéricos do TC.
- `dias` contém `tc-s33-dom`/`cristo-rei` → próprios dos lotes.
- `conteudos` → vínculos `CantoConteudo` (dia/slot).

## 8. Passo a passo sugerido

1. **Preparar**: ler AGENTS + skill + este handoff; conferir se está no workspace com o
   banco correto; rodar `npm run test:liturgia-conteudo` e `npm run build` (ou conferir
   último build); fazer backup do `.db`.
2. **Inventariar**: abrir o CSV; se o banco mudou, regenerar o inventário; conferir os 10
   incertos (0) e os 12 sem vídeo (7 do CR).
3. **Revisar incertos** (10): buscar descrição/vídeo, comparar com a liturgia, decidir
   próprio/genérico/incerto; aplicar flags/vínculos; atualizar observação.
4. **Revisar sem vídeo** (11): procurar vídeo/partitura; se não houver, manter observação.
5. **Varredura de descrições** (153): em lotes de ~15–20; salvar JSON bruto; preencher
   cifra/letra quando inequívoca; registrar pendências.
6. **Revisão integral dos 206**: título, autores, momentos, links, ano/paridade, conteúdo,
   duplicatas; corrigir e registrar.
7. **Validar**: API dos dias (33/CR/34), incertos ocultos, genéricos listados, conteúdos
   com tags; rodar testes e build; conferir contagens.
8. **Documentar**: atualizar este handoff/relatórios, `estado-atual`, `README`/`INDICE`,
   skill/PROCESSO se a regra mudar; commit; PR.

## 9. Critérios de aceite da próxima revisão

- Os **206** cantos revisados (não só os pendentes), com decisão registrada.
- **0 incertos** sem justificativa; os que continuarem incertos com `naoListar=true` e
  motivo claro.
- Próprios/genéricos classificados corretamente; genéricos sem vínculo de dia/semana;
  próprios com dia/semana/conteúdo coerentes.
- Títulos/autores/momentos/links conferidos; duplicatas tratadas.
- Descrições de todos os cantos com vídeo verificadas; cifra/letra preenchida quando
  completa/inequívoca; pendências com motivo.
- Ano/paridade e Comuns conferidos; `CantoConteudo` coerente com a liturgia.
- Flags coerentes (`naoListar`/`rascunho`/`sugestao`).
- Testes + build passando; API/UI sem regressão; relatório final e commit.

## 10. Caveats e decisões já tomadas

- O conteúdo litúrgico do Pocket Terço **não é verdade final**; a amostra importada serve
  para validar a estrutura. Não importar os 498 dias sem pedido.
- A classificação de genéricos foi feita por título/descrição/uso; os 10 incertos de CR
  foram resolvidos e `#396` ficou como genérico. Reavaliar com calma.
- Vários matches de vídeo têm score baixo (ex.: `#360` 0,47, mas descrição confirmou);
  conferir título/créditos antes de usar descrição.
- `Canto.tempos` está deprecado; usar `genericoTempos`.
- Antífonas do TC (entrada/ofertório/comunhão) são estáveis por semana/domingo em A/B/C;
  leituras/salmo/evangelho variam. `#318` usa `Canto.semanas` e não deve ser limitado a um ano
  sem comparar os outros.
- `semana_santa` na UI vs `quaresma` no motor: não misturar.
- O admin ainda **não** tem UI de `DiaConteudo`; a importação é por script.
- O banco e o conteúdo/mídia são locais (gitignored); o PR leva código/docs, não o `.db`.
  Após o merge, a próxima sessão precisa do mesmo workspace/backup ou reimportar o conteúdo.
- A branch inclui a documentação/dataset de liturgia (`docs/liturgia/`), incluindo
  referências/curadoria; não apagar sem confirmação.

## 11. Referências rápidas

- `docs/plans/liturgia-comuns-e-vinculos.md` — plano/runbook da estrutura.
- `docs/plans/liturgia-conteudo-local.md` — inventário do conteúdo local.
- `docs/liturgia/verificacao-cnbb-pocketterco.md` — conferência da fonte.
- `docs/plans/cadastro-automatico-cantos/dados/INDICE.md` — índice dos lotes.
- `docs/estado-atual.md` — estado atual e histórico.
