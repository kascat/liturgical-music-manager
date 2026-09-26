# API — Rotas Administrativas

Todas sob `/api/admin/**`. **Toda rota de escrita exige `requireAuth(event)`**
(cookie `auth_token`).

> ⚠️ **Leituras não autenticadas**: `GET /api/admin/dias`, `GET /api/admin/dias/:id`,
> `GET /api/admin/dias/select`, `GET /api/admin/semanas`, `GET /api/admin/calendario`
> e `GET /api/admin/stats` **não** chamam `requireAuth`. Apenas `GET /api/admin/backup`
> e `GET /api/admin/drive-config` protegem a leitura. Recomenda-se proteger as demais.

## Dias litúrgicos

### `GET /api/admin/dias`
Lista dias com filtros opcionais: `tempo`, `semanaId`, `busca` (nome contains).
Ordena por nome asc. Retorna registros completos.

### `POST /api/admin/dias` (auth)
Body: `{ nome, semanaId?, diaSemana?, tempo?, dataFixa?, slug?, tipo?, regra?, ordemDestaque?, grau?, cor?, imagemUrl? }`.
`grau` (`Solenidade`/`Festa`/`Memória`/`Memória facultativa`) e `cor` (`branco`/`vermelho`/
`verde`/`roxo`/`rosa`/`preto`/`dourado`) são opcionais. Cria dia (relação `semana` incluída
na resposta).

### `GET /api/admin/dias/:id`
Detalhe com `semana`, `cantos` (com `canto.links`). 404 se não existir.

### `PUT /api/admin/dias/:id` (auth)
Body: mesmos campos do POST. Atualiza (com `semana` incluída).

### `DELETE /api/admin/dias/:id` (auth)
Remove. Resposta: `{ ok: true }`.

### `GET /api/admin/dias/select?busca=&limit=`
Busca de dias para selects (sem auth). Retorna `[{ id, nome }]`, `limit` máx. 100 (default 20).

## Semanas litúrgicas

### `GET /api/admin/semanas?tempo=`
Lista semanas (filtro opcional por tempo), ordenadas por `tempo` + `numero`.

### `POST /api/admin/semanas` (auth)
Body: `{ nome, numero?, tempo }`. Cria semana.

## Cantos (admin)

### `POST /api/admin/cantos` (auth)
Cria canto. Body:
```ts
{
  nome, artistas: string[], cifra?, fonteBiblica?, rascunho?, sugestao?,
  ritmo?, observacoes?, tempos: string[], momentos: string[],
  genericoTempos: string[],
  // Dias: anos vazio = todos os anos (A/B/C)
  dias?: Array<{ diaId: number, anos: string[] }>,
  diasIds?: number[], // formato antigo (retrocompatível; anos = [])
  semanasIds?: number[],
  links?: Array<{ url, tipo, descricao?, exibirVisualizacao?, exibirPartitura? }>
}
```
Arrays são persistidos via `JSON.stringify`. Relações criadas após o canto.
A `cifra` é **sanitizada** no servidor (`sanitizarCifra`): só é permitido negrito
(`<strong>`), normalizado para "texto puro + `<strong>`"; HTML/atributos/scripts são
removidos. Resposta: canto com `links`, `dias` (com `dia`), `semanas` (com `semana`).

### `PUT /api/admin/cantos/:id` (auth)
Mesmo body do POST. Recria as relações: `deleteMany` + `createMany` de
`CantoDia`, `CantoSemana` e `Link`. Resposta: canto completo.

### `DELETE /api/admin/cantos/:id` (auth)
Remove o canto (cascata em links e relações N:N). Resposta: `{ ok: true }`.

## Destaques (ordemDestaque)

> Nota: a página admin de destaques foi removida; esta rota persiste no código mas
> não é consumida por nenhuma página atual. `ordemDestaque` é editada via form de dias.

### `PUT /api/admin/destaques` (auth)
Body: `{ ordem: Array<{ id, ordemDestaque }> }`. Atualiza em lote. Resposta: `{ ok: true }`.

### `POST /api/admin/destaques` (auth)
Body: `{ id }`. Define `ordemDestaque = 1`.

### `DELETE /api/admin/destaques` (auth)
Body: `{ id }`. Define `ordemDestaque = 0`.

## Calendário (tabela `Calendario`)

### `GET /api/admin/calendario?ano=`
Lista entradas do ano (com nome do dia litúrgico), ordenadas por data asc.

### `POST /api/admin/calendario` (auth)
Body: `{ data (YYYY-MM-DD), ano, diaLiturgicoId }`. Valida formato/ints. Cria entrada.

### `PUT /api/admin/calendario/:id` (auth)
Body: `{ data?, ano?, diaLiturgicoId? }`. Atualiza parcial.

### `DELETE /api/admin/calendario/:id` (auth)
Remove entrada. Resposta: `{ ok: true }`.

### `POST /api/admin/calendario/reset` (auth)
Body opcional: `{ ano?: number }`. Apaga registros do ano (ou todos se sem `ano`).
Resposta: `{ ok: true, deleted }`. Usado para **regenerar** o ano após mudança no algoritmo.

## Stats

### `GET /api/admin/stats`
`{ totalCantos, rascunhos, totalDias, destaques }` (contagens).

## Backup / restore

### `GET /api/admin/backup` (auth)
Baixa `data/liturgy.db` como `liturgy-backup-YYYY-MM-DD.db`
(`Content-Type: application/octet-stream`). 404 se o arquivo não existir.

### `POST /api/admin/restore` (auth)
Multipart com campo `db` (arquivo). Valida header "SQLite format 3".
Antes de substituir, copia `liturgy.db.bak`. Resposta: `{ ok: true, message }`.

## Google Drive config

### `GET /api/admin/drive-config` (auth)
Retorna JSON de `data/drive-config.json` (ou `null` se não existir/malformado).

### `POST /api/admin/drive-config` (auth)
Body: `{ driveUrl?, email? }`. Grava `data/drive-config.json` (cria `data/` se
necessário). Apenas link do Drive e e-mail do dono são persistidos — **nenhuma
credencial/senha é armazenada**. Resposta: `{ ok: true }`.
