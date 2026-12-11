---
name: importacao-inteligente-liturgia-cantos
description: Execute a importação inteligente de liturgia e/ou cantos para uma data, domingo, semana ou dia litúrgico. Use quando o dono pedir para importar/cadastrar os cantos ou a liturgia de uma data/semana, principalmente quando fornecer um link de post/lista de cantos (Instagram/YouTube) e quiser cruzamento com a liturgia, anos A/B/C, par/ímpar, Comuns, dias coexistentes e fontes. Também use quando pedir apenas a liturgia de um dia/semana.
---

# Skill: Importação inteligente de liturgia + cantos

Esta skill define o **modo completo** de importação: primeiro entender e completar a
**liturgia** do(s) dia(s), depois extrair/casar/cadastrar os **cantos** e decidir os vínculos
com conhecimento litúrgico — nunca no escuro. O objetivo é alimentar o acervo em lotes
pequenos, com atenção e rastreabilidade.

## Quando usar

- O dono manda um **link de post/lista de cantos** de um domingo/semana/dia.
- O dono pede para **importar apenas a liturgia** de uma data/semana.
- O dono pede para **revisar vínculos** de cantos já importados.

## Regras de ouro

1. **Não inventar texto litúrgico.** Texto só de fonte (JSON canônico/v3, Pocket Terço, fontes
   mapeadas). Se faltar: registrar `faltantes`/pendência e/ou perguntar.
2. **Conteúdo do JSON é semente, não verdade.** Revisar/cruzar antes de importar em massa.
   O validador estrutural não prova conteúdo correto.
3. **Vínculo só com certeza.** Na dúvida: `naoListar=true` + `nota` + relatório.
4. **Nunca duplicar canto.** Enriquecer; versões só quando crédito/refrão/vídeo distingue.
5. **Conteúdo textual, mídia e cantos são separados:** textos vão para `DiaConteudo`; mídia
   (`video`/`melodia`/`partitura`) para `data/liturgia/midia`; canto para `Canto`/`Link`.
6. **Nada de commit/push** sem pedido explícito do dono.
7. **Backup do banco** antes de migrations/imports com `--apply`.
8. **Conteúdo em arquivo não sobe no git** (`data/` é gitignored); mantenha o inventário em
   `docs/plans/liturgia-conteudo-local.md`.
9. **Fontes brutas ficam dentro do projeto** em
   `docs/liturgia/curadoria-multifonte/dados/fontes/` (Pocket Terço HTML, Lecionários pt-PT,
   IGMR). PDFs/HTML/texto são **ignorados pelo git**, mas existem localmente; **nunca** use a
   pasta externa `../curadoria-multifonte-...`.
10. **Cada dia litúrgico tem sua liturgia**: santo/memória não mistura com a féria nem com
   outra celebração da mesma data. Use o seletor para cada um; o motor não usa fallback do
   principal para santos/memórias.
11. **PT local × online:** use o HTML local (`docs/liturgia/curadoria-multifonte/dados/fontes/pocketterco/html/`,
   até 2026-12-12) para datas cobertas. Para **datas atuais/novas** fora da cobertura, busque
   atualizado no site do PT e **salve o HTML localmente** (nos dois espelhos + manifesto)
   **antes** de extrair — ver `INSTRUCOES.md` §2.1. Nunca extraia sem a fonte salva.

## Entradas

- Data civil (`AAAA-MM-DD`) ou expressão (“33º Domingo do TC”, “semana 33”, “Cristo Rei”).
- Link do post/lista de cantos (opcional quando for só liturgia).
- Link da playlist (se não vier, extrair da legenda do post).
- Observações do dono.

Se faltar algo essencial (data/semana ambígua, link necessário, ano A/B/C), **pergunte**.

---

## Fase 0 — Resolver o escopo litúrgico

