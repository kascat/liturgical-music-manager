# API — Rotas Públicas

Rotas de leitura (e login). Não exigem `requireAuth`, exceto onde indicado.

## Auth

### `POST /api/auth/login`
Body: `{ email, password }`.
- Valida presença; 401 se credenciais inválidas.
- Define cookie `auth_token` (httpOnly, 7 dias).
- Resposta: `{ ok: true, user: { id, name, email } }`.

### `POST /api/auth/logout`
Limpa o cookie `auth_token`. Resposta: `{ ok: true }`.

### `GET /api/auth/me`
Retorna `null` se não autenticado, ou `{ id, name, email }` do usuário.

## Cantos

### `GET /api/cantos`
Listagem pública com filtros e paginação.
Query params:
- `busca` — nome, artistas (JSON), fonteBiblica. **Acento-insensível** (normaliza em
  memória, ex.: `amem` encontra `Amém`).
- `rascunho` (`true|false`) — filtro administrativo; **não** deve ser usado por telas públicas.
- `sugestao` (`true|false`) — front **“Sem cifra (SC)”**; a busca pública não o usa como filtro.
- `naoListar` (`true|false`) — as telas públicas enviam `false`.
- `diaIds` (`1,2,3`) — filtro por **um ou vários** dias litúrgicos (relação `CantoDia`,
  **OR** entre os ids). `diaId` continua aceito por compatibilidade.
- `semana` — slug da semana (`constants/liturgia.ts`). Inclui cantos com vínculo direto
  (`Canto.semanas`) **e** cantos ligados a um dia daquela semana (`DiasLiturgicos.semanaSlug`).
- `tempo` — filtro expandido: inclui cantos com `genericoTempos` (ou `tempos` legado) do
  tempo **e** cantos vinculados a qualquer semana do tempo (`Canto.semanas`) **e** cantos
  ligados a dias litúrgicos cujo `DiasLiturgicos.tempo` é o tempo selecionado. Assim,
  santos/celebrações com `tempo` nulo **não** entram só por caírem naquele período.
  (`semana_santa` mapeia as férias `quaresma-6` + Domingo de Ramos.)
- `momento` — `momentos` (JSON contains token).
- `pagina` (default 1), `porPagina` (default 20, máx. 100).

Resposta: `{ cantos[], total, pagina, porPagina, totalPaginas }`.
`cantos` retorna `id, nome, artistas, fonteBiblica, momentos, genericoTempos, tempos,
semanas, createdAt, rascunho, sugestao, naoListar`, `dias[]` (`anos`, `paridades` e
`dia { id, nome, slug, tempo, semanaSlug, nomeLiturgicoCurto }`) e `conteudos[]`
(`observacao` + `diaConteudo { id, diaId, diaSlug, slot, titulo, variante, ciclo, ferial,
opcao, dia { id, nome } }`).
A rota **não** filtra `naoListar` por padrão (o admin vê tudo); telas públicas passam
`naoListar=false`.

### `GET /api/dias/select?busca=&limit=&ids=`
Versão pública do select de dias (busca sem acento, retorna `[{ id, nome }]`). `ids`
(`1,2,3`) força os selecionados a aparecerem; `limit` máx. 200 (default 50). Usada pelo
filtro multi-seleção das telas de cantos.

### `GET /api/cantos/:id`
Detalhe do canto com `links`, `dias` (`diaId`, `anos`, `paridades`, `dia { id, nome, slug,
tempo, semanaSlug }`), `semanas` (JSON-string de slugs), `genericoTempos`, `momentos`,
`createdAt` e `conteudos` (vínculo com o conteúdo litúrgico: `diaConteudoId`, `observacao`
e `diaConteudo { id, diaId, diaSlug, slot, titulo, variante, ciclo, ferial, opcao,
referencia, dia { id, nome } }`). Inclui `naoListar`; **não** inclui `nota` (interna).
**Acesso direto funciona mesmo para cantos com `naoListar=true`.**
404 se não existir.

### `GET /api/cantos/artistas?q=&limit=`
Extrai artistas únicos de todos os cantos (JSON parse tolerante), filtra por `q`
**sem acento/caixa** (`normalizarTexto`), ordena e limita (default 20, máx. 50).
Usado pelo autocomplete do formulário de canto.

### `POST /api/cantos/download-audio`
Body: `{ url }`. Usa `yt-dlp` (binário do container) para baixar MP3 (bestaudio,
128K, máx 50MB, timeout 2min). Normaliza shorts do YouTube. Stream do arquivo com
`Content-Type: audio/mpeg`. 500 com `statusMessage` em erro.

### `POST /api/cantos/exportar-docx`
Body:
```ts
{
  cantos: Array<{ id, nome, artistas, cifra, fonteBiblica, ritmo, momentos, links? }>,
  opcoes: { cifra, ritmo, momento, artista, fonteBiblica, links },
  cifrasEditadas?: Record<number, string>, // HTML do editor contenteditable
  nome?: string
}
```
Gera `.docx` (lib `docx`): título, metadados opcionais, cifra (preservando negrito
multi-linha do HTML) ou fallback a partir de `canto.cifra` (também interpretando
`<strong>`). `Content-Disposition` com nome sanitizado.

