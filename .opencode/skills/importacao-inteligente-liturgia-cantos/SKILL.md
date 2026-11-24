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
3. **Vínculo só com certeza.** Na dúvida: `naoListar=true` + observação + relatório.
4. **Nunca duplicar canto.** Enriquecer; versões só quando crédito/refrão/vídeo distingue.
5. **Conteúdo textual, mídia e cantos são separados:** textos vão para `DiaConteudo`; mídia
   (`video`/`melodia`/`partitura`) para `data/liturgia/midia`; canto para `Canto`/`Link`.
6. **Nada de commit/push** sem pedido explícito do dono.
7. **Backup do banco** antes de migrations/imports com `--apply`.
8. **Conteúdo em arquivo não sobe no git** (`data/` é gitignored); mantenha o inventário em
   `docs/plans/liturgia-conteudo-local.md`.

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
4. Se o pedido for uma **semana**, resolver os 7 dias (`tc-sNN-*`) e os dias/santos que caem em
   cada data civil.
5. Se a data/semana não for única (ex.: “cantos para a semana”, “Tempo Comum”), **perguntar**.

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
1. procurar no JSON v3 (`docs/liturgia/curadoria-multifonte/dados`) e no canônico v2;
2. cruzar anos/ocorrências do mesmo `slug` (A/B/C, I/II) e fontes (Pocket Terço, etc.);
3. completar **somente com fonte**; registrar evidência/proveniência;
4. copiar para `data/liturgia/conteudo` (ou ajustar o JSON de trabalho) e validar;
5. importar o recorte (`--only`), com `--dry` antes; conferir API/UI.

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
  manter `naoListar=true`, `rascunho=true`, `sugestao=true`, explicar em `observacoes` o que
  verificar e listar no relatório. Não “chutar” vínculo.
- **Dúvida de dia/semana/Comum específico:** mesma regra — sem vínculo, `naoListar=true`,
  detalhes na observação.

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
- **Não decidiu?** Incerto → sem vínculo; `naoListar=true`; observação.

### 3.4 Letra/cifra da descrição do vídeo

- **Na revisão de um lote, verificar a descrição de todos os cantos com vídeo** — não só
  quando o dono pedir. Se a descrição tiver a **letra/cifra completa e inequívoca do canto**,
  preencher `Canto.cifra` (limpando título/créditos/links ao redor) e registrar em
  `observacoes` (“extraída da descrição do vídeo; conferir formatação/tonalidade”).
- Antes de preencher, confira se **título/créditos da descrição batem com o canto** (evita
  pegar letra de versão/vídeo errado em matches de baixa confiança).
- Se for **trecho, crédito, letra de outro canto ou ambíguo**, **não** preencher: deixar
  pendente/observação.
- Exemplos validados: “Salmo 127 — Felizes os que temem o Senhor” (Reginaldo Veloso, `#227`)
  e “Ó Senhor nosso Deus — Salmo 8” (Maria de Fátima/Pe. José Weber, `#360`) — letra/cifra
  extraída da descrição do vídeo; `#227` vinculado ao salmo do 33º (Ano A).
- Ferramenta: `yt-dlp --skip-download --dump-single-json --no-warnings <url>`; descrição em
  `.description`. Remova cabeçalhos/rodapés promocionais (inscrição, redes, site).
- Ao revisar cantos já cadastrados, reconsiderar a descrição local e **ajustar observação**
  se a informação antiga estiver incompleta/incorreta.

### 3.5 Deduplicação

- VideoId já vinculado → mesmo canto.
- Título + crédito/autor → mesmo canto; versões com crédito/ref diferente → cantos distintos.
- Mesmo canto em posts diferentes → **enriquecer** (novos dias/semanas/tempos/links), nunca
  duplicar.
- `npm run cantos:auditar -- --only-new=<id>` após o lote.

## Fase 4 — Cadastro, flags e revisão

1. `cantos:importar` em **dry-run**; revisar relatório/decisão.
2. `--apply` com backup; `cantos:limpar-links`; auditar similares.
3. **Novos cantos**: `rascunho=true`, `sugestao=true`, `naoListar=true` inicialmente.
4. **Marcação final**:
   - **próprio** ou **genérico conhecido** → `naoListar=false`; `rascunho=false` e
     `sugestao=false` (exceto sem vídeo/verificação pendente, que pode manter
     `rascunho/sugestao=true`);
   - **incerto** → `naoListar=true`, `rascunho=true`, `sugestao=true`, com detalhes na
     observação. É a lista que o dono filtra no admin.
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
- `npm run test:liturgia-conteudo`.
- `npm run test:liturgical` e `npm run test:regras-cantos`.
- `npm run build` (e limpar `.nuxt/.output`/reiniciar dev se alternar build/desenvolvimento).
- Conferir `GET /api/dia/conteudo?data=...` (dias, dimensões, latim, Comuns, principal).
- Conferir `GET /api/dia/cantos?data=...` (dia/Comum/semana/tempo/conteúdo, sem duplicar).
- Conferir `/dia/<data>` (HTTP 200) e os seletores/alternador de latim.
- Conferir os dias da **semana** e as datas com mais de um dia litúrgico.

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
- Rodar import destrutivo sem backup/`--dry`.
- Commitar/push sem confirmação.