1. Resolver a data e o(s) `DiasLiturgicos` no banco (`Calendario`/motor). Garantir o ano gerado.
2. Listar **todos os dias litúrgicos da data civil** (ordem de `ordemDestaque`), não só o título.
3. Determinar:
   - ciclo **A/B/C** (`utils/liturgia.ts` → `anoLiturgico`);
   - paridade **Par/Ímpar** (`anoParImpar`);
   - tempo/semana (`obterQueryDiaLiturgico`);
   - se é domingo, solenidade, festa, memória, féria, formulário (Vigília/Noite/Aurora/Dia).
4. Se o pedido for uma **semana**, resolver **os 7 dias civis** e, para cada um, **todos os
   `DiasLiturgicos`** que caem na data (principal + santos/memórias/alternativas), não só a
   féria/domingo.
5. Se a data/semana não for única (ex.: “cantos para a semana”, “Tempo Comum”), **perguntar**.
6. Rodar a auditoria da semana:
   ```bash
   docker exec liturgical-music-dev npm run liturgia:auditar-semana -- --inicio=AAAA-MM-DD
   ```
   Ela lista principal, alternativos, `categorias`/Comum, itens e lacunas de cada dia.

## Fase 1 — Auditoria da liturgia (antes dos cantos)

Para cada dia do escopo, verificar no banco o que já existe:

- `DiaConteudo` por dia: slots esperados, dimensões A/B/C e I/II, formulários, `extra_*`;
- `DiasLiturgicos.categorias` (Comuns) e os 7 Comuns sintéticos;
- se o dia é feria do TC e depende da herança do domingo;
- se há dias coexistentes (santo + domingo, santo + féria, etc.);
- `faltantes`/`divergencias` do JSON v3 e `PENDENCIAS.md`.

Comandos úteis:
```bash
docker exec liturgical-music-dev npm run liturgia:validar -- --dir=data/liturgia/conteudo
docker exec liturgical-music-dev npm run liturgia:importar -- --dir=data/liturgia/conteudo --only=<slugs>   # dry-run
docker exec liturgical-music-dev npm run test:liturgia-conteudo
```

Se faltar conteúdo:
1. procurar no JSON v3 (`docs/liturgia/curadoria-multifonte/dados`), no canônico v2 e nos
   **Comuns** (`docs/liturgia/conteudo/comuns`);
2. procurar nas **fontes locais**:
   - `docs/liturgia/curadoria-multifonte/dados/fontes/pocketterco/html/` (PT por data);
   - `.../liturgia-pt-leccionarios/bruto/` (64 PDFs; leituras/salmo/aclimação/evangelho);
   - `.../liturgia-pt-leccionarios/texto/` (3 amostras já extraídas);
   - `.../igmr-sinopse/bruto/IGMR_Sinopse.pdf` (rubricas);
3. cruzar anos/ocorrências do mesmo `slug` (A/B/C, I/II) e fontes; para **santo/memória**,
   separar **próprio** (antífonas/orações/leituras próprias) de **Comum**;
4. se a fonte local for **pt-PT** e não houver PT-BR, usar como **provisório**, marcar
   `fonte: "liturgia.pt"` + `observacao` “conferir CNBB/PT-BR” e registrar em
   `docs/liturgia/conteudo/PENDENCIAS.md`;
5. só depois buscar online uma fonte confiável; se usar, documentar em
   `docs/liturgia/curadoria-multifonte/fontes/<id>.md` e no índice de fontes;
6. completar **somente com fonte**; registrar evidência/proveniência;
7. copiar para `data/liturgia/conteudo` (ou ajustar o JSON de trabalho) e validar;
8. importar o recorte (`--only`), com `--dry` antes; conferir API/UI.
9. **Para Comuns:** manter as antífonas/orações no JSON do Comum e usar
   `DiasLiturgicos.categorias` no santo; **não copiar** o texto do Comum para o dia do santo.
   As leituras próprias (ou do Lecionário) entram no `DiaConteudo` do santo.

### Fase 1.1 — Semana completa e dias paralelos (obrigatório)

Para cada data civil da semana:

1. listar **todos** os `Calendario` (principal por `ordemDestaque` + alternativos); não
   importar só a féria/domingo;
