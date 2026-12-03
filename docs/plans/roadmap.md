# Roadmap — Funcionalidades Futuras

Ideias e melhorias planejadas (não implementadas). Ordene por prioridade conforme a
necessidade. Item marcado como "✅" indica concluído. Ao concluir um plano detalhado,
marque-o como ✅ e mova o arquivo para `docs/plans/concluidos/`.

## Calendário litúrgico

- [x] **Concluída a v2 do gerador** (motor único em `liturgical-calendar.ts`):
      identificadores no seed, gerador centralizado, sem artefatos de debug.
      Ver `docs/calendario-liturgico.md`.
- [x] **Transferências CNBB = domingo seguinte** (São Pedro e Paulo, Assunção,
      Todos os Santos). Exceções: São Pedro e Paulo em 2ª-feira → domingo **anterior**;
      Todos os Santos em sábado → permanece em 01/11. Implementado em
      `mapSlugsPorData`/`calcularDestinoSolenidade`. Ex.: 29/06/2026 → 28/06/2026.
- [x] **Semanas do Tempo Comum (domingo inicia a semana)**: a semana vai de domingo
      a sábado. Ex.: 20/07/2026 é a 16ª semana (não 17ª). Fórmula em
      `docs/plans/concluidos/semanas-tempo-comum.md`; implementado em `calcularSemanaTempoComum`
      (inclui o caso Batismo na 2ª-feira, ex.: 2024/2029). Validado 2024–2030.
- [x] **Dias do Tempo do Natal** (Oitava + antes/depois da Epifania): a estrutura
      "1ª/2ª Semana do Natal" foi substituída por Oitava (dataFixa 12-26..12-31,
      "Xº Dia na Oitava do Natal"), faixa "antes da Epifania" e "depois da
      Epifania". Festas da oitava (26–28/12) são cadastradas via admin como dias
      fixos e assumem prioridade sobre a oitava. Ver `docs/plans/concluidos/tempo-natal-dias.md`.
- [x] **Precedência/transferência automática** de solenidades fixas sobre domingos
      de Advento/Quaresma/Páscoa (regra geral → 2ª-feira; regras especiais de São
      José e Anunciação; exceções Natal/Imaculada que assumem o domingo).
      Implementado em `calcularDestinoSolenidade` + `gerarCalendarioAno`.
      Ex.: São José 19/03/2028 → 20/03; Anunciação 25/03/2029 → 09/04.
- [x] **Domingos/férias sempre gerados**: o gerador cria o dia comum (semana/avulso)
      mesmo quando há dia especial na data — a data nunca fica órfã se o dia especial
      for editado/removido/transferido, e a tela do dia mostra cantos de todos os
      dias associados (prioridade por `ordemDestaque` decide o título).
      Documentado em `docs/calendario-liturgico.md`.
- [x] **Dias litúrgicos normalizados** (slug único, dataset canônico, motor por slug,
      reconciliação do banco legado com cantos preservados). Ver
      [`concluidos/dias-liturgicos-slugs-e-normalizacao.md`](concluidos/dias-liturgicos-slugs-e-normalizacao.md).
- [x] Suporte ao **ano litúrgico A/B/C**: **badges A/B/C e Par/Ímpar** na tela do dia e
      **ano por dia** (`CantoDia.anos`; checkboxes A/B/C por dia no cadastro) — a tela do
      dia filtra pelo ano da data. A associação de **momento por ano** foi **descartada**:
      o ano já é por dia e o momento continua por canto (`Canto.momentos`).
- [x] **Cores por prioridade + tooltip no calendário**: tooltip com o nome do dia; cor
  litúrgica do dia (fallback para a cor do tempo). Ver
  [`concluidos/calendario-cores-e-performance.md`](concluidos/calendario-cores-e-performance.md).
- [x] **Visual do calendário revisado** (fundo = cor do **tempo**; número = cor do dia/
  prioridade, dourado no domingo e **sublinhado** em Festa/Solenidade) e **lista lateral**
  com **bolinha de cor** + todos os dias da data (até 3 linhas, ordenadas por prioridade).
  Ver [`concluidos/calendario-visual-e-form-dias.md`](concluidos/calendario-visual-e-form-dias.md).
- [x] **Cor litúrgica no cadastro do dia** (`DiasLiturgicos.cor`), com **fallback** para a
      cor do tempo quando não definida (migration `add_grau_cor_dias`; select no
      `/admin/dias`; usada no `CalendarioMensal` e na tela do dia). Ver
      [`concluidos/calendario-cores-e-performance.md`](concluidos/calendario-cores-e-performance.md).