## Tela do dia

### `GET /api/dia/cantos?data=YYYY-MM-DD`
Rota otimizada da tela do dia.
- Garante o ano gerado (lazy).
- `obterQueryDiaLiturgico*` para `tempo`.
- Busca os dias litúrgicos da data + cantos do dia e das semanas + cantos genéricos do tempo.
- **Filtro de visibilidade**: todas as fontes ignoram `Canto.naoListar = true`. O
  `rascunho` (Pendente) **não** é mais considerado.
- **Filtro por ano/paridade** (só vínculos `CantoDia`, prioridade 0):
  `CantoDia.anos` (A/B/C) e `CantoDia.paridades` (Par/Ímpar). Vazio ou todos = passa;
  caso contrário, o valor precisa conter o ano litúrgico / a paridade da data. As duas
  dimensões são aplicadas em **AND**.
- Agrupa por momento com prioridade: **0 = dia/conteúdo**, **1 = Comum**, **2 = semana**,
  **3 = genérico do tempo**.
- Cantos ligados a `CantoConteudo` só entram se o **ciclo** (A/B/C ou `*`) e o **ferial**
  (I/II ou `*`) do item baterem com a data.
- Ordena grupos pela ordem de `MOMENTOS` (constantes).
- **Tags de origem**: canto do dia mostra o nome do dia e, quando houver restrição,
  `" - Ano: ..."` (ex.: `Domingo da Páscoa - Ano: A, C`; `Segunda-feira ... - Ano: Par`).
- Cada item de `canto` inclui apenas links de mídia (`Audio`/`Video`) para o botão **Ouvir**.
- **Regra de Glória/Creio** (`server/utils/regras-cantos-dia.ts`): para cantos de **semana** e
  **genéricos** (prioridade > 0), o momento só entra na lista se o dia permitir — Glória em
  domingos fora do Advento/Quaresma, festas e solenidades; Creio em domingos e solenidades
  (exceções: Oitava da Páscoa, Quinta-feira Santa, Sábado Santo/Vigília, Oitava do Natal).
  Cantos **vinculados ao dia** (`CantoDia`, prioridade 0) são exceção e sempre entram.

Resposta:
```ts
{ data, tempo, dias: [{ id, nome, imagemUrl, ordemDestaque, diaSemana, grau, cor }], grupos: [{ nome, cantos: [{ canto, prioridade, tags[] }] }] }
// `canto` inclui `links` (somente Audio/Video) para o modal Ouvir
```
`dias` traz apenas os campos usados pela tela; os demais (cantos do dia/semana, semana, dataFixa)
são usados só no servidor para montar `grupos`.

### `GET /api/dia/conteudo?data=YYYY-MM-DD[&dia=slug][&usarComum=slug][&variante=missal|gradual|gradual_simplex]`
Liturgia do dia (conteúdo do BD `DiaConteudo`).
- Garante o ano gerado (lazy) e resolve os dias da data em `Calendario`.
- **Sem `dia`** = **modo “dia” (Missa do dia)**: antífonas/orações do dia de maior
  prioridade + leituras/salmo/ aclamação/evangelho da féria quando o principal é uma
  **memória obrigatória** e há uma féria na mesma data (ex.: Santo André em 24/11). Em
  solenidade/festa/domingo, tudo vem do principal.
- **Com `dia`** = **modo “próprio”**: mostra **somente** a liturgia daquele dia (próprio +
  Comum + herança féria→domingo), **sem** misturar com o principal.
- Regras: **próprio do dia > Comum (`categorias`) > herança féria→domingo** (só antífonas/orações).
- `usarComum` troca o Comum padrão (validado contra `categorias`).
- Filtra `ciclo` (A/B/C), `ferial` (I/II) e `contextoTempo` (ex.: pascal) da data.
- Ordena por `slot` (inclui Vigília Pascal: 7 leituras/salmos/orações, Epístola, Evangelho e extras).
- **Não** retorna mídia (`video`/`melodia`/`partitura`); isso é do cadastro de cantos.
- Itens mesclados trazem `origem` (`proprio|comum|domingo|ferial|principal|ad_libitum`) e
  `fonte_reaproveitada_slug`; textos de Comum têm `(Nome)`/`(N.)` substituídos.
- `modo` indica `dia` (Missa do dia) ou `proprio` (dia escolhido); `mistura` traz
  `{ leiturasSlug, leiturasNome }` quando as leituras vêm da féria.
- No modo `proprio` **não** há preenchimento pelo dia principal: cada dia mostra só a sua
  liturgia (própria/Comum). No modo `dia`, a mistura é explícita (`origem='ferial'` para as
  leituras da féria), sem duplicar itens do principal.
