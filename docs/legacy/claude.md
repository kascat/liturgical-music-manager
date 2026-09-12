# Liturgical Music Manager — Documentação do Projeto

## Visão Geral

Sistema web pessoal para organizar, gerenciar e consultar cantos litúrgicos por dia do calendário litúrgico. Foco em praticidade para preparação semanal da liturgia, uso pessoal/pequeno grupo, offline-first e fácil manutenção.

---

## Stack

- **Frontend + Backend:** Nuxt.js 3 full-stack (Vue.js + Nitro)
- **Banco de dados:** SQLite via Prisma ORM
- **Autenticação:** JWT em cookie httpOnly + bcrypt
- **Deploy:** Docker (1 container) na Digital Ocean
- **Proxy:** Nginx + SSL via Certbot

---

## Estrutura de Pastas

```
/
├── pages/
│   ├── index.vue                    # Home — calendário visual
│   ├── dia/[data].vue               # Cantos do dia litúrgico
│   ├── canto/[id].vue               # Visualização individual do canto
│   ├── imprimir.vue                 # Tela de impressão e exportação
│   ├── listas/index.vue             # Listas públicas de cantos
│   └── admin/
│       ├── login.vue
│       ├── index.vue                # Dashboard
│       ├── cantos/index.vue         # Lista de cantos
│       ├── cantos/[id].vue          # Form de canto (novo/editar)
│       ├── dias/index.vue           # Dias litúrgicos (CRUD)
│       ├── destaques/index.vue      # Destaques drag & drop
│       ├── listas/index.vue         # Listas de cantos (admin)
│       ├── backup/index.vue         # Backup/restore do banco
│       ├── drive/index.vue          # Configuração do Google Drive
│       ├── cookies/index.vue        # Cookies YouTube para yt-dlp
│       └── calendario/index.vue     # Regeneração do calendário
├── components/
│   ├── CantoCard.vue
│   ├── TagsInput.vue
│   ├── LinksInput.vue
│   ├── MediaEmbed.vue               # Player YouTube/Drive/Instagram/Facebook/SoundCloud/Spotify
│   └── SalvarLista.vue              # Salvar/atualizar lista (logado)
├── composables/
│   ├── useAuth.ts
│   └── useCifra.ts                  # renderCifra, renderCifraTransposta
├── server/
│   ├── api/
│   │   ├── auth/login.post.ts
│   │   ├── auth/logout.post.ts
│   │   ├── auth/me.get.ts
│   │   ├── cantos/index.ts          # GET (paginado) + POST
│   │   ├── cantos/[id].ts           # GET + PUT + DELETE
│   │   ├── cantos/artistas.get.ts   # Autocomplete artistas
│   │   ├── cantos/download-audio.post.ts
│   │   ├── cantos/exportar-docx.post.ts
│   │   ├── dias/index.ts
│   │   ├── dias/[id].ts
│   │   ├── semanas/index.ts
│   │   ├── destaques/index.ts
│   │   ├── destaques/proximos.get.ts
│   │   ├── calendario/index.ts      # Retorna cantos de uma data
│   │   ├── calendario/mes.get.ts    # Dados do mês para colorir
│   │   ├── listas/index.ts
│   │   ├── listas/[id].ts
│   │   ├── health.get.ts
│   │   └── admin/
│   │       ├── backup.get.ts
│   │       ├── restore.post.ts
│   │       ├── drive-config.ts
│   │       ├── calendario/regenerar.post.ts
│   │       ├── calendario/datas-moveis.get.ts
│   │       └── calendario/reset.post.ts
│   └── utils/
│       ├── auth.ts
│       ├── prisma.ts
│       ├── liturgical-calendar.ts   # Algoritmo central do calendário
│       └── salvar-calendario.ts     # Persistência do calendário no banco
├── layouts/
│   ├── default.vue                  # Topbar pública
│   └── admin.vue                    # Sidebar + topbar admin
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── scripts/
│   └── create-user.ts
├── devops/
│   ├── start-dev.sh
│   ├── start-prod.sh
│   ├── rebuild-dev.sh
│   ├── stop.sh
│   ├── deploy.sh
│   ├── logs.sh
│   └── create-user.sh
├── data/                            # SQLite + cookies + drive-config (volume Docker)
├── docker-compose.yml               # Produção
└── docker-compose.dev.yml           # Desenvolvimento (hot reload)
```

---

## Banco de Dados (Prisma + SQLite)

### User
```
id, name, email (unique), password (bcrypt), createdAt, updatedAt
listas → ListaCantos[]
```

### SemanasLiturgicas
```
id, nome, numero (nullable), tempo
dias → DiasLiturgicos[]
cantos → CantoSemana[]
```
Exemplos: "1ª Semana do Advento", "25ª Semana do Tempo Comum"

### DiasLiturgicos
```
id, nome, semanaId (FK nullable), diaSemana (0-6 nullable),
tempo (nullable — só quando semanaId é null),
dataFixa (MM-DD nullable), ordemDestaque (int default 0),
imagemUrl (nullable)
```
- `semanaId null` = dias avulsos (solenidades, dias especiais)
- `ordemDestaque > 0` = aparece no menu de destaques da home

