# 🎵 Liturgical Music Manager

Sistema web para organizar, gerenciar e consultar cantos litúrgicos por dia do calendário litúrgico.

## Stack

- **Nuxt.js 3** — frontend Vue.js + backend Nitro (full-stack)
- **SQLite** via Prisma ORM
- **Docker** (1 container)

---

## 🛠 Modo Desenvolvimento

Use esse modo para desenvolver e testar alterações. O projeto inteiro é montado como volume — qualquer arquivo salvo reflete instantaneamente sem rebuild.

### 1. Configure o .env

```bash
cp .env.example .env
```

### 2. Suba o container de dev

```bash
docker compose -f docker-compose.dev.yml up
```

Na primeira execução vai instalar dependências, rodar migrations e seed automaticamente. Aguarde até aparecer:

```
Nuxt 3.x.x with Nitro
➜ Local: http://localhost:3000
```

### 3. Crie o primeiro usuário admin

Em outro terminal:

```bash
docker exec -it liturgical-music-dev ./node_modules/.bin/tsx scripts/create-user.ts
```

### 4. Acesse

| Endereço | Descrição |
|---|---|
| http://localhost:3000 | Home (público) |
| http://localhost:3000/admin | Admin |

### Comandos úteis em dev

```bash
# Ver logs em tempo real
docker compose -f docker-compose.dev.yml logs -f

# Parar
docker compose -f docker-compose.dev.yml down

# Rodar seed manualmente
docker exec -it liturgical-music-dev ./node_modules/.bin/tsx prisma/seed.ts

# Prisma Studio (UI do banco) — abre em http://localhost:5555
docker exec -it liturgical-music-dev ./node_modules/.bin/prisma studio
```

---

## 🚀 Modo Produção

Use esse modo para rodar no servidor (Digital Ocean ou qualquer VPS).

### 1. Clone o projeto no servidor

```bash
git clone <repo> liturgical-music-manager
cd liturgical-music-manager
```

### 2. Configure o .env

```bash
cp .env.example .env
```

Edite o `.env` e troque o `JWT_SECRET` por uma chave segura:

```env
DATABASE_URL="file:/app/data/liturgy.db"
JWT_SECRET="sua-chave-segura-aqui-minimo-32-caracteres"
```

### 3. Suba o container

```bash
docker compose up -d --build
```

Na primeira execução as migrations e o seed rodam automaticamente.

### 4. Crie o primeiro usuário admin

```bash
docker exec -it liturgical-music-app ./node_modules/.bin/tsx scripts/create-user.ts
```

### 5. Acesse

| Endereço | Descrição |
|---|---|
| http://seu-servidor:3000 | Home (público) |
| http://seu-servidor:3000/admin | Admin |

> Para usar na porta 80/443, configure um proxy reverso (Nginx ou Caddy) na frente.

### Comandos úteis em produção

```bash
# Ver logs
docker compose logs -f

# Parar
docker compose down

# Reiniciar
docker compose restart

# Rebuild após atualização do código
docker compose down
docker compose up -d --build

# Criar usuário adicional
docker exec -it liturgical-music-app ./node_modules/.bin/tsx scripts/create-user.ts
```

---

## 🗄 Banco de Dados (SQLite)

O banco fica em `./data/liturgy.db` — uma pasta local montada como volume no container.

### Conectar no PhpStorm

1. **Database** → **+** → **Data Source** → **SQLite**
2. Em **File**, aponte para `<pasta do projeto>/data/liturgy.db`
3. **Test Connection** → **OK**

O banco é atualizado em tempo real enquanto o sistema roda.

### Backup e Restore

Pelo admin do sistema (**Admin → Backup**):
- **Exportar** — baixa o arquivo `.db` completo
- **Importar** — faz upload de um `.db` e substitui o banco inteiro (salva `.bak` automático antes)

Ou manualmente via terminal:

```bash
# Backup manual
cp ./data/liturgy.db ./data/liturgy-backup-$(date +%Y%m%d).db

# Restore manual
cp ./data/liturgy-backup-20250101.db ./data/liturgy.db
docker compose restart
```

### Migração futura para MySQL

Quando precisar migrar para MySQL, basta:
1. Trocar o `provider` no `prisma/schema.prisma` de `sqlite` para `mysql`
2. Atualizar o `DATABASE_URL` no `.env`
3. Adicionar um container MySQL no `docker-compose.yml`
4. Rodar `prisma migrate deploy`

---

## 📁 Estrutura do projeto

A estrutura de pastas completa e comentada fica em [`AGENTS.md`](AGENTS.md) (seção 5).
A documentação técnica (arquitetura, frontend, API, banco, calendário) fica em [`docs/`](docs/README.md).

---

## 🔐 Segurança

- Senhas com bcrypt (salt 12)
- Autenticação via JWT em cookie `httpOnly`
- Todas as rotas de escrita exigem autenticação
- Sem recuperação de senha — crie novo usuário via `create-user.ts` se necessário

---

## 🔮 Roadmap

Ver o backlog em [`docs/plans/roadmap.md`](docs/plans/roadmap.md).
