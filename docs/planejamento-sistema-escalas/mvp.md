# MVP — Sistema de Escalas Litúrgicas

**Status:** proposta (a validar). Nada implementado.
**Objetivo:** definir o menor conjunto entregável e útil, priorizando o que **não depende
de outras funcionalidades** — começando pelo **núcleo litúrgico** (calendário + dia), que
já está maduro no Canto Sacro.

> Princípio: reaproveitar o máximo do Canto Sacro (motor, schema, `CalendarioMensal`,
> design system), sem duplicar regra litúrgica.

---

## 1. Visão do MVP

> **Decisão:** o MVP é **somente o MVP-0 (Núcleo Litúrgico)**. Escalas ficam para depois,
> quando a **regra de distribuição da escala no mês** for detalhada (ver §5).

- **MVP-0 — Núcleo Litúrgico (independente) — É O MVP:** calendário mensal + tela do dia
  com as informações litúrgicas. É exatamente o que já existe no Canto Sacro, trocando
  "cantos" por "escalas" (que ainda não existem nesta fase). **Tudo aqui é entregável sem
  depender de mais nada.**
- **Pós-MVP — Escala:** cadastros de pessoas/funções/missas e o registro de escala por
  missa do dia. Depende da regra de distribuição mensal (ainda a definir).

---

## 2. MVP-0 — Núcleo Litúrgico

### 2.1 Base do projeto
- [ ] Projeto Nuxt 3 + Nitro, `@nuxt/ui` + Tailwind, TypeScript, Prisma + SQLite.
- [ ] Design system do Canto Sacro (cores litúrgicas, tipografia, CSS `main.css`).
- [ ] **Autenticação** JWT (cookie httpOnly) + layout admin + `useAuth`.
- [ ] **Usuário admin criado por script de CLI** (como o `npm run create-user` atual);
  sem cadastro público de usuário.
- [ ] Docker de dev/prod nos mesmos moldes.

### 2.2 Núcleo de dados litúrgicos (compartilhado)
- [ ] Schema `SemanasLiturgicas`, `DiasLiturgicos`, `Calendario` (idêntico ao Canto Sacro
  — ver `compatibilidade-dados-liturgicos.md`).
- [ ] Motor `liturgical-calendar.ts` + `constants/liturgia.ts` (copiar, sem alterar regra).
- [ ] `referencia-dias-liturgicos.ts` + seed/sync; geração lazy do ano.
- [ ] Admin de dias (nome, tempo, grau, `ordemDestaque`, `cor`, `imagemUrl`, dia/semana).

### 2.3 Calendário
- [ ] Mesmo comportamento do **calendário atual**: grade mensal com navegação de mês,
  cor por tempo/cor litúrgica, `hoje`/selecionado, tooltip com o nome, legenda.
- [ ] **Lista lateral com todos os dias do mês** exibido (padrão já existente em
  `pages/calendario.vue`), com destaque para festas/solenidades; clique leva ao dia.
- [ ] API equivalente a `GET /api/calendario/mes` (uma consulta por mês, sem N+1):
  `{ tempo, nome, ordemDestaque, cor, isDestaque }`.

### 2.4 Geração do calendário anual (por ação, não lazy)

> **Diferença em relação ao Canto Sacro** (onde o ano é gerado automaticamente ao acessar
> o dia). Aqui a geração é **explícita** e revisável.

- [ ] A geração do ano é **disparada por uma ação** do usuário (admin), não automática no
  acesso.
- [ ] Tela de **calendário anual** para o usuário **conferir** os dias gerados (gerais do
  Brasil e, no futuro, próprios) **antes/depois** de gerar.
- [ ] O usuário pode **editar o dia no calendário** do ano (ex.: **mudar para outro dia/
  data**) e persistir a correção.
- [ ] Regenerar/ajustar sem quebrar correções manuais (definir estratégia de merge).

### 2.5 Tela do dia
- [ ] Cabeçalho com: **nome** do dia de maior prioridade (com subtítulos dos demais dias
  da data), **imagem** (ou cruz padrão), **cor litúrgica** e badges de **ano A/B/C** e
  **par/ímpar**.
- [ ] Bloco **Liturgia do dia**: **leituras, salmo, aclamação, evangelho e antífonas**
  (ver dependência abaixo).
- [ ] Coluna lateral com o **calendário compacto** (mesmo componente).
- [ ] O espaço onde futuramente entram as **escalas** (vazio/placeholder nesta fase).

### 2.6 Admin da liturgia do dia
- [ ] Tela para editar as informações litúrgicas do dia (leituras/antífonas), quando o
  schema existir.

---

## 3. Pós-MVP — Escala