- [x] **Revisar/validar todos os dias litúrgicos** (fontes oficiais): feito em
      `docs/liturgia/` (234 fixas + 21 móveis) e aplicado via slug/dataset canônico.
      Ver
      [`concluidos/dias-liturgicos-slugs-e-normalizacao.md`](concluidos/dias-liturgicos-slugs-e-normalizacao.md).

## Cantos e cifras

- [ ] **Extração da liturgia por IA** (vigente): o processo e o ledger vivem com o trabalho de
      extração, na pasta `docs/liturgia/conteudo/` (`INSTRUCOES.md`, `PROGRESSO.md`) — presentes
      apenas na branch de extração. Skill `extrair-liturgia-pt`.
- [ ] **Limpeza pós-extração** (⬜ bloqueado — só após concluir/validar/importar e com
      confirmação do dono): plano `docs/plans/limpeza-conteudo-liturgico.md` (na branch de
      extração).
- [ ] **Novo momento `Preces` / `Resposta das preces`** em `MOMENTOS`
      (`constants/liturgia.ts`) — hoje já existe `Oração dos Fiéis`; avaliar se é item
      distinto e se são um ou dois momentos. Ver
      [`conteudo-liturgico-por-dia.md`](conteudo-liturgico-por-dia.md) §9.
- [ ] **Vínculo do canto a Comuns** (Comum dos Santos/Mártires/Pastores/Virgens) e
      **vínculo por ano par/ímpar** (ferial I/II), análogos ao A/B/C de `CantoDia`. Ver
      [`conteudo-liturgico-por-dia.md`](conteudo-liturgico-por-dia.md) §7/§8 e a modelagem
      provisória em [`cadastro-automatico-cantos/`](cadastro-automatico-cantos/README.md) §6.
      **🔶 parcial**: `CantoConteudo` + Comuns sintéticos + `categorias` criados; falta
      importar cantos de Comum e consolidar a UI.

- [x] **Regra automática de Glória e Creio na lista do dia**: o Glória só aparece em
      **domingos, festas e solenidades**; o Creio só em **domingos e solenidades** — a
      regra passou a ser aplicada no código (`/api/dia/cantos`, helper
      `server/utils/regras-cantos-dia.ts`) em vez de depender de marcações manuais de
      `genericoTempos`. Cantos com **dia litúrgico vinculado** são exceção (sempre
      aparecem). Novo campo `DiasLiturgicos.grau`. Ver
      [`concluidos/regra-gloria-creio-na-lista-do-dia.md`](concluidos/regra-gloria-creio-na-lista-do-dia.md).
- [ ] **Busca full-text** de cantos (nome, letra, artistas) — hoje a busca é `contains`
      simples no Prisma. Obs.: a busca por nome/artistas/fonte já é **acento-insensível**
      (normalização em memória na rota `GET /api/cantos`).
- [x] **Cadastro automatizado de cantos (Instagram + YouTube) — v1**: extração do post,
      casamento com a playlist, enriquecimento por descrições e cadastro como
      `rascunho`+`sugestao`+`naoListar`. Primeira importação (33º Domingo do TC): 95
      criados + 4 enriquecidos. Scripts, runbook e análise em
      [`cadastro-automatico-cantos/`](cadastro-automatico-cantos/README.md).
- [x] **Estrutura de liturgia, Comuns e conteúdo por dia**: `DiaConteudo`,
      `CantoConteudo`, Comuns, motor/resolver, API `/api/dia/conteudo`, UI de seleção,
      importador/validador v3; amostra de 23 dias + 7 Comuns (362 itens). Conteúdo
      completo ainda não importado. Ver [`liturgia-comuns-e-vinculos.md`](liturgia-comuns-e-vinculos.md).
- [x] **Fontes locais e santos da 34ª semana**: PDFs do Lecionário/IGMR e HTMLs do PT
      movidos para `docs/liturgia/curadoria-multifonte/dados/fontes/` (ignorados e documentados);
      santos/memórias da 34ª semana importados (Cecília, Clemente, Columbano, André, Catarina)
      com leituras próprias (pt-PT provisório) + Comum; auditoria de semana e sem mistura no
      seletor. Ver [`liturgia-santos-34-semana.md`](liturgia-santos-34-semana.md).
