# Roadmap — Funcionalidades Futuras

Ideias e melhorias planejadas (não implementadas). Ordene por prioridade conforme a
necessidade. Item marcado como "✅" indica concluído.

## Calendário litúrgico

- [x] **Concluída a v2 do gerador** (motor único em `liturgical-calendar.ts`):
      identificadores no seed, gerador centralizado, sem artefatos de debug.
      Ver `docs/calendario-liturgico.md`.
- [x] **Transferências CNBB = domingo mais próximo** (São Pedro e Paulo, Assunção,
      Todos os Santos): anterior se a data cair de 2ª a 4ª-feira, seguinte se cair
      de 5ª a sábado. Ex.: 29/06/2026 → 28/06/2026.
- [x] **Semanas do Tempo Comum (domingo inicia a semana)**: a semana vai de domingo
      a sábado. Ex.: 20/07/2026 é a 16ª semana (não 17ª). Fórmula em
      `docs/plans/semanas-tempo-comum.md`; implementado em `calcularSemanaTempoComum`
      (inclui o caso Batismo na 2ª-feira, ex.: 2024/2029). Validado 2024–2030.
- [x] **Dias do Tempo do Natal** (Oitava + antes/depois da Epifania): a estrutura
      "1ª/2ª Semana do Natal" foi substituída por Oitava (dataFixa 12-26..12-31,
      "Xº Dia na Oitava do Natal"), faixa "antes da Epifania" e "depois da
      Epifania". Festas da oitava (26–28/12) são cadastradas via admin como dias
      fixos e assumem prioridade sobre a oitava. Ver `docs/plans/tempo-natal-dias.md`.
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
- [ ] Testar anos além de 2024–2030 e ajustar regras se necessário.
- [ ] Suporte ao **ano litúrgico A/B/C** no mapeamento (já existe o campo `anos` nos cantos;
      falta aplicar a leitura cíclica de ano litúrgico nas consultas).

## Cantos e cifras

- [ ] **Busca full-text** de cantos (nome, letra, artistas) — hoje a busca é `contains`
      simples no Prisma. Obs.: a busca por nome/artistas/fonte já é **acento-insensível**
      (normalização em memória na rota `GET /api/cantos`).
- [ ] Importação de cantos via `.docx`.
- [ ] Editor rich text para cifras (mantendo monospace do Word) — hoje é `contenteditable`
      com negrito apenas.
- [ ] Exportação para **PDF**.
- [ ] Transposição de cifra na tela do canto já existe; avaliar persistir tom favorito.
- [ ] **Modo de visualização "Partitura"** (embed do link do tipo Partitura) nas telas
      `/lista` e `/canto/[id]`, com marcação por link (`exibirPartitura`).
      Ver `docs/plans/partitura-embed-e-cifra-canto.md`.
- [ ] **Corrigir largura da cifra na tela do canto**: texto largo não deve ser cortado
      dentro do bloco (seguir o padrão de largura da impressão/lista; sem quebra de linha).
      Ver `docs/plans/partitura-embed-e-cifra-canto.md`.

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

## Site público e Acervo

> Detalhes, requisitos e rascunhos de mensagens em
> [`site-publico-e-acervo.md`](site-publico-e-acervo.md).

- [ ] **Acervo de partituras/documentos**: página pública com busca por nome e lista
      paginada/scroll infinito (leve); upload pelo admin; avisos de envio e de direitos
      autorais. Decidir armazenamento (BLOB no SQLite × pasta + backup) — regra de ouro 9.
- [ ] **Menu superior público**: mais fino/fonte menor, logo à esquerda, itens
      **expansivos** e botão **"Entrar"** (ícone de usuário) à direita; responsivo.
- [ ] **Tela inicial**: mais conteúdo (explicação, como gerar listas), CTA para o
      calendário, "Próximos dias" com colunas dinâmicas (2×1) e imagem ~2× maior,
      coluna lateral direita (estilo blog).
- [ ] **Calendário em tela dedicada** (home fica com resumo/CTA).
- [ ] **Busca pública de cantos** (similar à do admin, sem ações administrativas).
- [ ] **Página Contato + Sobre** editável pelo admin + tabela de infos gerais do site
      (`SiteInfo`), migrando os dados da tela do Drive para o BD.

## Mídia

- [ ] Cache/reuso do download de áudio (hoje o MP3 é gerado temporário e descartado).
- [ ] Revisar suporte a Instagram/Facebook no `MediaEmbed` (requerem login/App ID).
- [ ] Configuração de `cookies.txt` para YouTube (yt-dlp) — página admin foi removida;
      reavaliar necessidade.

## Admin e UX

- [ ] Paginação na lista de dias litúrgicos (hoje carrega tudo).
- [ ] CRUD de semanas litúrgicas no admin (hoje só via API/seed).
- [ ] Dashboard com mais métricas (cantos por tempo, por momento, listas criadas).
- [ ] Página de destaques (drag & drop) — a rota admin/destaques existe na API mas a
      página foi removida; reavaliar se deve voltar.
- [ ] Notificações para pendentes/rascunhos.

## Infraestrutura

- [ ] **PWA real** (manifest + service worker) — hoje o projeto é mobile-first mas não
      possui módulo PWA instalado.
- [ ] Correção do healthcheck Docker (`wget` → `curl`).
- [ ] Correção do `docker-compose.dev.yml` (`apk` em imagem Debian).
- [ ] Migração SQLite → MySQL/PostgreSQL (trocar provider no Prisma + connection string).
- [ ] **Framework de testes** (ex.: Vitest) + **ESLint/typecheck** (`vue-tsc`) — hoje há
      apenas um teste leve do motor litúrgico (`npm run test:liturgical`, zero deps).
      Ideal: padronizar rodada de testes/lint por commit.
- [ ] Substituir `alert()`/toasts manuais por componentes `Toast`/`ConfirmDialog` onde faltar.

## Documentação

- [ ] Manter `docs/` atualizado a cada mudança relevante.
- [x] **Guia definitivo de regras** em `docs/calendario-liturgico-brasil.md`
      (promovido de `docs/temp/_regras_datas_liturgicas_brasil.txt`, removida a
      pasta `temp/`). Fonte de verdade das datas/regras — toda alteração de
      calendário/liturgia deve estar em conformidade com ele.
- [ ] Adicionar exemplos de payload das rotas críticas (já parcialmente em `docs/api/`).
