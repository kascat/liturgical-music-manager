## Descrição

Esta entrega consolida a importação de **liturgia** e **cantos** do projeto, com o **Missal Romano (Brasil, 2023)** como fonte local de verdade, e melhora o fluxo de curadoria/validação no admin.

Principais mudanças:
- **Missal Romano (pt-BR)** movido para as fontes locais e documentado (PDF/texto ignorados no git); usado como verdade para antífonas/orações/Comuns/rubricas/precedência — sem leituras (essas seguem no PT/Lecionário).
- **Liturgia da 1ª semana do Advento** (domingo A/B/C + férias; férias com conjunto único válido para Par/Ímpar) e **dias paralelos** (Santo André, S. Francisco Xavier, S. João Damasceno, S. Nicolau, S. Ambrósio, Imaculada, S. João Diego).
- Correção de **variação de ciclo** da segunda-feira da 1ª semana (A = Is 4,2-6; B/C = Is 2,1-5).
- **Comuns (7) refeitos** a partir do Missal; coletas próprias adicionadas; **Precedência da Imaculada** (8/12 vence domingo); **Ascensão** com 2ª leitura A/C e B corrigidas; **São José** importado.
- **Cantos:** importação do post do 1º Domingo do Advento (Instagram + YouTube), do **gradualromano.com.br** (antífonas) e dos **salmos do PT**; vínculos multi-dia (Ascensão A/B, São José, FX); letras/cifras e créditos preservados.
- **Revisão de textos das 3 últimas importações (2026-12-03):** corrigida a contaminação por seção vizinha nos 5 arquivos da 34ª semana (refrão do salmo, `(R.)`/“Refrão”/“Ou:”, cabeçalhos `EVANGELHO 561/635`, aclamação colada), sincronizados os canônicos que estavam atrás do work, adicionadas as variantes ferais que faltavam na 33ª (`tc-s33-qui` II, `tc-s33-sex` I) e completadas referências de salmo. Reimportado e validado.
- **Fonte PT:** HTML local ampliado de 2026-11-18 até **2026-12-05** (datas atuais buscadas no site e salvas localmente); manifesto/documentação atualizados com a regra “local para o passado, online + salvar para datas novas”.
- **Cantos do Advento revisados:** 119 itens, Velas/Final liberados, `#517` corrigido; 7 sem vídeo seguem sinalizados.
- **Novo campo `Canto.nota`** (nota interna IA/Admin) separado de `observacoes` (usuário final); migração das notas técnicas dos 2 últimos posts/listas.
- **Admin:** filtros **Pendentes**, **Sem cifra (SC)** e **Não listado (NL)**; coluna Status com **Ok/P/SC/NL**; `sugestao` passa a significar **“Sem cifra”** no front (campo interno inalterado).
- **Liberação por vínculo certo:** antífonas/salmos/evangelho confirmados saem de `naoListar` e permanecem `rascunho` (pendente para outras validações).
- Documentação atualizada: `AGENTS.md`, `docs/banco-de-dados.md`, `docs/frontend.md`, `docs/api/`, `docs/plans/cadastro-automatico-cantos/PROCESSO.md`, skill de importação, `docs/estado-atual.md`, `PENDENCIAS.md`, fontes e planos.

## Tipo de mudança

- [x] `feat` — nova funcionalidade
- [ ] `fix` — correção de bug
- [x] `refactor` — refatoração sem mudança de comportamento (Comuns/importadores)
- [x] `docs` — documentação
- [ ] `style` — formatação/visual (sem lógica)
- [x] `chore` — build, dependências, configuração (migration/scripts)

## Áreas afetadas

- **Banco/Prisma:** `prisma/schema.prisma`, migration `20261128120000_add_canto_nota`, `docs/liturgia/dias-liturgicos.csv`, `prisma/referencia-dias-liturgicos.ts`.
- **Backend/APIs:** `server/api/admin/cantos/*`, `server/api/cantos/index.ts`, `server/api/cantos/[id].ts`, `server/api/dia/*`, `server/utils/liturgia-*`.
- **Frontend/admin:** `pages/admin/cantos/index.vue`, `pages/admin/cantos/[id].vue`, `pages/cantos/index.vue`, `pages/dia/[data].vue`, `assets/css/main.css`.
- **Scripts:** `importar-cantos-instagram.ts`, `preparar-cantos-instagram.ts`, `importar-gradualromano.ts`, `migrar-observacoes-para-nota.ts`, `auditar-semana-liturgica.ts`.
- **Conteúdo/fontes:** `docs/liturgia/conteudo/*`, `docs/liturgia/curadoria-multifonte/*`, `docs/plans/*`, `docs/pr/*`.
- **Dados de trabalho (gitignored):** `data/liturgia/conteudo/dias/*` e `data/liturgy.db` (importações).

## Como testar

1. **Liturgia**
   - `docker exec liturgical-music-dev npm run liturgia:validar -- --dir=data/liturgia/conteudo` → 0 erros/avisos.
   - `docker exec liturgical-music-dev npm run test:liturgia-conteudo` → todos passam.
   - `curl 'http://localhost:3000/api/dia/conteudo?data=2026-11-29'` (1º Dom. Advento), `2026-12-03` (FX), `2026-05-17` (Ascensão), `2026-03-19` (São José).
   - Conferir os 5 corrigidos em `2026-11-22` (Cecília), `2026-11-23` (Clemente/Columbano), `2026-11-24` (André), `2026-11-25` (Catarina) e as férias da 33ª (`2026-11-17`, `2026-11-19`, `2026-11-20`).
2. **Cantos**
   - `docker exec liturgical-music-dev npm run test:regras-cantos` → ok.
   - `docker exec liturgical-music-dev npm run cantos:auditar` → sem duplicatas novas (restam 4 pares antigos).
   - `docker exec liturgical-music-dev npm run cantos:limpar-links -- --apply` → dedup de links.
   - `curl 'http://localhost:3000/api/cantos?naoListar=false&porPagina=3'` e `...&naoListar=true`.
3. **Admin**
   - `/admin/cantos`: filtros **Pendentes/Sem cifra (SC)/Não listado (NL)**; coluna Status (Ok/P/SC/NL).
   - Form do canto: nota interna (IA/Admin) e toggle **Sem cifra (SC)**.
4. **Multi-dia**
   - `2026-05-17` (Ascensão A): “Data est mihi” vinculado; `2026-12-03` (FX): “Eis os sinais”/“Estes são os sinais”; `2026-03-19` (São José): ofertório “Minha verdade e meu amor”.

## Checklist

- [x] Validei localmente (validador de liturgia, testes de conteúdo/regras, auditoria de cantos e `npm run build`)
- [x] Atualizei a documentação (`docs/`, `AGENTS.md`) quando necessário
- [x] Não incluí segredos/credenciais no diff (PDF/texto do Missal e `data/` ficam fora do git)
- [x] A branch está atualizada com a base (`main`)

## Issues relacionadas

— (sem issues abertas vinculadas)