Só depois do MVP-0 e da definição da **regra de distribuição da escala no mês** e do
modelo de dados (fora deste plano). O sistema de escalas ainda está **em aberto**.

- [ ] Cadastro de **pessoas** (músicos/cantores, ministros, acólitos, coroinhas, acolhida).
- [ ] Cadastro de **funções/papéis** (categorias de serviço).
- [ ] Configuração de **missas/horários** (ex.: domingo 8h, 10h, 19h).
- [ ] **Escala por missa do dia**: atribuir pessoa(s) × função.
- [ ] Visualização da escala ao clicar no dia (o "em vez de cantos" que motiva o sistema).

### 3.1 Liturgia própria e multi-paróquia (futuro, a detalhar)

- [ ] **Dias litúrgicos próprios** da Diocese/Paróquia, **sem misturar** com os gerais do
  Brasil (que continuam sendo os compartilháveis com o Canto Sacro).
- [ ] Os dias próprios **sobrescrevem** os gerais e **aparecem primeiro** no calendário.
- [ ] Possível **cadastro de Paróquia**, cada uma com **subdomínio**, suas escalas e seus
  dias próprios.
- [ ] A definir em sessão própria — **não entra no MVP-0**.

---

## 4. Fora do MVP

- **Todo o módulo de escalas** (§3) — pessoas, funções, missas, escala.
- Publicação/notificação de escala, confirmação de presença.
- Permissões por perfil (ex.: coordenador de cada ministério).
- Relatórios, histórico, substituições/trocas.
- App/PWA offline, integrações externas.

---

## 5. Dependência crítica e regra da escala

### 5.1 Liturgia do dia (leituras/antífonas)

> **Decisão:** a liturgia do dia será **implementada primeiro no Canto Sacro** (definir o
> schema e popular) e depois **replicada no núcleo compartilhado** deste sistema.

Enquanto isso não acontece, o MVP-0 usa o **fallback do Pocket Terço** (como hoje) no
bloco "Liturgia do dia"; quando o schema existir, o mesmo bloco passa a exibir as leituras/
antífonas. Impacta o item 2.5.

### 5.2 Regra de distribuição da escala no mês (a detalhar)

A forma como a escala é distribuída ao longo do mês **ainda será explicada** e definida em
sessão própria. O funcionamento previsto: definida a regra, **o dia do mês busca a escala
correspondente** (ou seja, a tela do dia resolve qual escala se aplica àquela data). Isso
define o modelo de dados das escalas e como elas referenciam o dia — **fora do MVP**.

---

## 6. Critérios de aceite do MVP-0

- [ ] **Somente liturgia do Brasil** (sem dias próprios de diocese/paróquia nesta fase).
- [ ] Geração do ano **por ação**; tela de **calendário anual** permite conferir e editar
  um dia (inclusive mudar a data).
- [ ] Calendário mensal navega entre meses e mostra a lista lateral de todos os dias.
- [ ] Cores corretas (cor do dia com fallback para o tempo); domingos/festas destacados.
- [ ] Clicar em um dia abre a tela com nome, imagem/cruz, cor e badges de ano.
- [ ] Bloco de liturgia do dia exibindo ao menos o fallback (Pocket Terço).
- [ ] Admin permite editar nome/grau/prioridade/cor/imagem de um dia.
- [ ] Usuário admin criável por script de CLI.
- [ ] Testes do motor reaproveitados (`test:liturgical`) passando.
- [ ] Build (`npm run build`) sem erros.

---

## 7. Decisões

Resolvidas:

1. ✅ MVP = **só o MVP-0** (núcleo litúrgico); escalas ficam para depois.
2. ✅ Liturgia do dia: **implementar primeiro no Canto Sacro** e replicar; MVP-0 usa
   fallback do Pocket Terço até lá.
3. ✅ Núcleo sincronizado por **código + export/import** (ver
   `compatibilidade-dados-liturgicos.md`).
4. ✅ Escalas: a **regra de distribuição no mês** será detalhada depois; o dia do mês
   buscará a escala correspondente.
5. ✅ **Admin de dias entra no MVP-0**; usuário admin criado por **script de CLI**.
6. ✅ **MVP-0 = só liturgia do Brasil**; dias próprios e multi-paróquia ficam para o futuro
   (§3.1).
7. ✅ Geração do ano **por ação** (não lazy), com tela de calendário anual para conferir e
   editar.

Em aberto:

- Estratégia de **merge/regeração** do ano quando já houve edições manuais no calendário.
- Modelo de **dias próprios** (diocese × paróquia) e precedência sobre os gerais — a
  detalhar em sessão própria.
