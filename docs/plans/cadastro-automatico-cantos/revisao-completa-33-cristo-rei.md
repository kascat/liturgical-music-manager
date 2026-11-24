# Revisão completa dos cantos — 33º Domingo do TC e Cristo Rei

> **Handoff para a próxima sessão.** Objetivo: revisar **todos os 205 cantos únicos** das
> duas importações (33º Domingo do Tempo Comum e Cristo Rei), conferindo **liturgia,
> título, autores, momentos, descrição, letra/cifra, links, vínculos, ano/paridade e flags**.
> Não iniciar a importação de outros dias sem pedido do dono.

## 0. Prompt de retomada (copiar na nova sessão)

```text
Leia AGENTS.md, a skill .opencode/skills/importacao-inteligente-liturgia-cantos/SKILL.md,
este handoff e o inventário em
docs/plans/cadastro-automatico-cantos/dados/inventario-33-cristo-rei.csv.
Revise todos os 205 cantos das importações do 33º Domingo do TC (tc-s33-dom / Ano A) e de
Cristo Rei (cristo-rei), com liturgia, título, autores, momentos, descrição, letra/cifra,
links, vínculos de dia/semana/conteúdo, ano/paridade e flags. Comece pelos 10 incertos
(naoListar=true), depois os 11 sem vídeo, depois os 186 com vídeo e cifra vazia. Preencha
letra/cifra da descrição somente quando título/créditos baterem e o texto for completo e
inequívoco; senão registre o motivo em observacoes. Faça backup do banco antes de aplicar,
trabalhe em lotes, atualize relatórios/docs e rode os testes + build ao final.
```

## 1. Escopo

- **205 cantos únicos**:
  - **33º Domingo**: 58 próprios + 41 genéricos do Tempo Comum (99 do post).
  - **Cristo Rei**: 80 próprios + 26 genéricos do TC + 10 incertos (118 do post).
  - Há **sobreposição** entre os posts (10 genéricos aparecem nos dois), por isso 205 únicos.
- **33º Domingo**: dia `tc-s33-dom`, semana `tempo-comum-33`, **Ano A** (2026-11-15).
  A semana importada tem 7 dias + 3 santos (Santa Isabel da Hungria, Santo Agostinho e
  Santos Roque Gonzalez e companheiros).
- **Cristo Rei**: dia `cristo-rei` (2026-11-22). A semana seguinte é `tempo-comum-34`;
  o canto “O Senhor vai falar-nos de paz” (`#318`) está em `tc-s34-dom` + `tempo-comum-34`
  (não em `cristo-rei`).
- **Conteúdo litúrgico importado**: 17 dias + 7 Comuns sintéticos = **272 itens**
  (`DiaConteudo`), com **124 vínculos `CantoConteudo`**.
  - 33º: 7 dias + 3 santos (10 dias) — 24 itens no domingo + férias/santos.
  - Cristo Rei: 23 itens.
  - Também importados na amostra: Natal do Senhor e Natal da Noite, Apresentação de Nossa
    Senhora, Quarta-feira Santa, 15º Domingo do TC e 15ª quarta-feira, além dos 7 Comuns.
- **Não** importar os demais dias/conteúdo em massa sem pedido; o conteúdo do Pocket Terço
  ainda não é verdade final.

## 2. Estado atual (2026-11-24)

- Branch: `liturgia-vinculada-ao-dia` (base `main` `503ea0b`); PR a ser aberta pelo dono.
- Banco local (`data/liturgy.db`, **gitignored**): **395 cantos**, **272 `DiaConteudo`**,
  **7 Comuns**, **124 `CantoConteudo`**.
- Backups: `data/liturgy.db.bak-pre-revisao-genericos-20261124-175154` (antes da revisão
  dos genéricos). Fazer novo backup antes da próxima rodada.
- API: `/api/dia/cantos?data=2026-11-15` → **150**; `2026-11-22` → **173** (incertos não
  aparecem; genéricos do TC aparecem).
- Testes/build: `test:liturgia-conteudo` (272 itens/7 Comuns), `test:liturgical` (237),
  `test:regras-cantos` e `npm run build` passando.

> **Atenção:** o banco, `data/liturgia/conteudo` e `data/liturgia/midia` **não vão para o
> git**. A próxima sessão deve acontecer no mesmo workspace (ou restaurar o backup +
> conteúdo local). O código/docs da branch vão para a `main` via PR.

## 3. O que já foi feito

- Estrutura de liturgia: schema `DiaConteudo`/`CantoConteudo`, Comuns, `categorias`,
  `nomeLiturgicoCurto`; motor/resolver; API `/api/dia/conteudo`; UI de seleção de
  celebração/Comum, badges de dimensão e Latim/Vernáculo.