2. para cada dia, garantir `DiaConteudo` próprio (ou Comum via `categorias`);
3. **nunca** misturar a liturgia de dois dias no mesmo `DiaConteudo`; cada `DiaConteudo` é
   vinculado ao seu `diaSlug`;
4. santo/memória: conferir **antífonas/orações** (próprias ou Comum), **leituras/salmo/
   aclamação/evangelho** (próprias ou lecionário) e `categorias`; o motor não aplica fallback
   do principal a santos/memórias;
5. validar cada dia/alternativa na API (`&dia=<slug>`) e no seletor da UI; não aceitar
   duplicação de leituras do principal;
6. exemplos nesta base: 2026-11-22 (CR + Santa Cecília), 23 (féria + Clemente/Columbano),
   24 (André), 25 (féria + Catarina), 26–28 (férias). Ver
   `docs/liturgia/curadoria-multifonte/dados/fontes/liturgia-pt-leccionarios/recortes-34-semana.md`.

**Gate:** não liberar cantos como “definitivos” se a liturgia do dia que fundamenta o vínculo
estiver faltando ou em conflito. Nesse caso, mantenha `naoListar=true` e reporte.

## Fase 2 — Extrair os cantos (se houver link)

Seguir o processo de [`docs/plans/cadastro-automatico-cantos/PROCESSO.md`](../../../docs/plans/cadastro-automatico-cantos/PROCESSO.md):

1. Extrair post (Instagram) e playlist (YouTube); guardar artefatos em
   `docs/plans/cadastro-automatico-cantos/dados/<ano>-<slug>/` (sem imagens grandes).
2. Ler as imagens por visão e transcrever `extracao.md` (texto exato).
3. `npm run cantos:preparar -- --dir=<pasta>`; revisar `matches.md`; ajustar `overrides.json`.
4. `npm run cantos:descricoes -- --dir=<pasta>` (autores/refs/links).
5. `npm run cantos:importar -- --dir=<pasta> --data=... --dia=... --semana=...` (dry-run).
6. Se faltar identificar dia/semana, **perguntar** (Fase 0).

### Fase 2.1 — Fontes complementares de cantos (consultar quando fizer sentido)

Catálogo completo em [`docs/plans/cadastro-automatico-cantos/fontes/FONTES-WEB.md`](../../../docs/plans/cadastro-automatico-cantos/fontes/FONTES-WEB.md). Resumo:

- **gradualromano.com.br**: antífonas/salmos apontados pelo PT → `npm run cantos:gradual`.
- **Hinário Católico** (`/domingos/<slug>.html`): repertório dominical + PDFs de partitura;
  usar para conferir/enriquecer os cantos do post (link de partitura/autoria).
- **Edições CNBB — Drive** (pastas por ano/mês; navegar via
  `drive.google.com/embeddedfolderview?id=<id>`): cadernos (PDF) e áudios por momento;
  anexar como `Partitura`/`Audio` aos cantos correspondentes.
- **Edições CNBB — YouTube** (`@CNBBEDICOES/playlists`): vídeos por domingo; casar por
  título/momento e anexar como `Video`.
- **Leo Filgueira** (`@leo-filgueira`), **Delphimporto**, **Antifonário CNBB**: playlists de
  apoio. Se o canto já existir, **enriquecer** (não duplicar).

## Fase 3 — Decidir os vínculos com a liturgia

Para cada canto, usar a **liturgia do dia** + o momento/seção + o texto/crédito.

### 3.1 Dia, semana, tempo, Comum, conteúdo

- **Próprio do dia** (antífona, salmo, aclamação, evangelho, orações): `CantoDia` no dia.
- **Salmo/aclamacão/Evangelho**: **apenas o dia** + `anos` (A/B/C) quando próprio do ciclo.
- **Antífona de entrada/ofertório/comunhão**:
  - `CantoDia` no dia;
  - se a **semana herda a antífona** (Tempo Comum; conferir `DiaConteudo`/resolver), adicionar
    `Canto.semanas` da semana;
  - não adivinhar em Quaresma/Advento/solenidades: conferir se a féria tem antífona própria.