### Canto
```
id, nome, artistas (JSON array), cifra (text nullable),
fonteBiblica (nullable), rascunho (boolean), sugestao (boolean),
ritmo (nullable), anos (JSON array), tempos (JSON array),
momentos (JSON array), genericoTempos (JSON array),
observacoes (nullable), createdAt, updatedAt
```

### Link
```
id, cantoId (FK cascade), url, tipo (Cifra|Partitura|Audio|Video),
descricao (nullable), exibirVisualizacao (boolean)
```

### CantoDia (N:N)
```
cantoId, diaId
```

### CantoSemana (N:N)
```
cantoId, semanaId
```

### Calendario
```
id, data (YYYY-MM-DD), ano (int), diaLiturgicoId (FK)
unique: [data, diaLiturgicoId]
index: ano, data
```
Gerado automaticamente (lazy) pelo algoritmo na primeira consulta do ano.

### ListaCantos
```
id, nome, cantos (string — IDs separados por vírgula),
publica (boolean), userId (FK), createdAt, updatedAt
```

---

## Enums Fixos no Código

**Tempos litúrgicos:** `advento | natal | tempo_comum | quaresma | pascal | semana_santa`

**Momentos da missa:** Refrão orante, Abertura, Aspersão, Perdão, Glória, Salmo, Aclam. ao Evangelho, Sequência, Creio, Oração dos Fiéis, Ofertório, Santo, Doxologia Final (Amém), Pai-Nosso, Cordeiro, Comunhão, Pós-Comunhão, Final, Adoração, Canto Mariano

**Anos litúrgicos:** A, B, C

**Tipos de link:** Cifra, Partitura, Audio, Video

---

## Algoritmo do Calendário Litúrgico (`liturgical-calendar.ts`)

Arquivo central. Nenhuma lógica de calendário deve existir fora dele.

**Funções exportadas:**
- `calcularPascoa(ano)` — Computus Gregoriano
- `calcularEpifania(ano)` — Domingo entre 2 e 8 de janeiro (regra brasileira)
- `calcularBatismoSenhor(epifania)` — Domingo pós-Epifania (ou Segunda se Epifania >= 7/jan)
- `calcularDatasLiturgicas(ano)` — Retorna todas as datas móveis do ano incluindo transladações CNBB
- `gerarCalendarioAno(ano)` — Array com entrada para cada dia do ano (tempo, semana, especial)
- `obterQueryDiaLiturgico(dataStr)` — Info completa de uma data específica

**Datas móveis calculadas:**
Início do Advento, Natal, Sagrada Família, Mãe de Deus, Epifania, Batismo do Senhor, Terça de Carnaval, Quarta de Cinzas, Domingo de Ramos, Páscoa, Ascensão (Domingo no Brasil = Páscoa+42), Pentecostes, Mãe da Igreja (Seg pós-Pentecostes), Santíssima Trindade, Corpus Christi (Qui), Sagrado Coração (Sex), Imaculado Coração (Sáb), Cristo Rei, e transladações CNBB: Ss. Pedro e Paulo, Assunção, Todos os Santos (todos movidos para domingo no Brasil).

**Tempo Comum — regra das semanas:**
- 1ª parte: Segunda após Batismo do Senhor até Terça de Carnaval (começa semana 2)
- Pausa: Quaresma + Semana Santa + Tempo Pascal
- 2ª parte: Segunda após Pentecostes, retomando a semana calculada regressivamente a partir de Cristo Rei (sempre semana 34)

**`salvar-calendario.ts`** — utilitário compartilhado que persiste o resultado de `gerarCalendarioAno` no banco. Usado por `calendario/index.ts`, `mes.get.ts` e `admin/calendario/regenerar.post.ts`.

---

## Funcionalidades Principais

### Home (público)
- Calendário visual mensal com cores por tempo litúrgico (cores litúrgicas oficiais: roxo=Advento/Quaresma, branco=Natal/Páscoa, vermelho=Semana Santa, verde=Tempo Comum)
- Dias em destaque com número em dourado (`ordemDestaque > 0`)
- Lista de destaques dos próximos 30 dias abaixo do calendário (com imagem ou cruz SVG default)
- Navegação por meses
- Topbar com links "Página Inicial" e "Listas de cantos"

### Tela do dia (`/dia/[data]`)
- **Cabeçalho litúrgico único** com imagem, badge de tempo, título principal e subtítulos
- **Prioridade litúrgica:** 1º `ordemDestaque > 0`, 2º féria (`diaSemana` preenchido), 3º qualquer
- **Lista única de cantos** agrupados por momento da missa
- Ordem dentro do momento: dia específico → semana → genéricos do tempo
- Cantos com tags de origem (nome do dia litúrgico, "da semana")
- Checkboxes sempre visíveis para seleção de impressão
- Botão "Gerar lista" desabilitado até selecionar algo
- Botão "Ver liturgia do dia (Pocket Terço)" — abre `https://pocketterco.com.br/liturgia/DD/MM/AAAA`
- Sugestões (flag `sugestao=true`) aparecem no final sem checkbox de impressão

