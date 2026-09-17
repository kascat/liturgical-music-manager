# Plano: Encurtador de links das listas

**Status:** 📝 planejado (backlog — nada implementado).
**Área:** `/lista`, `pages/listas`, nova rota pública, modelo Prisma, API.
**Relacionado:** `lista-layout-transpose-e-aviso.md`, `docs/api/`.

---

## 1. Objetivo

Gerar um **link curto** para uma lista de cantos e, ao acessá-lo, **carregar a lista
completa** (a query atual de `/lista` pode ficar muito longa:
`?cantos=1,2,3&nome=...&modo=partitura&partituras=1:10,2:20`).

Ex.: `https://.../l/aB3xK9` → resolve para
`/lista?cantos=1,2,3&nome=...&modo=...&partituras=...`.

## 2. Comportamento desejado

- Botão **"Gerar link curto"** na `/lista` (ex.: ao lado de Compartilhar, em
  `ListaHeader`/`SalvarLista`), que cria um código para a lista atual.
- Ao **acessar** o link curto, o sistema carrega as informações completas — preferir
  **redirecionar (302)** para a URL completa de `/lista` (mantém tudo já implementado:
  abas, transpose, impressão, etc.).
- Código curto **único** e aleatório (base62, tamanho suficiente para evitar enumeração).
- Feedback via `useAppToast` + opção de copiar (reusar lógica de `compartilharLista`).

## 3. Modelo de dados (proposta)

Novo modelo (a confirmar):

```prisma
model LinkCurto {
  id        Int      @id @default(autoincrement())
  codigo    String   @unique
  query     String   // query string da lista (ou JSON com os parâmetros)
  expiraEm  DateTime?
  acessos   Int      @default(0)
  userId    Int?
  createdAt DateTime @default(now())

  @@index([codigo])
}
```

- `query` guarda os parâmetros completos (inclui `cantos`, `nome`, `modo`, `partituras`).
- Migration via `prisma migrate`.

## 4. Rotas (proposta)

- `POST /api/links-curtos` → cria o código para a query enviada; retorna `{ codigo, url }`.
- `GET /l/:codigo` (página) → busca o código e **redireciona** para `/lista?<query>`.
- `GET /api/links-curtos/:codigo` (opcional) → resolve/consulta (ex.: preview).
- (Opcional) contagem de acessos no redirect.

## 5. Decisões ❓

- **Reutilizar `ListaCantos` (listas salvas) em vez de uma tabela nova?** Uma lista salva
  já tem `id`; um link curto poderia ser `/l/:id`. Prós: sem tabela nova. Contras: só
  funciona para listas salvas (e as listas públicas já existem), e o link curto exporia o
  id sequencial (enumerável). Avaliar.
- **Autenticação para criar**: só logado (como `SalvarLista`) ou público?
- **Expiração / limite de acessos**: opcional; decidir política.
- **Formato da URL**: usar prefixo `/l/` para evitar colisão com rotas existentes
  (`/lista`, `/listas`, `/canto`, ...).
- **Redirect 301 vs 302**: 302 (evita cache agressivo em links que podem mudar).
- **Persistir transpose/preferFlats** por canto? Hoje não vão para a URL; se forem, o
  short link deve carregá-los também.
- **Dados órfãos**: cantos removidos fazem o link abrir com menos cantos (comportamento
  atual da `/lista`) — aceitável.

## 6. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Colisão de rotas | Prefixo dedicado `/l/:codigo`. |
| Enumeração/abuso | Código longo (ex.: 6–8 chars base62) + rate limit no `POST`. |
| Links quebrados | Mesmo comportamento da `/lista` atual (ignora ids inexistentes). |
| Crescimento da tabela | Expiração opcional e/ou limpeza de códigos antigos. |

## 7. Documentação a atualizar

- `docs/frontend.md` (`/lista` e nova rota `/l/:codigo`).
- `docs/banco-de-dados.md` (modelo `LinkCurto`, se criado).
- `docs/api/` (rotas de criação/resolução).
- `docs/estado-atual.md` e `docs/plans/roadmap.md` ao concluir.
