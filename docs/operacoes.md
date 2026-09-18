# Operações — Docker, Deploy, Ambiente

## Variáveis de ambiente (`.env`)

```env
DATABASE_URL="file:./data/liturgy.db"        # SQLite local (dev)
# No container de produção: file:/app/data/liturgy.db
JWT_SECRET="troque-por-uma-chave-segura-em-producao"
```

- `JWT_SECRET` fraco só é aceito em dev (`start-prod.sh` bloqueia o valor padrão).
- `runtimeConfig` no `nuxt.config.ts`: `jwtSecret`, `databaseUrl`, `public.appName`.

## Docker

### Dockerfile (2 estágios, `node:20-slim`)
- **base**: apt `ffmpeg curl ca-certificates`, binário `yt-dlp` (release GitHub),
  `npm install`, `prisma generate`, `nuxt build`.
- **production**: repete runtime de `ffmpeg`/`curl`/`yt-dlp`, copia `.output`,
  `node_modules`, `prisma`, `package.json`, `scripts`, `utils`; `/app/data`; `EXPOSE 3000`;
  `CMD ["./docker-entrypoint.sh"]`.

### docker-compose.yml (produção)
- Serviço `app` (`liturgical-music-app`), porta `3000:3000`, `restart: unless-stopped`.
- Env: `DATABASE_URL=file:/app/data/liturgy.db`, `NODE_ENV=production`, `NITRO_PORT/HOST`.
- Volume: `./data:/app/data` (persistência do SQLite).
- Healthcheck: `curl -fsS http://localhost:3000/api/health` (o Dockerfile instala `curl`).

### docker-compose.dev.yml (desenvolvimento)
- Container `liturgical-music-dev`, `NODE_ENV=development`, bind-mount `.:/app` (hot reload).
- Command: `apt-get install -y openssl` (imagem Debian), `npm install`,
  `prisma migrate deploy`, verificação de seed (exit code), `npm run dev`.

### docker-entrypoint.sh (produção)
1. `prisma migrate deploy`
2. Seed se o banco estiver vazio (check por contagem de semanas → exit code → `tsx prisma/seed.ts`)
3. `exec node .output/server/index.mjs`

> O entrypoint **não** roda `db:sync` nem `db:marcar-partituras`. Esses scripts são
> **manuais** e devem ser executados no container quando necessário (ver abaixo).

## Scripts devops (`devops/`)

| Script | Função |
|---|---|
| `start-dev.sh` | Sobe dev (`docker compose -f docker-compose.dev.yml up -d`), ajusta permissões, `prisma migrate dev --name auto`, `prisma generate` |
| `start-prod.sh` | Valida `.env` e `JWT_SECRET`, sobe `docker compose up -d --build`, ajusta permissões |
| `deploy.sh` | Deploy prod: confirmação de branch (bloqueia se não `main`), `git pull origin main`, build, `prisma migrate deploy` + `generate` |
| `rebuild-dev.sh` | Remove container/imagem dev e reconstrói do zero |
| `stop.sh` | Derruba dev e/ou prod |
| `logs.sh` | Segue logs do ambiente detectado |
| `create-user.sh` | Roda `create-user.ts` interativamente no container dev ou prod |
| `clear-docker.sh` | `docker system prune -a` (limpeza agressiva) |

## Scripts de aplicação (`scripts/`)

### `create-user.ts`
CLI interativa (`npm run create-user` / `bash devops/create-user.sh`):
nome, email e senha (mín. 8). Rejeita email duplicado. Hash bcrypt 12 rounds.

### `sync-dias-liturgicos.ts` (`npm run db:sync`)
Sincroniza os dias litúrgicos com a referência canônica (nome/tempo/prioridade/**grau**,
não-destrutivo). **Manual.**

### `inferir-grau-dias.ts` (`npm run db:inferir-grau`)
Preenche `DiasLiturgicos.grau` a partir do sufixo do nome nos dias com `grau` nulo e lista os
não identificados (editar manualmente em `/admin/dias`). **Idempotente. Manual.**

### `marcar-generico-gloria-creio.ts` (`npm run db:generico-gloria-creio`)
Marca como "Genérico para os tempos" (todos os tempos) os cantos com momento **Glória** ou
**Creio**. Necessário para que sejam candidatos em qualquer tempo (inclusive Advento/
Quaresma) e a regra do dia (`server/utils/regras-cantos-dia.ts`) decida a exibição.
**Idempotente** (mescla com o que já existe). **Manual.**

> Os scripts são executados de dentro da imagem de produção, que copia `prisma/`, `scripts/`,
> `utils/` e `constants/`. Se um script novo passar a importar outra pasta, adicione o
> `COPY --from=base /app/<pasta> ./<pasta>` no estágio `production` do `Dockerfile` e
> reconstrua a imagem.

### `marcar-partituras-drive.ts` (`npm run db:marcar-partituras`)
Marca (`exibirPartitura = true`) todas as partituras do Google Drive, para aparecerem no
modo Partitura. **Idempotente** e não-destrutivo. **Manual** — não roda no deploy. No
container de produção:
`docker exec -it liturgical-music-app npm run db:marcar-partituras` (requer imagem
reconstruída, pois a imagem passou a copiar `utils/`).

## Comandos úteis

```bash
npm run dev              # dev sem Docker
npm run build            # compila (TS server + client) — usado para validar alterações
npm run preview          # roda o build
npm run db:migrate       # prisma migrate deploy
npm run db:seed          # tsx prisma/seed.ts
npm run db:sync          # sincroniza dias litúrgicos (manual)
npm run db:inferir-grau  # infere o grau dos dias pelo nome (manual, idempotente)
npm run db:generico-gloria-creio  # marca Glória/Creio como genéricos em todos os tempos (manual, idempotente)
npm run db:marcar-partituras  # marca partituras do Drive para exibição (manual, idempotente)
npm run db:studio        # prisma studio
npm run create-user      # cria usuário admin
npm run test:regras-cantos  # regra de Glória/Creio na lista do dia
```

> Não há linter/typecheck configurado; validação manual via `npm run build` ou dev server.

## Backup / restore

- Admin (`/admin/backup`): download do `.db` completo; upload substitui o banco
  (backup `.bak` automático antes). Rotas: `GET /api/admin/backup`, `POST /api/admin/restore`.
- Manual: `cp data/liturgy.db data/backup-$(date +%Y%m%d).db`.
- `data/` é volume Docker e está no `.gitignore`.

## Deploy (resumo)

1. No servidor: `git clone`, `cp .env.example .env`, defina `JWT_SECRET` forte.
2. `bash devops/start-prod.sh` (ou `docker-compose up -d --build`).
3. Criar admin: `docker exec -it liturgical-music-app ./node_modules/.bin/tsx scripts/create-user.ts`.
4. Atualizações: `bash devops/deploy.sh` (pull + rebuild + migrate). As **migrations**
   rodam automaticamente; `db:sync` e `db:marcar-partituras` são **manuais**.
5. Proxy: Nginx/Caddy na frente para portas 80/443.

## Pitfalls conhecidos (Docker)

- `devops/start-dev.sh` roda `prisma migrate dev --name auto` (pode criar migration automática).