- [x] **Revisão de Cristo Rei + 34ª semana**: 87 próprios, 29 genéricos, #318 na 34ª
      semana (Ano A), 0 incertos; 37 cifras e 141 vínculos de conteúdo. Ver
      [`revisao-cristo-rei-34-2026-11-24.md`](cadastro-automatico-cantos/dados/revisao-cristo-rei-34-2026-11-24.md).
- [ ] **Revisão completa dos cantos das duas importações (33º + Cristo Rei)**: 206 cantos
      únicos — liturgia, título, autores, momento, descrição, letra/cifra, links,
      ano/paridade e flags; ainda restam 7 sem vídeo e cifras/letras não disponíveis nas
      descrições, além da revisão integral do 33º. Handoff:
      [`cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md`](cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md).
- [ ] Importação de cantos via `.docx`.
- [ ] Editor rich text para cifras (mantendo monospace do Word) — hoje é `contenteditable`
      com negrito apenas.
- [x] **Negrito simples na cifra no cadastro** (HTML mínimo, só `<strong>`, com botão e
      `Ctrl+B`; compatível com cantos legados sem HTML) — ver
      [`concluidos/cifra-negrito-html.md`](concluidos/cifra-negrito-html.md).
- [ ] *(futuro, sem prioridade)* **Associação de cantos ao calendário normalizada**:
      tabela única com `cantoId`, `momento` e colunas opcionais `diaId`/`semanaId`/`tempo` +
      `anos`, permitindo variar o **momento por associação**. Só se for necessário; exige
      refatoração do BD e migração por script. Ver
      [`cantos-associacao-normalizada.md`](cantos-associacao-normalizada.md).
- [ ] Exportação para **PDF**.
- [ ] Transposição de cifra na tela do canto já existe; avaliar persistir tom favorito.
- [x] **Modo de visualização "Partitura"** (embed do link do tipo Partitura) nas telas
      `/lista` e `/canto/[id]`, com marcação por link (`exibirPartitura`, vários por canto),
      normalização de URL do Drive (`/preview`), abas Letra/Cifra/Partitura na `/lista`,
      opções contextuais por modo e impressão PDF a PDF. Plano consolidado:
      [`concluidos/modo-partitura-e-midia.md`](concluidos/modo-partitura-e-midia.md).
- [x] **Modal de áudios e vídeos** por canto na `/lista` (player embutido, sem sair da
      página). Ver [`concluidos/modo-partitura-e-midia.md`](concluidos/modo-partitura-e-midia.md).
- [x] **Cadastro de links agrupado por tipo** (`LinksInput`) + **script**
      `db:marcar-partituras` para marcar partituras do Drive em massa.
      Ver [`concluidos/modo-partitura-e-midia.md`](concluidos/modo-partitura-e-midia.md).
- [x] **Corrigir largura da cifra na tela do canto**: texto largo não deve ser cortado
      dentro do bloco (seguir o padrão de largura da impressão/lista; sem quebra de linha).
      Ver `docs/plans/partitura-embed-e-cifra-canto.md`.
- [x] **Layout da tela do canto**: coluna à direita para o vídeo (menor), conteúdo
      (letra/cifra/partitura) integral à esquerda; **links mais slim**, agrupados por tipo,
      com URL em elipsis e ícone de acesso. Ver
      [`canto-visualizacao-layout-e-links.md`](canto-visualizacao-layout-e-links.md).
- [ ] **Controle de tamanho da fonte** para ler o canto/cifra, refletindo (se possível) na
      impressão e no `.docx`. Ver
      [`canto-visualizacao-layout-e-links.md`](canto-visualizacao-layout-e-links.md).
- [x] **Ordem dos blocos no mobile** (`/canto/[id]`): cabeçalho → letra/cifra → vídeo →
      links → outras informações (antes o vídeo/links vinham antes da cifra). Ver
      [`canto-visualizacao-layout-e-links.md`](canto-visualizacao-layout-e-links.md).
- [ ] **Fonte proporcional da cifra no desktop** (`/canto/[id]`): em vez de scroll
      horizontal no bloco, reduzir a fonte até caber; manter scroll só no breakpoint de
      1 coluna. Ver [`canto-visualizacao-layout-e-links.md`](canto-visualizacao-layout-e-links.md).

## Tela de lista (`/lista`)

- [x] **Rodada 1 — visual/UX**: cabeçalho com título editável e ações ghost, ações da
      lista integradas ao título (só no modo edição), sidebar de edição colapsável com
      drag & drop na ordenação, busca de cantos flutuante (Teleport), botão "Abrir canto"
      só-ícone e barra negrito/transposição na mesma linha.