- **Canto genérico do tempo** (refrão orante, hino fixo, ordinário): `genericoTempos` (um ou
  vários). Não precisa de dia/semana só para aparecer.
- **Canto de santo específico**: `CantoDia` no dia do santo.
- **Canto de Comum** (texto comum, não próprio do santo): `CantoDia` no **dia sintético do
  Comum** (`comum-pastores`, `comum-martires`, etc.); quando o santo cair no calendário, o canto
  aparece via `categorias`.
- **Canto de um item de conteúdo específico** (antífona, salmo_i, canto_i da Vigília):
  `CantoConteudo` ligando ao `DiaConteudo` correto, além do `CantoDia`.
- **Múltiplos dias na mesma data**: vincular ao dia que o post nomeia; se o dia selecionado não
  tiver leituras, o **dia principal** preenche (origem `principal`), mas isso **não** muda o
  vínculo do canto.
- **Genérico conhecido** (ex.: preces de ofertório genéricas, refrão orante, hino do tempo):
  **não** vincular ao dia/semana; usar `genericoTempos` (ex.: `tempo_comum`) e **listar**.
  Se o canto já tinha vínculo de dia vindo de uma sugestão, **remover**.
- **Incerto** (não sabe se é genérico ou específico): **não vincular** a dia/semana/tempo;
  manter `naoListar=true`, `rascunho=true`, `sugestao=true`, explicar em `nota` o que
  verificar e listar no relatório. Não “chutar” vínculo.
- **Dúvida de dia/semana/Comum específico:** mesma regra — sem vínculo, `naoListar=true`,
  detalhes na `nota`.

### 3.2 Sinais para decidir

- `DiaConteudo` (slot, tipo, referência, texto, título) e `DiaConteudo` dos Comuns.
- `DiasLiturgicos.categorias` + hierarquia de Comuns.
- Semana (`semanaSlug`) e tempo.
- Título/seção do post e da playlist; créditos/autores.
- Descrição do vídeo (letra/cifra/refs/links) — interpretar, não copiar cegamente.
- `CantoDia.anos`/`paridades` quando o conteúdo varia por ciclo/paridade.

### 3.3 Genérico × específico — regra prática

- **Antífona/salmo/aclamacão/evangelho do dia** → específico; `CantoDia`; conteúdo; listar.
- **Antífona repetida na semana (TC)** → específico; dia + semana; conteúdo; listar.
- **Preces de ofertório e hinos gerais** (ex.: “Bendito sejas…”, “Bendito seja Deus Pai”,
  “Que poderei retribuir”, “Ide pelo mundo”, refrão orante) → **genérico do tempo**; sem
  dia/semana; `genericoTempos`; listar.
- **Hinos próprios da celebração** (ex.: Cordeiro imolado e “O Senhor em seu trono” em Cristo
  Rei; “Viva Cristo Rei”; “Hino a Cristo Rei”) → específico; dia; listar.
- **Não decidiu?** Incerto → sem vínculo; `naoListar=true`; `nota`.

### 3.3.1 Antífonas do Tempo Comum e ano litúrgico

- **Antífonas de entrada/ofertório/comunhão do TC**, por **semana/domingo**, são em regra
  **estáveis nos ciclos A/B/C**; o que muda são **leituras, salmo, aclamação e evangelho**.
- Antes de **remover** um vínculo de semana ou de limitar a um ano, comparar o mesmo
  domingo/semana em **outros ciclos/anos** e no Pocket Terço. Não presumir variação da
  antífona por ciclo.
- Exemplo: `#318` “O Senhor vai falar-nos de paz” é antífona do 34º Domingo/semana, vale
  **A/B/C**; deve ficar em `Canto.semanas=["tempo-comum-34"]` (+ `CantoDia` no domingo), sem
  restrição de ano.

### 3.3.2 Antífonas do Advento (domingo × férias)