### Tela do canto (`/canto/[id]`)
- Cabeçalho com artistas, momentos, anos, tempos, ritmo
- Fonte bíblica
- Player de mídia via `MediaEmbed` (suporta YouTube, Google Drive, SoundCloud, Spotify, Instagram, Facebook)
- Cifra com realce de acordes (regex identifica linhas de acordes)
- Lista de links (tipo + descrição, abre em nova aba)
- Observações e uso litúrgico (genérico do tempo, semanas, dias)
- Botão "Editar" visível apenas se logado
- Botão "Imprimir" → vai para `/imprimir?cantos=[id]`

### Tela de impressão (`/imprimir`)
- Título: `nome` da query string ou "Lista de cantos"
- Modo normal: exibe cifras, opções de impressão, botões de ação
- Modo edição (botão "Editar para impressão"):
  - Adicionar cantos (busca por nome)
  - Ordenar com ▲▼
  - Opções: Cifras, Ritmo/compasso, Momento, Artista, Fonte bíblica, Links
  - Transpose por canto (−6 a +6 semitons, escolha de # ou b)
  - Editor contenteditable com toolbar de negrito
  - Ocultar acordes via CSS (`.hide-chords`) sem resetar texto
  - Restaurar cifra original
- Exportar `.docx` com fonte Courier New, negrito multi-linha
- Compartilhar link (Web Share API ou clipboard)
- `SalvarLista` (só logado): salvar/atualizar/copiar lista

### Listas públicas (`/listas`)
- Exibe listas com `publica=true`
- Clique vai para `/imprimir` com a query string salva

### Admin
- **Dashboard** com stats
- **Cantos** — lista paginada (20/página), filtros backend (busca, pendentes, sugestões), ordenada por ID desc
- **Form de canto** — artistas como inputs múltiplos, cifra monoespaçada, links dinâmicos, tags em checkboxes, seções: informações básicas / cifra / links / tags informativas / uso litúrgico
- **Dias litúrgicos** — CRUD com preview de imagem 200x200, toast de confirmação, scroll horizontal na tabela
- **Destaques** — drag & drop com botão salvar
- **Listas** — listagem de todas as listas, botão apagar e acessar
- **Backup** — download e upload do `.db` SQLite
- **Drive** — armazenar credenciais de acesso ao Google Drive
- **Cookies YouTube** — upload de `cookies.txt` para yt-dlp usar em downloads
- **Calendário** — regenerar ano específico, visualizar datas móveis calculadas

---

## Canto — Campos Especiais

**`sugestao`** — canto sem cifra ainda, aparece separado na tela do dia sem checkbox de impressão e sem aparecer na busca da tela de impressão

**`rascunho`** — canto pendente de revisão, filtrável no admin

**`genericoTempos`** — array de tempos; canto aparece em todos os dias daquele tempo

**`exibirVisualizacao`** em Link — somente links de Vídeo; exibe player embed na tela do canto (máximo 1 por canto)

---

## MediaEmbed — Fontes Suportadas

| Fonte | Status |
|---|---|
| YouTube | ✅ embed nativo |
| Google Drive | ✅ `/preview` |
| SoundCloud | ✅ widget oficial |
| Spotify | ✅ embed oficial |
| Instagram | ⚠️ requer login do usuário |
| Facebook | ⚠️ pode precisar de App ID |

Uso: `<MediaEmbed :key="linkUrl" :url="linkUrl" />` — o `:key` força recriação ao trocar URL.

---

## Download de Áudio (`download-audio.post.ts`)

Usa `yt-dlp` para baixar áudio de vários sites. Para YouTube em servidores VPS (bloqueados por anti-bot), usa `data/youtube-cookies.txt` automaticamente se existir. Outros sites ignoram o cookie.

---

## Autenticação

- Cookie `auth_token` (httpOnly, 7 dias)
- `requireAuth(event)` em todas as rotas de escrita
- Criar usuário via `npm run create-user` ou `bash devops/create-user.sh`
- Sem CRUD de usuários nem recuperação de senha

---

## Docker

**Produção** (`docker-compose.yml`): 1 container, volume `./data:/app/data`

**Desenvolvimento** (`docker-compose.dev.yml`): projeto inteiro como volume, hot reload com `nuxt dev`

**Scripts devops:**
```bash
bash devops/start-dev.sh      # inicia dev + ajusta permissões
bash devops/start-prod.sh     # inicia prod com validações
bash devops/deploy.sh         # git pull + build no servidor
bash devops/stop.sh           # para dev ou prod
bash devops/logs.sh           # logs em tempo real
bash devops/create-user.sh    # cria usuário admin
bash devops/rebuild-dev.sh    # rebuild completo do dev
```

---

## Variáveis de Ambiente

```env
DATABASE_URL="file:/app/data/liturgy.db"
JWT_SECRET="chave-segura-aqui"
```

---

## Roadmap (não implementado)

- Transpose na tela do canto (já existe na impressão)
- Busca full-text de cantos
- Import de cantos via .docx
- Migração SQLite → MySQL (só trocar provider no Prisma)
- Calendário litúrgico A/B/C no mapeamento