- [x] **Rodada 2 — estrutural**: `utils/file.ts` (`sanitizeFilename`, `baixarBlob`) reusado
      em lista/backup/canto; helpers `obterCanto`/`obterEditor`/`limparEstadoCanto` (dedupe);
      tipos em `types/lista.ts`; componentes `ListaHeader`, `ListaSidebar` e `ListaCantoCard`
      (editor acessado por refs, sem `document.querySelector`).
- [x] **Rota renomeada** `/imprimir` → `/lista` (com redirect 301) e botão "Editar cantos da lista".
- [x] **Scroll independente** do menu lateral de edição (sticky abaixo da topbar do layout
      via `--app-topbar-h`).
- [x] **Menu de edição à direita + cabeçalho full width**: o header (título + ações) fica
      full width em qualquer modo; só as duas colunas abaixo (cantos + edição) se ajustam.
      Ver [`lista-layout-transpose-e-aviso.md`](lista-layout-transpose-e-aviso.md).
- [ ] **Transposição por canto na query string** (`?cantos=69-1,112+2`), aplicada ao
      carregar e atualizada ao mudar o tom. Ver
      [`lista-layout-transpose-e-aviso.md`](lista-layout-transpose-e-aviso.md).
- [x] **Aviso sutil** de que edições na letra/cifra não são persistidas ao salvar/
      compartilhar a lista. Ver [`lista-layout-transpose-e-aviso.md`](lista-layout-transpose-e-aviso.md).
- [ ] **Encurtador de links das listas**: gerar um link curto no próprio sistema e, ao
      acessá-lo, carregar a lista completa (query atual: cantos, nome, modo, partituras).
      Ver [`encurtador-links-listas.md`](encurtador-links-listas.md).

## Tela do dia (`/dia/[data]`)

- [x] **Coluna à direita** com os cantos selecionados (remover/ordenar, scroll individual),
      movendo a instrução e o botão "Gerar lista" para esse bloco. Ver
      [`dia-coluna-lateral-calendario-liturgia.md`](dia-coluna-lateral-calendario-liturgia.md).
- [x] **Calendário reutilizável** (mesmo componente na home e na coluna lateral, com
      `size`/`mode`). Ver [`dia-coluna-lateral-calendario-liturgia.md`](dia-coluna-lateral-calendario-liturgia.md).
- [ ] **Carregar mais cantos por momento** na tela do dia: mostrar ~5 por momento com botão
      "Carregar mais" que busca mais no backend (scroll individual por momento ou
      sanfoninha). Hoje `/api/dia/cantos` devolve tudo de uma vez. Ver
      [`dia-carregar-mais-cantos.md`](dia-carregar-mais-cantos.md).
- [ ] **Liturgia do dia** na coluna lateral (leituras A/B/C e ferial **par/ímpar**, salmo,
      aclamação, evangelho, antífonas, orações) + **Comum dos santos/Mártires/Pastores/
      Virgens** (dias referenciam Comuns) + **vínculo do canto ao Comum** e **vínculo por
      ano par/ímpar** — **🔶 parcial (2026-11-24)**: schema `DiaConteudo`/`CantoConteudo`/
      `categorias`, importador/validador, API `GET /api/dia/conteudo` e bloco inicial na tela
      do dia implementados e testados com **23 dias + 7 Comuns = 362 itens** (Vigília Pascal,
      Natal, Comum, herança féria→domingo). Falta **revisar/importar todo o conteúdo** e a
      UI completa. Plano: [`liturgia-comuns-e-vinculos.md`](liturgia-comuns-e-vinculos.md) e
      [`liturgia-conteudo-local.md`](liturgia-conteudo-local.md).
      Inclui **antífonas** (regras em [`calendario-liturgico-brasil.md`](../calendario-liturgico-brasil.md) §8)
      e o vínculo de **17–24/12** por **data fixa** (dias `adv-d17..d24`), além dos
      **formulários de Missa** (Vigília/Noite/Dia — §9 das regras) separados em dias
      próprios (`natal-noite`, `pentecostes-vigilia`, etc.) — §§10–11 do plano de execução.
      Falta o **seletor** de celebração no dia.

## Site público e Acervo

> Detalhes, requisitos e rascunhos de mensagens em
> [`site-publico-e-acervo.md`](site-publico-e-acervo.md).

- [ ] **Acervo de partituras/documentos**: página pública que lista os arquivos **direto do
      Google Drive** (via backend, sem armazenar no BD/disco) com filtro por nome; admin com
      **upload em massa**, listagem com filtro e exclusão na pasta alvo do Drive; avisos de
      envio e de direitos autorais. Credenciais no `.env`. Ver
      [`site-publico-e-acervo.md`](site-publico-e-acervo.md).
