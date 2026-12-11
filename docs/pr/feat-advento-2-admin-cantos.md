## Descrição

Esta entrega reúne a **importação/revisão da 2ª semana do Advento** e uma rodada de
melhorias de **curadoria, filtros e configuração** no admin e na busca pública.

### Liturgia e cantos — 2ª semana do Advento (2026-12-06…12)
- Liturgia de `adv-s2-dom` (ano B) e férias `adv-s2-seg`…`adv-s2-sab`, incluindo os dias
  paralelos **Santo Ambrósio**, **Imaculada**, **São João Diego**, **N. S. de Loreto**,
  **São Dâmaso I** e **N. S. de Guadalupe**.
- `adv-s2-sab` completado com o **Missal Romano (Brasil, 2023)** (p. 109) + extensão do
  domingo; **Loreto** e **Dâmaso** criados com **Coleta própria** (Missal p. 875) + Comum +
  leituras da féria; **Guadalupe** importada.
- Reimportação: **115 itens criados + 90 atualizados**; `liturgia:validar` 0 erros.
- Cantos: post `DgVDc4QFagS` + playlist `PLVOCtzagiCr8` (Leonardo Filgueira) → **115 itens**
  (73 criados + 42 enriquecidos; 109 com vídeo, 6 sem vídeo, 7 cifras); **4 duplicatas
  mescladas** (Eis que de longe, Maria do sonho, Ave Rainha, Salmo 147 B); `anos` dos salmos
  corrigido para **B** e aclamações para **A/B/C**.
