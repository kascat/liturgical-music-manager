# PR: Copiar `utils/` na imagem de produção + documentar scripts manuais

## Descrição

Correção de infraestrutura descoberta ao revisar o deploy de produção:

- A imagem de produção **não copiava a pasta `utils/`**, então `npm run db:marcar-partituras`
  (introduzido na feature de modo Partitura) falharia no container de prod, pois
  `scripts/marcar-partituras-drive.ts` importa `utils/media.ts`.
- O `Dockerfile` (estágio `production`) passou a copiar `utils/`.
- Documentado que o entrypoint de produção **não** roda `db:sync` nem
  `db:marcar-partituras` — apenas `prisma migrate deploy` e o seed quando o banco está
  vazio. Os scripts de dados são **manuais**.

## Tipo de mudança

- [ ] `feat` — nova funcionalidade
- [x] `fix` — correção de bug
- [ ] `refactor` — refatoração sem mudança de comportamento
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [x] `chore` — build, dependências, configuração

## Áreas afetadas

- `Dockerfile` — copia `utils/` no estágio de produção.
- `docs/operacoes.md` — entrypoint, scripts de aplicação e deploy (scripts manuais).
- `AGENTS.md` — comando `db:marcar-partituras`.

## Como testar

1. `docker compose build` (ou `bash devops/deploy.sh`) e subir o container de produção.
2. `docker exec -it liturgical-music-app npm run db:marcar-partituras` — deve executar sem
   erro de módulo (`utils/media`).
3. Conferir nos logs do entrypoint que ele apenas aplica migrations (e seed se vazio) e
   inicia o app.

## Checklist

- [x] Validei localmente (`npm run build` quando aplicável ou checagem de SFC)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

<!-- Ex.: Closes #123 -->