- Importador/validador v3 e testes de conteúdo; conteúdo local de 17 dias + 7 Comuns.
- Revisão de vínculos dos dois lotes:
  - **33º:** 58 próprios no dia (54 completos + 4 sem vídeo), 41 genéricos do TC
    (dia/semana removidos, `genericoTempos=["tempo_comum"]`), 29 vínculos de semana,
    58 de conteúdo.
  - **Cristo Rei:** 80 próprios (73 completos + 7 sem vídeo), 26 genéricos do TC, 66 de
    conteúdo e **10 incertos** com `naoListar=true`.
  - **`#227`** (salmo de Reginaldo Veloso): cifra/letra da descrição do vídeo.
  - **`#360`** (“Ó Senhor nosso Deus — Salmo 8”): letra da descrição do vídeo.
  - **`#318`** (“O Senhor vai falar-nos de paz”): `tc-s34-dom` + `tempo-comum-34`, listado.
  - `#210` artistas corrigidos; `#130` momento Final.
- Regra documentada na skill/`PROCESSO.md`: próprio/generico conhecido/incerto, flags e
  extração de letra/cifra das descrições.

## 4. Pendências — prioridade da revisão

### 4.1 Incertos (10, todos de Cristo Rei) — **primeiro**

Estão com `naoListar=true`, `rascunho=true`, `sugestao=true`; o motivo está em
`observacoes`. Decidir se são **próprios**, **genéricos do TC** ou **continuam incertos**.

- `#321` Vimos te louvar, ó Senhor
- `#323` Banhados em Cristo
- `#324` Lavados na Fonte Viva
- `#353` Igual pastor
- `#362` Vou sair pelos prados buscando
- `#383` Ele será grande em toda a terra
- `#384` Ele será grande
- `#385` Ao Pai agradecemos, pois o Senhor nos conduz
- `#386` O meu Reino tem muito a dizer
- `#396` A luz brilhou

### 4.2 Próprios sem vídeo (11) — conferir descrição/links

Já estão listados (`naoListar=false`), mas com `rascunho`/`sugestao` e sem vídeo seguro.
Tentar achar vídeo/partitura ou confirmar que não existe.

- 33º: `#226`, `#230` (Salmo 127), `#243`, `#249` (Aleluia — Ficai em mim).
- Cristo Rei: `#303` (Cordeiro), `#325`, `#328`, `#331` (Salmo 22/23), `#339`
  (É bendito), `#363` (O Filho do Homem virá), `#364` (Cristo Rei do Universo).

### 4.3 Vídeo + cifra vazia (186 dos 205) — **varredura de descrições**

O inventário CSV traz `cifra_chars=0` e `video_url`. Para cada um:

1. Buscar a descrição (`yt-dlp --skip-download --dump-single-json --no-warnings <url>`).
2. Conferir se **título/créditos** da descrição batem com o canto (evitar match errado).
3. Se houver **letra/cifra completa e inequívoca**, preencher `Canto.cifra` limpando
   cabeçalho/rodapé promocional e registrar em `observacoes` (“extraída da descrição do
   vídeo; conferir formatação/tonalidade”).
4. Se for trecho, créditos, letra de outro canto ou ambíguo, **não preencher**; registrar
   o motivo.
5. Salvar o JSON bruto de cada descrição em `data/liturgia/revisao/descricoes/<id>.json`
   (gitignored) para auditoria.

> **Por que ficou pendente?** Na revisão anterior só foram puxadas as descrições de `#227`
> e `#360`; a varredura em lote não foi executada. O `youtube-details.json` das importações
> **não** guarda a descrição completa (só autores/referências).

### 4.4 Revisão de todos os 205 (além das pendências acima)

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
  `observacoes` o que foi aproveitado e o que ficou em dúvida.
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
  `sugestao=true`; explicar em `observacoes` o que falta conferir.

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
| `docs/plans/cadastro-automatico-cantos/dados/inventario-33-cristo-rei.csv` | **Inventário dos 205** (id, canto, classificação, vínculos, flags, cifra, vídeo, links, observações). |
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
   incertos e os 11 sem vídeo.
3. **Revisar incertos** (10): buscar descrição/vídeo, comparar com a liturgia, decidir
   próprio/genérico/incerto; aplicar flags/vínculos; atualizar observação.
4. **Revisar sem vídeo** (11): procurar vídeo/partitura; se não houver, manter observação.
5. **Varredura de descrições** (186): em lotes de ~15–20; salvar JSON bruto; preencher
   cifra/letra quando inequívoca; registrar pendências.
6. **Revisão integral dos 205**: título, autores, momentos, links, ano/paridade, conteúdo,
   duplicatas; corrigir e registrar.
7. **Validar**: API dos dias (33/CR/34), incertos ocultos, genéricos listados, conteúdos
   com tags; rodar testes e build; conferir contagens.
8. **Documentar**: atualizar este handoff/relatórios, `estado-atual`, `README`/`INDICE`,
   skill/PROCESSO se a regra mudar; commit; PR.

## 9. Critérios de aceite da próxima revisão

- Os **205** cantos revisados (não só os pendentes), com decisão registrada.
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
- A classificação de genéricos foi feita por título/descrição/uso; os 10 incertos são os
  que não deram para decidir. Reavaliar com calma.
- Vários matches de vídeo têm score baixo (ex.: `#360` 0,47, mas descrição confirmou);
  conferir título/créditos antes de usar descrição.
- `Canto.tempos` está deprecado; usar `genericoTempos`.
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