- Fontes complementares: **gradualromano** (54 melodias/10 salmos + 1 salmo do sábado),
  **Hinário Católico** (partituras) e **Edições CNBB** (Drive de cadernos/áudios + playlist
  `PLA3udg3vLd08`); criados “Por ele esperem” (#679) e “Vem, Espírito Santo, Vem” (#680).
- HTML local do PT ampliado até **2026-12-12** (manifesto com **2.172** arquivos), nos dois
  espelhos. Regra local × online documentada em `INSTRUCOES.md` §2.1 e `FONTES-WEB.md`.
- Detalhes e pendências: `docs/plans/cadastro-automatico-cantos/dados/2026-advento-2/`
  (`revisao-vinculos.md`, `extracao.md`, `matches.md`, `decisao.final.json`).

### Admin/público — filtros, Configurações e vínculos de conteúdo
- **Filtros de cantos** (admin e busca pública): dia litúrgico em **multi-seleção** com busca
  remota; **tempo** expandido (genérico + semanas do tempo + dias do tempo, sem santos com
  `tempo` nulo); filtro de **semana litúrgica**; dropdown de dias **flutuante**.
- **Listas de cantos**: badges de dias, anos A/B/C, paridade, semanas, tempos e **conteúdos
  (`CantoConteudo`)**, além da data de cadastro (só admin).
- **Configurações** (`/admin/configuracoes`, abas Geral/Drive/Backup): flag
  `exibirLiturgiaDia` (desativada, `/dia` mostra só o link do Pocket Terço); Drive movido de
  `data/drive-config.json` para o banco (`Configuracao`); backup/restore na mesma tela;
  `/admin/backup` e `/admin/drive` redirecionam.
- **Dias litúrgicos**: lista em **linhas multi-linha** (nome/nome curto/slug, badges, regra,
  Comuns e `_count` de liturgia/cantos/datas); formulário com **todos os campos**
  (`nomeLiturgicoCurto`, `categorias`), **Liturgia vinculada** com edição **e criação** de
  itens de `DiaConteudo`, `slot`/`tipo`/`variante`/`uso`/`forma` em selects (constantes),
  `regra`/textos em **auto-grow**, e correção da regra **tempo × semana** (ambos preenchidos;
  o tempo é autopreenchido ao escolher a semana).
- **Formulário do canto**: `CantoConteudo` exibido/editável (adicionar, editar e remover);
  `ConteudoPicker` com título/referência/prévia do texto (sem carregar o texto integral no
  seletor); observação/nota e observação do vínculo em `AutoGrowTextarea`.

### Deploy/build
- `.dockerignore` para reduzir o contexto (exclui `data/`, `docs/`, `node_modules`, `.nuxt`,
  `.output`, `.git`, `.env`), evitando copiar ~600 MB de fontes/dados no build.
- `NODE_OPTIONS=--max-old-space-size=2048` no `RUN npm run build`; o heap default (~512 MB)
  causava `Reached heap limit` no Nitro em produção. O swap de 2 GB cobre esse build; se o
  host tiver RAM muito baixa, aumentar o swap ou ajustar o valor.

### Banco/migração
- Migration `20261204120000_add_configuracoes` (tabela `Configuracao`, registro único).
- `GET /api/admin/dias` passou a retornar `_count`; novos endpoints
  `GET/POST/PUT /api/admin/dias/:id/conteudos[/:conteudoId]` (preview sem texto integral).
- O `data/liturgy.db` e `data/liturgia/conteudo` são **gitignored**; a migration roda no
  deploy/entrypoint.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [x] `fix` — correção de bug (regra tempo×semana, anos dos salmos, imports)
- [x] `refactor` — refatoração sem mudança de comportamento (listas/formulários)
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [x] `chore` — build, dependências, configuração (migration)

## Áreas afetadas

- **Banco/Prisma:** `prisma/schema.prisma` (model `Configuracao`), migration
  `20261204120000_add_configuracoes`.
- **API:** `server/api/cantos/index.ts`, `server/api/cantos/[id].ts`,
  `server/api/admin/cantos/*`, `server/api/admin/dias/*` (incl. `conteudos`),
  `server/api/admin/configuracoes.ts`, `server/api/admin/drive-config.ts`,
  `server/api/dias/select.get.ts`, `server/api/dia/conteudo.get.ts`,
  `server/utils/configuracoes.ts`, `server/utils/dias-select.ts`.
- **Frontend:** `pages/admin/cantos/index.vue`, `pages/admin/cantos/[id].vue`,
  `pages/cantos/index.vue`, `pages/canto/[id].vue`, `pages/admin/dias/index.vue`,
  `pages/admin/configuracoes/index.vue`, redirects de `backup`/`drive`, `pages/dia/[data].vue`,
  `layouts/admin.vue`, `constants/liturgia.ts` e componentes (`RemoteMultiSelect`,
  `CantoVinculos`, `ConteudoPicker`, `DiaConteudoEditor`, `AutoGrowTextarea`, `AdminBackupPanel`).
- **Conteúdo/fontes:** `docs/liturgia/conteudo/*` (2ª semana, PENDENCIAS #36, INSTRUCOES),
  `docs/liturgia/curadoria-multifonte/*`, `docs/plans/cadastro-automatico-cantos/*`,
  `docs/pr/*`.
- **Dados de trabalho (gitignored):** `data/liturgia/conteudo/*` e `data/liturgy.db`.

## Como testar

1. **Build e testes**
   - `docker exec liturgical-music-dev npm run build`
   - `docker exec liturgical-music-dev npm run test:liturgical`
   - `docker exec liturgical-music-dev npm run test:regras-cantos`
   - `docker exec liturgical-music-dev npm run test:liturgia-conteudo`
   - `docker exec liturgical-music-dev npm run liturgia:validar -- --dir=data/liturgia/conteudo`
2. **Liturgia da 2ª semana**
   - `GET /api/dia/conteudo?data=2026-12-06` (domingo B), `2026-12-08` (Imaculada),
     `2026-12-10` (Loreto), `2026-12-11` (Dâmaso), `2026-12-12` (Guadalupe).
   - `GET /api/dia/cantos?data=2026-12-06` deve trazer os cantos do domingo/salmo B.
3. **Filtros**
   - `/admin/cantos`: dia multi-seleção, tempo (Advento), semana (2ª do Advento), badges/date.
   - `/cantos`: os mesmos filtros (sem Pendentes/SC/NL) e badges, sem data.
   - `GET /api/cantos?tempo=advento`, `?semana=advento-2`, `?diaIds=...`; conferir que santos
     com `tempo` nulo não entram só por caírem no Advento.
4. **Configurações**
   - `/admin/configuracoes`: alternar `exibirLiturgiaDia`; conferir `/dia/2026-12-06` (com a
     flag desligada, só o link do Pocket Terço).
   - Aba Drive (valores no BD) e Backup (download/upload `.db`).
5. **Dias e conteúdo**
   - `/admin/dias`: lista multi-linha com contagens; abrir “Domingo da 2ª Semana do Advento”;
     conferir `tempo` e `semana` preenchidos, editar/adicionar um item de “Liturgia vinculada”.
   - `/admin/cantos/192`: seção “Conteúdo litúrgico” (adicionar/editar/remover e auto-grow).

## Checklist

- [x] Validei localmente (`npm run build` + testes e `liturgia:validar`)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff (`data/`, `.db` e `.env` ficam fora do git)
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

— (sem issues abertas vinculadas)
