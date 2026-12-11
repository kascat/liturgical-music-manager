# API — Rotas Administrativas

Todas sob `/api/admin/**`. **Toda rota de escrita exige `requireAuth(event)`**
(cookie `auth_token`).

> ⚠️ **Leituras não autenticadas**: `GET /api/admin/dias`, `GET /api/admin/dias/:id`,
> `GET /api/admin/dias/select`, `GET /api/admin/calendario`
> e `GET /api/admin/stats` **não** chamam `requireAuth`. Protegem a leitura:
> `GET /api/admin/backup`, `GET /api/admin/drive-config` e `GET /api/admin/configuracoes`.
> Recomenda-se proteger as demais.

## Dias litúrgicos

### `GET /api/admin/dias`
Lista dias com filtros opcionais: `tempo`, `semanaSlug`, `busca` (nome contains).
Ordena por nome asc. Retorna registros completos + `_count`
(`conteudos` = itens de `DiaConteudo`, `cantos` = `CantoDia`, `calendario` = datas).

### `POST /api/admin/dias` (auth)
Body: `{ nome, nomeLiturgicoCurto?, semanaSlug?, diaSemana?, tempo?, dataFixa?, slug?, tipo?, regra?, ordemDestaque?, grau?, cor?, imagemUrl?, categorias?: string[] }`.
`grau` (`Solenidade`/`Festa`/`Memória`/`Memória facultativa`) e `cor` (`branco`/`vermelho`/
`verde`/`roxo`/`rosa`/`preto`/`dourado`) são opcionais. Cria dia. `semanaSlug` referencia
as semanas constantes (`constants/liturgia.ts`).

### `GET /api/admin/dias/:id`
Detalhe com `cantos` (com `canto.links`). 404 se não existir.

### `PUT /api/admin/dias/:id` (auth)
Body: mesmos campos do POST. Atualiza.

### `GET /api/admin/dias/:id/conteudos[?preview=1]` (auth)
Lista os itens de `DiaConteudo` do dia. Com `preview=1` retorna campos leves + `textoPreview`
(recorte de ~220 caracteres), sem o texto integral — usado no seletor do formulário de canto.
Sem `preview`, retorna os itens completos (edição da liturgia no formulário do dia).

### `POST /api/admin/dias/:id/conteudos` (auth)
Adiciona manualmente um item de liturgia (`DiaConteudo`) ao dia. Body com os mesmos campos
do PUT; `diaId`/`diaSlug` vêm do dia. `slot` padrão `extra`, `tipo` padrão = `slot`;
`ciclo`/`ferial` padrão `*`. 409 em conflito de chave única.

### `PUT /api/admin/dias/:id/conteudos/:conteudoId` (auth)
Edita um item da liturgia (`DiaConteudo`) do dia. Body com os campos do item (`slot`, `tipo`,
`ordem`, `opcao`, `variante`, `uso`, `forma`, `contextoTempo`, `ciclo`, `ferial`,
`referencia`, `titulo`, `refrao`, `texto`, `textoLatim`, `fonte`, `fonteId`, `observacao`).
Valida que o item pertence ao dia; 409 em conflito de chave única.

### `DELETE /api/admin/dias/:id` (auth)
Remove. Resposta: `{ ok: true }`.

### `GET /api/admin/dias/select?busca=&limit=&ids=`
Busca de dias para selects (sem auth). Retorna `[{ id, nome }]`; `limit` máx. 200
(default 50). `ids` (`1,2,3`) sempre volta no início (mantém selecionados visíveis).
A versão pública equivalente é `GET /api/dias/select`.

## Cantos (admin)

### `POST /api/admin/cantos` (auth)
Cria canto. Body:
```ts
{
  nome, artistas: string[], cifra?, fonteBiblica?, rascunho?, sugestao?, naoListar?,
  ritmo?, observacoes?, nota?,
  tempos?: string[], // DEPRECADO: usar genericoTempos
  momentos: string[],
  genericoTempos: string[],
  semanas: string[], // slugs das semanas constantes (ex.: ['tempo-comum-25'])
  // Dias: anos/paridades vazios (ou todos) = todos os anos
  dias?: Array<{ diaId: number, anos: string[], paridades: string[] }>,
  diasIds?: number[], // formato antigo (retrocompatível; anos/paridades = [])
  links?: Array<{ url, tipo, descricao?, exibirVisualizacao?, exibirPartitura? }>,
  // Vínculo com itens da liturgia importada (CantoConteudo → DiaConteudo)
  conteudos?: Array<{ diaConteudoId: number, observacao?: string }>
}
```
Arrays são persistidos via `JSON.stringify`. Relações criadas após o canto.
A `cifra` é **sanitizada** no servidor (`sanitizarCifra`): só é permitido negrito
(`<strong>`), normalizado para "texto puro + `<strong>`"; HTML/atributos/scripts são
removidos. Resposta: canto com `links` e `dias` (com `dia`); `semanas` é o array JSON.

### `GET /api/admin/cantos/:id` (auth)
Retorna o canto completo **incluindo `nota`** (nota interna) e `conteudos` (com o
`diaConteudo` e o `dia`). A API pública `GET /api/cantos/:id` **não** expõe `nota`.

### `PUT /api/admin/cantos/:id` (auth)
Mesmo body do POST. Recria as relações: `deleteMany` + `createMany` de
`CantoDia`, `Link` e `CantoConteudo` (as semanas vão no campo JSON `Canto.semanas`).
Resposta: canto completo.

### `DELETE /api/admin/cantos/:id` (auth)
Remove o canto (cascata em links e relações N:N). Resposta: `{ ok: true }`.

### `POST /api/admin/cantos/:id/clonar` (auth)
Duplica o canto com **todos** os dados e vínculos (`Link`, `CantoDia` incluindo
`anos`/`paridades`, e `CantoConteudo`). O nome recebe o sufixo `" (Cópia)"`. Resposta:
`{ id }` do novo canto.

### `GET /api/admin/dias/:id`
Além do dia e dos `cantos`, retorna `conteudos` (itens de `DiaConteudo` do dia, campos
resumidos). Para o seletor do formulário de canto e para a edição da liturgia, use os
endpoints dedicados `GET/PUT /api/admin/dias/:id/conteudos`.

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

## Configurações globais

Modelo `Configuracao` (registro único `id=1`) no banco.

### `GET /api/admin/configuracoes` (auth)
Retorna `{ exibirLiturgiaDia, driveUrl, driveEmail }`. Na primeira leitura, migra os
valores antigos de `data/drive-config.json` para o banco, se existirem.

### `POST|PUT|PATCH /api/admin/configuracoes` (auth)
Body parcial: `{ exibirLiturgiaDia?, driveUrl?, driveEmail? }`. Faz upsert do registro 1 e
retorna o estado completo. `exibirLiturgiaDia=false` faz a tela `/dia` mostrar apenas o link
do Pocket Terço no bloco de liturgia.

### `GET /api/admin/drive-config` (auth, compatibilidade)
Retorna `{ driveUrl, email }` a partir do banco (mesmo registro de Configurações).

### `POST /api/admin/drive-config` (auth, compatibilidade)
Body: `{ driveUrl?, email? }`. Salva no banco (campos `driveUrl`/`driveEmail`) e preserva a
flag de liturgia. Nenhuma credencial/senha é armazenada. Resposta: `{ ok: true }`.