- **Antífonas do Missal das férias do Advento são próprias por dia** (entrada/comunhão
  diferentes em cada feria) → vincular o canto **apenas ao respectivo dia**
  (`adv-s1-seg`, `adv-s1-ter`, …), **não** à semana.
- **Antífonas do Gradual repetem a do domingo** nas férias (extensão) → vincular ao
  **domingo** + `Canto.semanas=[semanaSlug]` (ex.: `advento-1`), **sem** vincular cada feria.
- **Antífonas do domingo são estáveis A/B/C**; leituras/salmo/evangelho variam por ciclo →
  usar `CantoDia.anos` só quando o texto do canto for próprio daquele ciclo.
- Conferir sempre no `DiaConteudo` (API/auditoria) antes de decidir. Regra detalhada em
  `docs/plans/cadastro-automatico-cantos/PROCESSO.md` §9.7.

### 3.4 Letra/cifra da descrição do vídeo

- **Na revisão de um lote, verificar a descrição de todos os cantos com vídeo** — não só
  quando o dono pedir. Se a descrição tiver a **letra/cifra completa e inequívoca do canto**,
  preencher `Canto.cifra` (limpando título/créditos/links ao redor) e registrar em
  `nota` (“extraída da descrição do vídeo; conferir formatação/tonalidade”).
- Antes de preencher, confira se **título/créditos da descrição batem com o canto** (evita
  pegar letra de versão/vídeo errado em matches de baixa confiança).
- Se for **trecho, crédito, letra de outro canto ou ambíguo**, **não** preencher: deixar
  pendente/observação.
- Exemplos validados: “Salmo 127 — Felizes os que temem o Senhor” (Reginaldo Veloso, `#227`)
  e “Ó Senhor nosso Deus — Salmo 8” (Maria de Fátima/Pe. José Weber, `#360`) — letra/cifra
  extraída da descrição do vídeo; `#227` vinculado ao salmo do 33º (Ano A).
- Ferramenta: `yt-dlp --skip-download --dump-single-json --no-warnings <url>`; descrição em
  `.description`. Remova cabeçalhos/rodapés promocionais (inscrição, redes, site).
- Ao revisar cantos já cadastrados, reconsiderar a descrição local e **ajustar `nota`**
  se a informação antiga estiver incompleta/incorreta.

### 3.5 Deduplicação

- VideoId já vinculado → mesmo canto.
- Título + crédito/autor → mesmo canto; versões com crédito/ref diferente → cantos distintos.
- Mesmo canto em posts diferentes → **enriquecer** (novos dias/semanas/tempos/links), nunca
  duplicar.
- `npm run cantos:auditar -- --only-new=<id>` após o lote.

### 3.6 Etapas obrigatórias de decisão e verificação (todas as fontes)

> Executar **sempre** (Instagram, gradualromano, PT ou outra fonte). A decisão é da IA.

1. **YouTube sempre:** se o canto tem vídeo, ler a **descrição** e extrair título,
   autores/créditos, referência bíblica, **letra/cifra** e links (partitura/cifra/áudio).
2. **Nome × referência × dia:** `nome` = título do canto; papel litúrgico (“Antífona de
   Comunhão”, “Salmo”…) na `referencia`; o dia é o **vínculo** (`CantoDia`/`CantoConteudo`),
   não o nome.
3. **Multi-dia:** se o título/descrição citam outro dia (ex.: “Ascensão do Senhor”, “São
   José”), **verifique a liturgia desse dia**; importe/confirme-a (A/B/C) se faltar; confira
   se a antífona/leitura é daquele dia e **de qual ciclo**; vincule ao dia citado com
   `anos` só quando for próprio do ciclo; anote em `nota` se em dúvida.
4. **Letra/cifra:** se a descrição tiver a **letra** (mesmo sem acordes), grave em `cifra`;
   registre em `nota` “extraída da descrição; conferir formatação/tonalidade”. **Delimite**
   os textos: não copie a seção seguinte (salmo, aclamação, próxima leitura); confira
   primeiro/último trecho (`docs/liturgia/conteudo/INSTRUCOES.md` §7.1).