- [x] **Menu superior público**: mais fino/fonte menor, logo à esquerda, itens
      **expansivos** e botão **"Entrar"** (ícone de usuário) à direita; responsivo.
- [x] **Tela inicial**: mais conteúdo (explicação, como gerar listas), CTA para o
      calendário, "Próximos dias" com colunas dinâmicas (2×1) e imagem ~2× maior,
      coluna lateral direita (estilo blog).
- [x] **Calendário em tela dedicada** (home fica com resumo/CTA).
- [x] **Busca pública de cantos** (similar à do admin, sem ações administrativas).
- [ ] **Página Contato + Sobre** editável pelo admin + tabela de infos gerais do site
      (`SiteInfo`), migrando os dados da tela do Drive para o BD.

## Mídia

- [ ] Cache/reuso do download de áudio (hoje o MP3 é gerado temporário e descartado).
- [x] Revisar suporte a Instagram/Facebook no `MediaEmbed`: agora usam o **embed oficial**
      (Instagram `blockquote` + `embed.js`; Facebook `fb-video` via SDK), que **adapta a
      altura** e não corta mais vídeos verticais.
- [ ] Configuração de `cookies.txt` para YouTube (yt-dlp) — página admin foi removida;
      reavaliar necessidade.

## Admin e UX

- [ ] Paginação na lista de dias litúrgicos (hoje carrega tudo).
- [x] **Form e listagem de dias litúrgicos refletem todos os campos**: `slug`, `tipo`
  (`fixo|movel|estrutural`) e `regra` expostos no form/listagem; slug gerado do nome
  (editável) e erro amigável de slug duplicado. Ver
  [`concluidos/calendario-visual-e-form-dias.md`](concluidos/calendario-visual-e-form-dias.md).
- [x] **Semanas litúrgicas como constantes** (slug) em vez da tabela: `SemanasLiturgicas` e
      `CantoSemana` removidas; vínculos em `DiasLiturgicos.semanaSlug` e `Canto.semanas`
      (JSON). Migration com backfill + `npm run db:normalizar-semanas` no entrypoint. Ver
      [`semanas-constantes.md`](concluidos/semanas-constantes.md). *Substitui o item de CRUD de semanas
      no admin.*
- [ ] Dashboard com mais métricas (cantos por tempo, por momento, listas criadas).
- [ ] Página de destaques (drag & drop) — a rota admin/destaques existe na API mas a
      página foi removida; reavaliar se deve voltar.
- [ ] Notificações para pendentes/rascunhos.

## Infraestrutura

- [x] **Auditoria de performance das APIs do calendário e do dia** (`/api/calendario/mes`,
      `/api/dia/cantos`, `/api/destaques/proximos`): **N+1 de `/api/calendario/mes`
      eliminado**; **`/api/dia/cantos` e `/api/destaques/proximos` enxugados** (campos não
      usados pelo front removidos); rota `/api/calendario` (index) removida. Ver
      [`concluidos/calendario-cores-e-performance.md`](concluidos/calendario-cores-e-performance.md).
- [ ] **PWA real** (manifest + service worker) — hoje o projeto é mobile-first mas não
      possui módulo PWA instalado.
- [ ] Correção do healthcheck Docker (`wget` → `curl`).
- [ ] Correção do `docker-compose.dev.yml` (`apk` em imagem Debian).
- [ ] Migração SQLite → MySQL/PostgreSQL (trocar provider no Prisma + connection string).
- [ ] **Framework de testes** (ex.: Vitest) + **ESLint/typecheck** (`vue-tsc`) — hoje há
      dois testes leves sem deps (`npm run test:liturgical` e `npm run test:regras-cantos`).
      Ideal: padronizar rodada de testes/lint por commit.
- [x] Substituir `alert()`/toasts manuais por componentes `Toast`/`ConfirmDialog` onde faltar.

## Documentação

- [ ] Manter `docs/` atualizado a cada mudança relevante.
- [x] **Guia definitivo de regras** em `docs/calendario-liturgico-brasil.md`
      (promovido de `docs/temp/_regras_datas_liturgicas_brasil.txt`, removida a
      pasta `temp/`). Fonte de verdade das datas/regras — toda alteração de
      calendário/liturgia deve estar em conformidade com ele.
- [ ] Adicionar exemplos de payload das rotas críticas (já parcialmente em `docs/api/`).