- `dias[].itens` é a contagem de `DiaConteudo` do dia (a UI usa para não oferecer dia vazio).
- `dimensoes.ciclo`/`dimensoes.ferial` indicam se o dia realmente varia em A/B/C e/ou
  Par/Ímpar (para a UI exibir só o badge cabível).
- `config.exibirLiturgiaDia` reflete a flag global de **Configurações**. Quando `false`, a
  tela `/dia` mostra apenas o link do Pocket Terço no bloco de liturgia.

Resposta:
```ts
{
  data, ciclo, ferial, tempo, modo, diaPrincipal, principal, principalNome,
  mistura: null | { leiturasSlug, leiturasNome },
  dimensoes: { ciclo: boolean, ferial: boolean },
  config: { exibirLiturgiaDia: boolean },
  dias: [{ slug, nome, tipo, ordemDestaque, cor, categorias, comumPadrao, nomeCurto, itens }],
  mesclado: [{ slot, tipo, ordem, opcao, variante, uso, forma, contextoTempo, ciclo, ferial,
               referencia, titulo, refrao, texto, textoLatim, fonte,
               diaSlug, diaNome, origem, fonte_reaproveitada_slug }],
  alternativas: { outrosComuns: string[], adLibitum: [] }
}
```

## Calendário

### `GET /api/calendario/proximos?inicio=YYYY-MM-DD&fim=YYYY-MM-DD`
Intervalo fechado de dias (usado no card **Acesso rápido** da home).
- `inicio`/`fim` (obrigatórios no modo intervalo): limites inclusivos; se vierem invertidos,
  são normalizados. Limite de segurança: 31 dias.
- Modo legado: `?data=YYYY-MM-DD&dias=3` retorna uma janela simétrica ao redor da data
  (`dias` default 3, máx. 14).
- Garante o calendário dos anos envolvidos (lazy).
- Retorna `{ centro, inicio, fim, dias: [{ data, tempo, isDomingo, dias: [{ nome, cor, grau, ordemDestaque }] }] }`.
  Em modo intervalo, `centro` é `null`.
- `dias` de cada data vem ordenado por `ordemDestaque` desc; o primeiro é o dia principal.
- `cor` é a **cor efetiva** do dia (`corEfetiva`), com fallback para a cor do tempo no frontend.

### `GET /api/calendario/mes?ano=2026&mes=3`
Dados do calendário mensal (home, `/calendario`, coluna lateral do dia).
Query: `ano` (obrigatório), `mes` 1–12 (obrigatório).
Resposta: `{ "YYYY-MM-DD": { tempo, isDomingo, dias: [...] } }` para cada dia do mês.
- `tempo`: tempo litúrgico (motor); `isDomingo`: se a data é domingo.
- `dias`: lista dos dias litúrgicos da data, **ordenada por prioridade** (`ordemDestaque`
  desc), cada um com `{ nome, cor, grau, ordemDestaque }`. `cor` é a **cor efetiva** do dia
  (memórias em Advento/Quaresma assumem a cor do tempo — `corEfetiva`); `null` quando não há
  cor definida (o front cai na cor do tempo). O primeiro item é o **dia principal**.
- Faz **uma única consulta** por mês (sem N+1).

## Destaques

### `GET /api/destaques/proximos`
Próximos 30 dias (offset UTC-3) com `ordemDestaque >= 40` (Memória, Festas,
Solenidades etc. — ver `constants/liturgia.ts`). Domingos "comuns" (sem festa/
solenidade própria) não são listados. Deduplica por diaLiturgicoId.
Retorna `[{ id, nome, data, imagemUrl }]`.

## Listas

### `GET /api/listas?publica=true`
Lista listas (com `user.name`), ordenadas por `updatedAt desc`.
Com `publica=true` retorna apenas públicas.

### `GET /api/listas/:id`
Detalhe de uma lista (com `user.name`). 404 se não existir.

### `POST /api/listas` (exige login)
Body: `{ nome, cantos (string ids), publica }`.
Valida nome e cantos. Cria lista com `userId` do token.

### `PUT /api/listas/:id` (exige login)
Body: `{ nome?, cantos?, publica? }`. Atualiza; `userId` não é alterado.

### `DELETE /api/listas/:id` (exige login)
Remove a lista. Resposta: `{ ok: true }`.

## Health

### `GET /api/health`
`{ status: 'ok', timestamp }`. Usado no healthcheck do Docker.

---

## Nota sobre o gerador lazy
A rota `GET /api/dia/cantos` chama o gerador do ano (`gerarCalendarioAno` do motor único)
quando `prisma.calendario.count({ where: { ano } }) === 0`. `GET /api/calendario/mes` não
gera — usa apenas `obterQueryDiaLiturgico` (e lê a `Calendario` se o ano já existir, para
marcar destaques). Ver `docs/calendario-liturgico.md`.
