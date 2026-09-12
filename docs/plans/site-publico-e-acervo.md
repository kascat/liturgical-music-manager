# Plano: Site público (navegação, home, páginas) + Acervo de partituras

**Status:** 📝 parcial — menu público, home, calendário dedicado e busca pública ✅
concluídos; **Acervo (Google Drive)** e **Contato/Sobre** pendentes.
**Área:** layout público, novas páginas, schema Prisma, admin.
**Origem:** anotações do usuário (a detalhar/priorizar depois).

> Este documento é um **backlog** de ideias. Nada aqui foi implementado ainda.
> Itens marcados com **❓** são decisões em aberto que precisam ser confirmadas.

---

## 1. Acervo de partituras e documentos

### Objetivo
Criar uma página pública de **Acervo** para disponibilizar documentos variados de
cantos — principalmente **partituras** — reunindo tudo o que o usuário já tem e o que
for conseguindo na internet, de forma aberta e gratuita para o público.

### Requisitos
- Lista de documentos em **paginação** ou **scroll infinito** (carrega mais ao rolar).
  - **Não pode ficar pesada** ao rolar infinitamente (ver "Performance" abaixo).
- **Campo de busca no topo**, filtrando pelo **nome do arquivo** (via Drive API).
  - Obs.: o filtro `name contains` da Drive API **não** é acento-insensível como a busca do
    BD (`server/utils/text.ts`); se precisar, normalizar no backend sobre os itens retornados.
- **Admin**: **upload em massa** de vários arquivos, **lista com filtro** e **exclusão**,
  tudo na **pasta alvo** do Drive configurado.
- **❓ Álbuns completos** (arquivos com várias partituras/cifras no mesmo PDF):
  - Opção A: mesma tela do Acervo, com um indicador de "coletânea/álbum".
  - Opção B: tela/seção separada para álbuns completos.
- **Avisos na tela** (ver seção "Mensagens sugeridas"):
  - Convite para enviar/compartilhar partituras, com **e-mail de contato**.
  - Aviso de **direitos autorais** (notificação para remoção).

### Arquitetura — **Google Drive como armazenamento** (decidido)
- Os arquivos ficam **no Google Drive**, em uma **pasta específica do Drive configurado**.
  **Não** são armazenados no SQLite nem no disco do servidor (sem tabela no BD para os itens).
- O backend usa a **Google Drive API (v3)** para:
  - **Upload em massa** de vários arquivos para a pasta alvo;
  - **Listar** os arquivos da pasta, com **filtro por nome**;
  - **Excluir** arquivos.
- **Credenciais no `.env`** (ex.: service account ou OAuth) + **folder id** da pasta alvo
  configurável. A tela admin `/admin/drive` (hoje link + e-mail) pode ser complementada com
  essa configuração; o segredo **não** vai para o BD.
- **Estado atual**: `data/drive-config.json` guarda apenas `driveUrl` e `email` (sem
  credenciais) e **não** há SDK do Google instalado. Será preciso adicionar `googleapis`
  (ou usar a API REST via `fetch`) + credenciais no `.env`.
- Vantagens: não infla o `.db`; o backup continua sendo só o `.db` (os arquivos já vivem no
  Drive, com backup próprio do Google). Deixa de ser um problema a regra de ouro 9.
- **Decisões ❓**:
  - Autenticação: **service account** com a pasta compartilhada (mais simples para servidor)
    **ou** OAuth do dono da conta.
  - **Álbuns completos** (arquivos com várias partituras): mesma pasta (nome indicando
    "álbum") ou subpasta/indicador.
  - Formatos aceitos (PDF principal, imagens, docx?) e validação de tamanho/mime.

### Performance e filtro
- Listar **direto do Drive** (não no BD). Usar o filtro `q=name contains '...'` da Drive API
  para não trafegar tudo e filtrar pelo nome.
- Paginação/scroll infinito conforme `pageToken` da Drive API.
- Thumbnails/preview só sob demanda (`thumbnailLink`/link de visualização).
- Como a API do Drive tem quota/rate, avaliar **cache curto** da listagem no backend.

### Rotas propostas
- `GET /api/acervo?busca=&pageToken=` — lista arquivos da pasta do Drive (filtro por nome),
  passando pelo backend (não expõe credenciais).
- `GET /api/acervo/[id]` — metadados/visualização de um arquivo.
- `POST /api/admin/acervo/upload` — upload (individual ou **em massa**) para a pasta alvo.
- `DELETE /api/admin/acervo/[id]` — exclui arquivo do Drive.
- `GET /api/admin/acervo?busca=` — listagem no admin.
- Rotas `admin/**` com `requireAuth`.

### Frontend
- `pages/acervo/index.vue` — busca no topo + lista (scroll infinito/paginação) carregada do
  Drive via backend; avisos de direitos autorais/contato.
- Tela admin `pages/admin/acervo/index.vue` — **upload em massa**, lista com **filtro** e
  **exclusão**.
- Componente de scroll infinito reutilizável (IntersectionObserver), com sentinela.

### Mensagens sugeridas (rascunho — revisar)

