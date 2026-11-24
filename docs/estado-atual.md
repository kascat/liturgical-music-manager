# Estado atual e histórico recente

Registro **mutável** do que foi entregue recentemente e do que está em andamento. Atualize
ao finalizar tarefas relevantes. Para o funcionamento em si, ver `docs/frontend.md`,
`docs/arquitetura.md`, `docs/api/` e `docs/plans/`.

## Entregue recentemente

- **Cadastro automatizado de cantos — 2ª importação (Cristo Rei, 2026-11-22)**:
  - **118 itens**: **107 criados** (`rascunho`+`sugestao`+`naoListar`) e **11 enriquecidos**
    (inclusive cantos do post anterior, como “Bendito sejas, Senhor Deus!”).
  - **1 canto da 34ª semana** (“O Senhor vai falar-nos de paz”) vinculado a
    `tc-s34-dom` + `tempo-comum-34`, **não** a `cristo-rei`, via `vinculos.json` (mecanismo
    interino até a liturgia/antífonas existirem).
  - **1 mesclagem**: “Jesus Cristo ontem, hoje e sempre” (Abertura/Final) unificado em um
    canto com dois vídeos/momentos.
  - QA: **0 duplicatas** no lote; 1 par de versões intencionais (Sl 28 × Sl 71).
  - Docs: `docs/plans/cadastro-automatico-cantos/dados/2026-cristo-rei/` e
    [`dados/INDICE.md`](plans/cadastro-automatico-cantos/dados/INDICE.md).

