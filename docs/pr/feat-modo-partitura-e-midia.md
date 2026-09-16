# PR: Modo Partitura (embed) + abas na lista + mídia embutida

## Descrição

Implementa o **modo de visualização Partitura** e melhora a exibição de mídia, permitindo
consultar partituras (PDF) e ouvir/ver áudios e vídeos sem sair da página.

Principais pontos:

- **Normalização de URLs para embed** (`utils/media.ts`): Google Drive (`/view`, `/edit`,
  `/d/`, `open?id=`, `uc?id=`) → `/preview`; Google Docs/Slides/Sheets/Forms; PDFs diretos.
  Sem embed conhecido, usa fallback de link externo (OneDrive não é suportado).
- **Marcação por link** `Link.exibirPartitura` (várias partituras por canto; vídeo/áudio
  continua limitado a 1 com `exibirVisualizacao`) + migration.
- **`/canto/[id]`**: nova aba **Partitura** (`PartituraEmbed`), com troca entre as
  partituras marcadas e seleção refletida na query string (`?partitura=<linkId>`).
- **`/lista`**: abas **Letra / Cifra / Partitura** (`?modo=`), painel "Exibir" em todos os
  modos, impressão no modo Partitura apenas dos cantos **sem partitura** (embeds ocultos) e
  PDFs impressos individualmente (Imprimir/Abrir); seleção por canto em
  `?partituras=cantoId:linkId`.
- **Modal de áudios e vídeos** por canto (`CantoMidiaModal`) com player embutido.
- **`LinksInput` agrupado por tipo** e opção "Exibir" também para Partitura.
- **Script** `db:marcar-partituras` para marcar em massa as partituras do Drive (idempotente).
  É **manual** — não roda no deploy (o entrypoint de produção só executa migrations e o seed
  quando o banco está vazio). Para rodar em prod:
  `docker exec -it liturgical-music-app npm run db:marcar-partituras`.
- **Dockerfile**: a imagem de produção passou a copiar `utils/`, necessário para os scripts
  que importam `utils/media.ts` (ex.: `db:marcar-partituras`).

Ajustes finais: rótulos nos botões de mídia/troca de partitura, botão de fechar e tamanho
maior na modal, fallback do modo Partitura exibindo a **cifra**, aviso de edição só em
Letra/Cifra, opção **Links removida** (exibição/impressão/`.docx`), metadados exibidos
também acima dos embeds, correção do posicionamento dos resultados de busca, ícone de
"Abrir canto" (`mdi:eye-outline`) e textarea de cifra mais alta.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [ ] `docs` — documentação
- [x] `style` — formatação/visual (sem lógica)
- [ ] `chore` — build, dependências, configuração

## Áreas afetadas

- **Utils:** `utils/media.ts` (novo).
- **Banco:** `prisma/schema.prisma`, `prisma/migrations/20260915220339_add_exibir_partitura/`.
- **API:** `server/api/cantos/[id].ts`, `server/api/cantos/exportar-docx.post.ts`,
  `server/api/admin/cantos/index.ts`, `server/api/admin/cantos/[id].ts`.
- **Páginas:** `pages/canto/[id].vue`, `pages/lista.vue`, `pages/admin/cantos/[id].vue`.
- **Componentes:** `PartituraEmbed.vue` (novo), `ListaModoTabs.vue` (novo),
  `CantoMidiaModal.vue` (novo), `BaseModal.vue`, `MediaEmbed.vue`, `ListaCantoCard.vue`,
  `ListaHeader.vue`, `ListaSidebar.vue`, `LinksInput.vue`.
- **Scripts:** `scripts/marcar-partituras-drive.ts` (novo), `package.json`.
- **Infra:** `Dockerfile` (copia `utils/` na imagem de produção), `docs/operacoes.md`, `AGENTS.md`.
- **Estilos/Tipos:** `assets/css/main.css`, `types/lista.ts`.
- **Docs:** `docs/frontend.md`, `docs/banco-de-dados.md`, `docs/estado-atual.md`,
  `docs/plans/roadmap.md`, `docs/plans/partitura-embed-e-cifra-canto.md`,
  `docs/plans/concluidos/modo-partitura-e-midia.md`.

## Como testar

1. Aplicar a migration e regenerar o client: `npm run db:migrate` (ou via Docker) e
   `prisma generate`.
2. (Opcional) Marcar as partituras do Drive: `npm run db:marcar-partituras`.
3. Em `/canto/[id]`, abrir a aba **Partitura**; com mais de uma marcada, trocar e conferir
   `?partitura=<linkId>` na URL.
4. Em `/lista`, alternar as abas **Letra/Cifra/Partitura** (`?modo=`); no modo Partitura,
   conferir o fallback para cifra nos cantos sem partitura e a impressão (apenas cantos sem
   partitura; PDFs com botões Imprimir/Abrir).
5. Abrir **Áudios e vídeos** em um canto, trocar o item na lista e ouvir/ver no embed.
6. No cadastro de um canto, conferir os links agrupados por tipo e a marcação "Exibir"
   (Partitura permite várias; Video/Audio no máximo 1).
7. `npm run build` sem erros.

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

<!-- Ex.: Closes #123 -->