5. **Nada se perde:** em `artistas`, quando a fonte explicita o papel (ex.: “Tradução: Lucas
   Cardoso”, “Música: Marcela Buback”), gravar o papel; quando não, só o nome. Referências em
   `fonteBiblica`; créditos/fontes/técnica em `nota`; informação auxiliar em `observacoes`.
6. **Dúvida:** `naoListar=true` + `nota` com o que confirmar. Nunca “chutar”.

## Fase 4 — Cadastro, flags e revisão

1. `cantos:importar` em **dry-run**; revisar relatório/decisão.
2. `--apply` com backup; `cantos:limpar-links`; auditar similares.
3. **Novos cantos**: `rascunho=true`, `sugestao=true`, `naoListar=true` inicialmente.
4. **Marcação final**:
   - **próprio** ou **genérico conhecido** → `naoListar=false`; `rascunho=false` e
     `sugestao=false` (exceto sem vídeo/verificação pendente, que pode manter
     `rascunho/sugestao=true`);
   - **incerto** → `naoListar=true`, `rascunho=true`, `sugestao=true`, com detalhes na
     `nota`. É a lista que o dono filtra no admin.
   - Só desmarcar `naoListar` quando o dia/semana/tempo/Comum estiver decidido e a liturgia
     que fundamenta o vínculo estiver importada/conferida.
5. `rascunho`/`sugestao` são marcadores de revisão; não ocultam. Use-os para o dono filtrar.
6. Registrar no relatório:
   - criados/enriquecidos/ignorados;
   - vínculos feitos (dia/semana/tempo/Comum/conteúdo);
   - **lista de incertezas** (canto, motivo, o que confirmar);
   - links/mídia pendentes e sem vídeo.
7. Se a importação revelar um ajuste de processo, atualize
   `docs/plans/cadastro-automatico-cantos/PROCESSO.md` e/ou
   `docs/plans/liturgia-comuns-e-vinculos.md`.

## Fase 5 — Validação final

- `npm run liturgia:validar` (se houve conteúdo).
- `npm run liturgia:auditar-semana -- --inicio=AAAA-MM-DD` (todos os dias/alternativos).
- `npm run test:liturgia-conteudo`.
- `npm run test:liturgical` e `npm run test:regras-cantos`.
- `npm run build` (e limpar `.nuxt/.output`/reiniciar dev se alternar build/desenvolvimento).
- Conferir `GET /api/dia/conteudo?data=...` (dias, dimensões, latim, Comuns, principal).
- Conferir `GET /api/dia/cantos?data=...` (dia/Comum/semana/tempo/conteúdo, sem duplicar).
- Conferir `/dia/<data>` (HTTP 200) e os seletores/alternador de latim.
- Conferir os dias da **semana** e as datas com mais de um dia litúrgico; abrir o seletor e
  validar cada alternativa (santo/féria/Comum), sem leituras duplicadas do principal.

## Saída esperada

- Liturgia do(s) dia(s) importada/validada (ou pendências explícitas).
- Cantos extraídos/casados/cadastrados com vínculos e flags.
- Relatório em `docs/plans/cadastro-automatico-cantos/dados/<ano>-<slug>/relatorio*.md`.
- Lista de dúvidas para o dono (não esconder).
- Nada commitado sem pedido.

## Não fazer

- Inventar/parafrasear texto litúrgico.
- Copiar letra/cifra/partitura de terceiros para o git.
- Duplicar cantos por título igual sem comparar crédito/vídeo.
- Desmarcar `naoListar` por “parecer certo” sem a liturgia/conteúdo de apoio.
- Misturar a liturgia de dias paralelos (santo × féria × CR) no mesmo `DiaConteudo`.
- Usar a pasta externa `../curadoria-multifonte-...` em vez das fontes locais do projeto.
- Rodar import destrutivo sem backup/`--dry`.
- Commitar/push sem confirmação.