**Aviso de direitos autorais / remoção**
> **Sobre direitos autorais**
> Todos os documentos disponíveis neste acervo foram obtidos de forma **aberta na
> internet**, reunidos com finalidade de estudo, ensaio e uso litúrgico, **sem fins
> comerciais**. Ainda assim, se você é titular de direitos autorais e identificou aqui
> algum arquivo que não deveria estar disponível, escreva para **[e-mail]** informando
> o **link/nome do documento** e o motivo. O conteúdo será analisado e **removido o
> mais breve possível** após o recebimento da mensagem. Do mesmo modo, se algum material
> seu estiver aqui sem a devida atribuição, entre em contato para que possamos corrigir
> ou removê-lo.

**Convite para compartilhar partituras**
> **Tem partituras para compartilhar?**
> Este acervo cresce com a ajuda da comunidade. Se você tem partituras, cifras ou outros
> documentos de cantos litúrgicos e quer disponibilizá-los gratuitamente, envie para
> **[e-mail]** com uma breve descrição (nome, autor/arranjador e, se possível, a fonte).
> Todo material recebido será publicado com o objetivo de ajudar quem prepara a liturgia.

**Aviso curto (banner/rodapé da página)**
> Material de uso litúrgico, reunido de fontes abertas na internet e disponibilizado sem
> fins comerciais. Encontrou algo indevido ou quer contribuir? Fale com **[e-mail]**.

---

## 2. Navegação do topo público (`layouts/default.vue`)

- Deixar o menu superior **mais fino**, com **fonte um pouco menor**, proporcional ao
  layout do admin (referência: `.admin-topbar`, altura ~56px).
- **Ícone + nome do site** à **esquerda**.
- Itens de navegação **expansivos** (dropdown / submenu) à **direita**, porque em breve
  haverá novas páginas e tudo lado a lado não caberá.
- Trocar o botão **"Admin"** por **"Entrar"** com **ícone de usuário**
  (ex.: `mdi:account-circle-outline` / `mdi:login`), alinhado à direita junto aos menus.
- **Responsividade**: no mobile, prever menu colapsado (hamburger/drawer) — o admin já
  tem esse padrão e pode servir de referência.
- Prováveis itens: Início, Calendário, Buscar cantos, Acervo, Listas, Sobre/Contato.

---

## 3. Tela inicial (`pages/index.vue`)

- Adicionar **mais conteúdo**:
  - Explicação breve do site e do que pode ser encontrado nele.
  - Como **gerar listas de cantos** para uma missa (mini tutorial/resumo).
- Criar uma **seção/botão com texto breve explicativo** que leve à tela dedicada do
  calendário (CTA "Ver calendário litúrgico").
- Seção **"Próximos dias"** (destaques):
  - Aplicar **colunas dinâmicas** conforme a largura: ex. **2 colunas** em telas maiores
    e **1 coluna** no mobile.
  - **Aumentar a imagem** de cada item (aproximadamente **o dobro** do tamanho atual).
- **Coluna lateral direita** (estilo blog), após o conteúdo principal, com itens e
  informações variadas, para organizar visualmente quando a home tiver muitos itens.
  - **❓** Definir conteúdo (destaques, últimos cantos, links úteis, avisos, etc.).

---

## 4. Calendário em tela dedicada

- Mover o calendário (hoje na home) para uma **tela própria** (ex.: `/calendario`).
- A home passa a ter apenas um **resumo/CTA** apontando para essa tela.

---

## 5. Busca pública de cantos

- Criar uma **tela pública de busca de cantos**, similar à tela de cantos do admin,
  porém **sem ações administrativas**.
- Reaproveitar a busca **acento-insensível** já existente (`GET /api/cantos`) e os
  filtros (dia, tempo, momento), com paginação.

---

## 6. Página Contato + Sobre (conteúdo editável)

- Criar página pública **Contato + Sobre**.
- Conteúdo **editável pelo admin**.
- Nova tabela de **informações gerais do site** (chave/valor ou `type`/`value`) para
  configurações e textos dinâmicos.
  - **Migrar** as informações da tela do **Drive** (link + e-mail) que hoje **não são
    salvas no BD** para essa tabela.
  - O **e-mail de contato** usado nos avisos do Acervo pode vir daqui.
- Rascunho de modelo:
  ```
  model SiteInfo {
    id    Int    @id @default(autoincrement())
    chave String @unique   // ex.: contato_email, drive_url, sobre_texto
    valor String?          // JSON-string quando necessário
    tipo  String?          // ex.: contato | geral | social
  }
  ```

---

## 7. Notas transversais / decisões abertas

- **Regra de ouro 9 (backup)**: definir estratégia de armazenamento do Acervo antes de
  implementar (BLOB no SQLite vs. pasta + zip no backup).
- Atualizar `docs/` (frontend, banco-de-dados, api) e o `AGENTS.md` ao implementar.
- Avaliar impacto no **PWA**/mobile-first ao criar novas páginas.

---

## Ordem sugerida (a validar)

1. Infos gerais do site (`SiteInfo`) + migrar Drive → base para textos/e-mail.
2. Navegação do topo público (expansível) — habilita as novas páginas.
3. Página Contato + Sobre.
4. Busca pública de cantos.
5. Calendário em tela dedicada + reformulação da home.
6. Acervo de partituras (maior esforço: storage, upload, scroll infinito, avisos).