- **Cadastro automatizado de cantos — primeira importação (33º Domingo do TC, 2026-11-15)**:
  - Fluxo em `docs/plans/cadastro-automatico-cantos/`: extração do post do Instagram,
    playlist do YouTube, casamento post ↔ vídeo, enriquecimento por descrições e cadastro.
  - Scripts: `scripts/preparar-cantos-instagram.ts` (parser/casamento),
    `scripts/extrair-descricoes-youtube.ts` (autores/refs/links das descrições),
    `scripts/importar-cantos-instagram.ts` (dry-run/`--apply`, Prisma),
    `scripts/limpar-links-duplicados.ts` (normalização YouTube/Drive) e
    `scripts/auditar-cantos-similares.ts` (QA de deduplicação).
  - Resultado: **95 cantos criados** (todos `rascunho`+`sugestao`+`naoListar`) e
    **4 enriquecidos** (flags preservadas); **6 sem vídeo** com observação.
  - Ajuste manual: “Anunciaremos teu Reino, Senhor!” complementado com **Pe. José Weber**
    (letra, conforme título do vídeo) e anotado na observação.
  - QA de similares: **0 duplicatas novas** (as 218 ocorrências de mesmo título são versões
    intencionais); no BD antigo há 1 duplicata (#33/#34) e vídeos genéricos compartilhados.
  - Runbook e análise: `docs/plans/cadastro-automatico-cantos/PROCESSO.md` e
    `ANALISE-PRE-CADASTRO.md`.

- **Home: acesso rápido aos dias próximos**:
  - Novo card **Acesso rápido** abaixo do hero, com carrossel horizontal mostrando **duas
    semanas**: do **domingo da semana atual** até o sábado da semana seguinte (14 dias,
    `GET /api/calendario/proximos?inicio=&fim=`).
  - Cada item (menor, ~64px) exibe `QUA` / `18/NOV`, usa a cor efetiva do dia principal
    (fallback para a cor do tempo) e navega para `/dia/<data>`. O trilho abre no domingo.
  - O botão **Liturgia e cantos de hoje** passou a mostrar a data curta e veio antes de
    **Ver calendário litúrgico**.
  - Componente: `components/AcessoRapidoDias.vue`.

- **Cantos: filtro por paridade do ano, "Não listar", clonagem e ajustes de UX**:
  - `CantoDia.paridades` (JSON `Par`/`Ímpar`) ao lado de `CantoDia.anos` (A/B/C). A tela
    do dia e a listagem por dia filtram as duas dimensões em **AND**; vazio ou todos os
    valores = todos. Migration `20261120000702_canto_nao_listar_e_paridades`.
  - `Canto.naoListar`: oculta o canto de **todas as listagens públicas** (busca geral e tela
    do dia), mantendo o acesso direto `/canto/:id`. `Canto.rascunho` (Pendente) virou apenas
    marcador interno e **não oculta mais** cantos.
  - Tags do dia mostram a restrição (`" - Ano: Par"`, `" - Ano: A, C"`).
  - `Sugestão` não esconde mais a cifra; `Canto.tempos` está **deprecado** (usar
    `genericoTempos`) e a seção "Tags informativas" foi removida; "Momentos da missa" foi
    para o card "Uso litúrgico".
  - Links agora podem ser **editados** (mesmo formulário de adicionar). Artistas usam
    autocomplete com busca no backend (debounce e sem acentos). Botão **Clonar** cria uma
    cópia com sufixo `" (Cópia)"` e todos os vínculos.
  - Tela do dia: checkbox à direita e botão **Ouvir** (só com áudio/vídeo) reutilizando
    `CantoMidiaModal`; a `/lista` também usa o rótulo **Ouvir**.
  - Documentação: `docs/plans/concluidos/cantos-filtros-ano-paridade-e-nao-listar.md`.

- **Calendário: visual por cor do tempo/prioridade + lista lateral + form de dias completo**:
  - `GET /api/calendario/mes` devolve **a lista de dias** de cada data
    (`dias: [{ nome, cor, grau, ordemDestaque }]`, ordenada por prioridade) + `tempo`/
    `isDomingo`.
  - `CalendarioMensal`: **fundo = cor do tempo**; **número = cor do dia** (sem cor própria:
    **dourado** aos domingos, senão a **cor do tempo**); **sublinhado** em Festa/Solenidade
    (`ordemDestaque >= 45`); tooltip lista os nomes da data.
  - `/calendario`: lista lateral com **bolinha de cor** (`classeCorDia` + `.ponto-dia`) e
    todos os dias da data (sem limite).
  - `/dia/[data]`: bolinha de cor antes dos nomes dos demais dias.
  - Nomes da lista lateral e dos subtítulos do dia mostram o **grau** ao lado (`— Grau`).
  - A cor `branco` usa **branco de exibição com borda** na bolinha (e sombra no número do
    calendário) — `--cor-branco-ponto`/`--cor-branco-borda`; `--cor-branco` (dourado escuro)
    segue para badges/textos.
  - **Memória facultativa = `ordemDestaque` 8** (abaixo da féria, 10): numa féria com
    memória facultativa, a féria é o título e o 1º item da lista. Tabela oficial × sistema
    documentada em `docs/calendario-liturgico-brasil.md` §6.
  - **Festas do Senhor = `ordemDestaque` 65** (n.5), acima dos Domingos do Tempo Comum/
    Natal (60): Apresentação, Transfiguração, Santa Cruz, Dedicação de Latrão, Sagrada
    Família e Batismo do Senhor. As demais Festas seguem em 45.
  - Lista do mês: nomes **copiáveis** (link, não botão), **negrito só em `ordemDestaque
    >= 45`**, **data em negrito aos domingos** e **divisor sutil** entre as datas.
  - `/calendario`: calendário **menor** e **sticky** (fixa no topo ao rolar); lista
    **mais larga**, rolando com a página.
  - `/admin/dias`: form/listagem expõem **`slug`/`tipo`/`regra`** (slug gerado do nome,
    editável; `TIPOS_DIA` em `constants/liturgia.ts`); APIs `admin/dias` geram/validam o
    slug e devolvem erro amigável (409) em slug duplicado.
  - Planos concluídos: `docs/plans/concluidos/calendario-visual-e-form-dias.md` e
    `docs/plans/concluidos/calendario-cores-e-performance.md`.

- **Semanas litúrgicas como constantes (slug); vínculo do canto em coluna JSON**:
  - As semanas deixaram de ser tabela (`SemanasLiturgicas`/`CantoSemana` removidas) e agora
    são constantes em `constants/liturgia.ts` (`SEMANAS`, `semanaSlug`, `semanaLabel`,
    `semanaTempo`). Vínculos: `DiasLiturgicos.semanaSlug` (string) e `Canto.semanas`
    (JSON-string de slugs, no padrão de `genericoTempos`).
  - Migration `semanas_slug_e_canto_semanas` faz o **backfill** dos dados legados (dias e
    cantos) antes de remover as tabelas antigas — roda sozinha no `migrate deploy` (dev e
    prod). Novo script idempotente **`npm run db:normalizar-semanas`** roda no entrypoint do
    container após o migrate.
  - Rotas ajustadas (`admin/dias`, `admin/cantos`, `cantos/[id]`, `dia/cantos`); rota
    `admin/semanas` removida; UI admin (`dias`/`cantos`) usa as constantes. Seed/upsert e
    motor (`liturgical-calendar`) usam `semanaSlug`. Plano em
    `docs/plans/concluidos/semanas-constantes.md`.

- **Dias litúrgicos normalizados (slug/cores/tempos) + regras móveis corrigidas**:
  - **Dataset canônico** `docs/liturgia/dias-liturgicos.csv` (**629** dias = 233 fixos +
    15 móveis + 381 estruturais), com `slug`/`tipo`/`grau`/`cor`/`tempo`/`regra`.
    Gerado por `scripts/gerar-dados-dias-liturgicos.ts`, que também produz
    `prisma/referencia-dias-liturgicos.ts` (fonte do seed/`db:sync`).
  - `DiasLiturgicos` ganhou **`slug` único e estável** (+ `tipo`, `regra`) e **perdeu
    `identificador`** (migrations `dias_slug_tipo_regra` e
    `dias_slug_unico_remove_identificador`). O motor resolve datas móveis por **slug**
    (`pascoa`, `domingo-de-ramos`, ...): `mapSlugsPorData` + `constants.liturgia.SLUGS_MOVEIS`.
  - **Regra de transferência** corrigida para **domingo seguinte** (São Pedro e Paulo em
    2ª-feira → domingo anterior; Todos os Santos em sábado → permanece 01/11). Removidos
    `JESUS_SUMO_SACERDOTE` e `DOMINGO_PALAVRA_DE_DEUS` (não estão no dataset).
  - `seed`/`db:sync` reescritos para **upsert por slug** (não-destrutivo, cria semanas e
    dias faltantes). **Reconciliação** do banco legado (`scripts/normalizar-dias-liturgicos.ts`):
    585 dias casados, 44 criados, 11 legados removidos, **136 `CantoDia` preservados** —
    relatório em `docs/liturgia/reconciliacao-cantos.md`.
  - **Cores**: cor própria preenchida; override de estação (`corEfetiva`) aplica violeta a
    memórias em Advento/Quaresma; domingos estruturais têm prioridade 60/85 (a memória no
    domingo é exibida, mas o domingo continua principal).
  - Validação: `scripts/validar-calendario.ts` regenera 2024–2030 e confere cada dia
    canônico (0 divergências); `test:liturgical` (218 verificações) e `test:regras-cantos`
    passam; `npm run build` OK.
  - **Banco de produção normalizado**: a cópia do `.db` de prod foi reconciliada
    (`db:normalizar`), preservando **137 `CantoDia`**, e o arquivo final (schema +
    migrations registradas) foi deixado como `data/liturgy.db` para subir ao servidor.
    O `migrate deploy` no deploy não terá pendentes e o seed é pulado.
  - Plano em `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`.

- **Calendário litúrgico consolidado e validado** em `docs/liturgia/`:
  - **234 datas fixas** (`dias-fixos.csv`), **21 móveis** (`dias-moveis.csv`) e a estrutura
    de tempos/férias descrita em `calendario-liturgico-geral.md`.
  - Fontes: `.ics` GCatholic 2025–2027 + páginas HTML 2028–2029 (cores extraídas das classes
    CSS) + conferência no site CNBB `pocketterco.com.br`
    (`docs/liturgia/verificacao-cnbb-pocketterco.md`).
  - Regra de transferência corrigida para **"domingo seguinte"** (com exceções); Finados =
    **Solenidade**; memórias **exibidas** mesmo no domingo (decisão do site CNBB).
  - Plano de aplicação no sistema em
    `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md`.

- **Regra automática de Glória/Creio na lista do dia** (`server/utils/regras-cantos-dia.ts`):
  para cantos de semana e genéricos, o **Glória** só entra em domingos fora do
  Advento/Quaresma, festas e solenidades; o **Creio** só em domingos e solenidades
  (exceções: Oitava da Páscoa, Quinta-feira Santa, Sábado Santo/Vigília, Oitava do Natal).
  Cantos vinculados ao dia (`CantoDia`) sempre entram. Novo campo **`DiasLiturgicos.grau`**
  (migration `add_grau_cor_dias`), persistido pelo `db:sync` e inferido pelo novo script
  **`npm run db:inferir-grau`** (sufixo do nome; o restante é editado no admin). Novo
  **`npm run db:generico-gloria-creio`** marca Glória/Creio como genéricos em todos os
  tempos (para serem candidatos e a regra filtrar). Teste leve:
  `npm run test:regras-cantos`. Plano em
  `docs/plans/concluidos/regra-gloria-creio-na-lista-do-dia.md`.
- **Cor litúrgica no cadastro do dia** (`DiasLiturgicos.cor`, migration `add_grau_cor_dias`):
  select no `/admin/dias` e fallback para a cor do tempo no calendário (`CalendarioMensal`) e
  na tela do dia; `GET /api/calendario/mes` retorna `cor`. Admin de dias ganhou ícones de
  ajuda explicando **prioridade litúrgica** e **identificador (datas móveis)**.
- **Negrito na cifra (HTML mínimo)**: o cadastro do canto (`/admin/cantos/[id]`) agora tem
  editor de cifra com botão **N** e **Ctrl+B**; salva `Canto.cifra` no formato canônico
  **"texto puro + `<strong>`"**. Novo `utils/cifra-html.ts` (`normalizarCifraHtml`,
  `extrairCanonicoDoEditor`) e `server/utils/cifra-html.ts` (`sanitizarCifra` aplicado em
  POST/PUT admin). `useCifra` preserva negrito em `renderCifra`/`renderLetra`/
  `renderCifraTransposta` e detecta acordes ignorando as tags; `/lista` transpõe preservando
  negrito; `.docx` (fallback) lê HTML. **Cantos legados (texto puro) permanecem idênticos**
  (fast-path, sem migração). Plano em `docs/plans/concluidos/cifra-negrito-html.md`.
- **Ano litúrgico por dia** (`CantoDia.anos`): no cadastro do canto, cada dia selecionado
  tem checkboxes **A/B/C** (vazio = todos os anos); a tela do dia filtra pelo ano da data
  (`anoLiturgico`). Migration `anos_por_dia_remove_canto_anos`. O campo `Canto.anos` (não
  usado) foi **removido**; vínculos existentes ficam `"[]"` (todos). Semanas seguem como
  estão. A associação de **momento por ano** foi **descartada** — o ano é por dia e o
  momento continua por canto (`Canto.momentos`).
- **Ajustes de UX recentes**: ordem dos blocos no **mobile** em `/canto/[id]` (letra/cifra →
  vídeo → links → outras informações); novos links de **Partitura** já entram com **"Exibir"
  marcado** (`LinksInput`); botão **"Ouvir"** (antes "Áudios e vídeos") da `/lista` não
  quebra linha com título grande.
- **Modo Partitura + mídia embutida** (plano `docs/plans/concluidos/modo-partitura-e-midia.md`):
  - `utils/media.ts` normaliza URLs para embed (Drive `/view`/`/edit`/`open?id=` →
    `/preview`; PDFs diretos; Google Docs) — `MediaEmbed` e `PartituraEmbed` usam.
  - Novo campo `Link.exibirPartitura` (vários por canto; Video/Audio segue máx. 1
    `exibirVisualizacao`) + migration `add_exibir_partitura`.
  - `/canto/[id]`: aba **Partitura** (`PartituraEmbed`, troca entre marcadas, `?partitura=<linkId>`).
  - `/lista`: abas **Letra/Cifra/Partitura** (`?modo=`), painel "Exibir" em todos os modos,
    modo Partitura com fallback para **cifra** e **impressão apenas dos cantos sem partitura**
    (embeds ocultos), PDFs impressos individualmente (Imprimir/Abrir); seleção por canto em
    `?partituras=cantoId:linkId`.
  - Botão **Áudios e vídeos** por canto (`CantoMidiaModal`, modal maior e com fechar) com player embutido.
  - Opção **Links** removida da exibição/impressão/`.docx`; metadados aparecem também
    acima dos embeds; busca de cantos não corta mais os últimos itens.
  - `LinksInput` agrupado por tipo; `db:marcar-partituras` marca em massa partituras do
    Drive (idempotente; 106 marcadas no acervo atual).
- **Home**: bloco de **Contribuição + Direitos autorais** (envio de partitura/cifra para
  `canticodezacarias@gmail.com` e política de remoção por direitos autorais); texto do hero
  justificado; botões do hero **full width no mobile**.
- **Menu público (mobile)**: itens alinhados à esquerda, submenu com largura total e
  "Entrar" alinhado à esquerda (antes centralizado).
- **`/canto/[id]` (mobile)**: corrigido **scroll horizontal** — causa era o `align-items: start`
  herdado no `flex-direction: column`; a cifra agora cabe na largura e rola internamente.
  Embeds de Instagram/Facebook limitados a `max-width: 100%` (`MediaEmbed`).
- **Frontend visual/estrutural (Fases 0–7)**: cabeçalhos com botões ghost + tooltip;
  `/lista` com header full width e menu de edição à direita; `/canto/[id]` em 2 colunas
  (`CantoLinks` slim agrupado por tipo); calendário extraído em `CalendarioMensal`
  (`size`/`dataInicial`); nova tela `/calendario` com lista de dias; `/dia/[data]` com coluna
  lateral (Cantos selecionados + calendário compacto + "Liturgia do dia"); nova home
  (hero + "Próximos dias" em colunas + coluna lateral); menu público com itens expansivos e
  "Entrar"; nova busca pública `/cantos`.
  Ver `docs/plans/concluidos/implementacao-frontend-visual.md`.
- **Calendário**: `GET /api/calendario/mes` retorna `{ tempo, isDomingo, dias: [...] }`
  em **consulta única** (sem N+1); tooltip com os nomes dos dias no `CalendarioMensal`.
  (Payload atualizado na entrega de calendário/visual — ver o topo deste arquivo.)
- **Tela do dia**: badges de **Ano A/B/C** e **Par/Ímpar** (`utils/liturgia.ts`) e **cruz
  padrão** (`ImagemCruz`) quando não há imagem; seleção de cantos persistida em
  `localStorage` (`canto-sacro:cantos-selecionados`), com **Limpar lista** e limpeza ao
  clicar em "Gerar lista".
- **Mídia**: `MediaEmbed` de Instagram/Facebook usa os **embeds oficiais** (não corta mais
  vídeos verticais).
- **Docker**: healthcheck do `docker-compose.yml` com `curl`; `docker-compose.dev.yml` usa
  `apt` (imagem Debian).
- **APIs**: payloads de `/api/dia/cantos` e `/api/destaques/proximos` enxugados.
- **Busca de cantos** (`GET /api/cantos`) acento-insensível (`server/utils/text.ts`).

## Motor litúrgico

- Consolidado em `server/utils/liturgical-calendar.ts` (a v2 foi absorvida e removida). O
  seed (`prisma/seed.ts`) é idempotente e **atualiza identificadores** em bancos existentes.
  Ver `docs/calendario-liturgico.md` e `docs/plans/concluidos/calendario-v2.md`.
- Para aplicar em banco existente: `prisma migrate deploy` → `npm run db:seed` → reset dos
  anos em `/admin/calendario`.

## Pendências próximas

Ver `docs/plans/roadmap.md` e os planos ativos em `docs/plans/`. Destaques:

- Conteúdo litúrgico por dia (leituras **A/B/C** e ferial **par/ímpar**, salmos,
  antífonas, orações) — tabela aditiva `DiaConteudo`. Inclui **Comum dos santos**
  (Mártires/Pastores/Virgens — `Comum`/`DiaComum`), **vínculo do canto ao Comum**
  (`CantoComum`), **vínculo por ano par/ímpar** (`CantoDia.paridade`) e novo momento
  **`Preces`/`Resposta das preces`**. **Próxima etapa**: ver
  `docs/plans/conteudo-liturgico-por-dia.md` (design na §15 do plano de normalização).
- **Antífonas (entrada/comunhão) — regras de variação** em
  `docs/calendario-liturgico-brasil.md` §8 (A/B/C só em domingos/solenidades; férias
  estáticas; Advento em duas partes). Implementados os **dias fixos do Advento
  `adv-d17..adv-d24`** (`dataFixa`), que permitem vincular antífonas/cantos por dia do
  mês — `docs/plans/conteudo-liturgico-por-dia.md` §10.
- **Formulários de Missa (Vigília/Noite/Dia)** separados em `DiasLiturgicos` próprios.
  Só Vigília/Noite têm sufixo no nome (ex.: `natal-noite`, `pentecostes-vigilia`,
  `...-vigilia`); a **Missa do Dia mantém o nome original**. Vigílias **fixas** ficam no
  **mesmo dia** da celebração e transferem juntas (convenção de slug `-vigilia`); vigílias
  **móveis** ficam na véspera com prioridade 5 (não viram título). A **Páscoa não é
  duplicada** (Sábado Santo = `quar-s6-sab`). **Natal completo** (4 formulários):
  `natal-noite` (60, título de 24/12) + `adv-d24` (féria, 20) + `natal-vigilia` (5,
  secundária) em 24/12; `natal-do-senhor` (70, título) + `natal-aurora` (60) em 25/12.
  Regra em `docs/calendario-liturgico-brasil.md` §9; implementação em
  `docs/plans/conteudo-liturgico-por-dia.md` §11. Falta o **seletor** de celebração no dia.
- **Advento 17–24/12**: o sistema **não gera** mais a féria semanal ("X-feira da Nª Semana")
  nesse trecho (exceto o **4º Domingo**, que é mantido). O dia passa a ser só o registro
  fixo `adv-d17..d24` ("Féria do Advento (N de dezembro)"). Ver
  `docs/calendario-liturgico-brasil.md` §8.3.
- **Coleta de conteúdo litúrgico (Pocket Terço)**: cuidados anotados em
  `docs/liturgia/verificacao-cnbb-pocketterco.md` e no plano
  `docs/plans/conteudo-liturgico-por-dia.md` §§12–13 (a fonte **não** traz todos os
  formulários — ex.: Vigília/Aurora do Natal — e a associação ao dia do BD exige
  verificação cruzada; processo assistido, não automático). Modelo de conteúdo por dia
  (`DiaConteudo`, com `ciclo` A/B/C e `ferial` I/II) preparado no §3.
- Transpose por canto na URL; tamanho da fonte.
- **Carregar mais cantos por momento** na tela do dia (~5 + "Carregar mais" via backend,
  scroll por momento ou sanfoninha) — plano em `docs/plans/dia-carregar-mais-cantos.md`.
- `/canto/[id]`: **fonte proporcional da cifra no desktop** (item 6 de
  `canto-visualizacao-layout-e-links.md`). (Ordem dos blocos no mobile ✅ feita.)
- **Encurtador de links das listas** (`docs/plans/encurtador-links-listas.md`).
- Acervo de partituras (Google Drive); página Contato/Sobre + `SiteInfo`.

> **Projeto paralelo** (sistema de escalas litúrgicas) em planejamento isolado em
> `docs/planejamento-sistema-escalas/` — não usar os docs atuais do Canto Sacro para
> tratá-lo; o desenvolvimento será fora deste repositório.
