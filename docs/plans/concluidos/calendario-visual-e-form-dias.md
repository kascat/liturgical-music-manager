# Plano: Visual do calendário (cor do tempo × prioridade) + form/listagem de dias litúrgicos

**Status:** ✅ concluído (implementado). Decisões tomadas:
- Fundo do dia no calendário = **cor do tempo** (sempre); número = **cor do dia**;
  sem cor própria → **dourado** aos domingos, senão a **cor do tempo**; **sublinhado**
  quando `ordemDestaque >= 45` (Festa/Solenidade e dias fortes).
- `GET /api/calendario/mes` passou a devolver **a lista de dias** da data
  (`dias: [{ nome, cor, grau, ordemDestaque }]`, ordenada por prioridade) + `tempo`/
  `isDomingo`, alimentando o grid, o tooltip e a lista lateral.
- Lista lateral (`/calendario`): **bolinha de cor** + todos os dias da data (até **3**;
  excedente indicado como `+N`).
- Admin `/admin/dias`: form/listagem expõem `slug`/`tipo`/`regra`; slug **gerado do nome**
  (editável) e erro amigável de slug duplicado.

**Área:** `pages/admin/dias/index.vue`, `components/CalendarioMensal.vue`,
`pages/calendario.vue`, `server/api/calendario/mes.get.ts`, `constants/liturgia.ts`,
`assets/css/main.css`, `pages/dia/[data].vue`.

> Anotado a partir da atualização/normalização dos dias litúrgicos (novos campos
> `slug`/`tipo`/`regra`/`cor`/`grau`). O form e o visual do calendário ainda não refletem
> bem o novo modelo.

---

## 1. Form (e listagem) do dia litúrgico reflete todos os campos ✅

### Situação atual
- `DiasLiturgicos` hoje tem: `slug` (**único/obrigatório**), `tipo`, `nome`, `semanaSlug`,
  `diaSemana`, `tempo`, `dataFixa`, `regra`, `ordemDestaque`, `grau`, `cor`, `imagemUrl`
  (`prisma/schema.prisma:32`).
- A API `POST/PUT /api/admin/dias` (`server/api/admin/dias/index.ts:21` e
  `server/api/admin/dias/[id].ts:17`) **já aceita** `slug`, `tipo` e `regra`.
- O form do admin (`pages/admin/dias/index.vue`) **não expõe** `slug`, `tipo` nem `regra`.
  Só há: nome, semana, dia da semana, tempo, data fixa, grau, cor, prioridade, imagem.
- **Bug latente:** como `slug` é obrigatório e o form não o envia, criar um dia pelo admin
  envia `slug: null` → erro no banco. A listagem também não mostra `slug`/`tipo`/`regra`.

### Comportamento desejado
- Expor no form os campos que faltam:
  - **`slug`** — texto, com dica de que é o **código estável** de resolução (não renomear;
    usado pelas datas móveis via `SLUGS_MOVEIS`). Ideal: **gerar automaticamente a partir do
    nome** (kebab-case, sem acento) quando criar, mas permitir editar.
  - **`tipo`** — select: `fixo | movel | estrutural` (help explicando cada um).
  - **`regra`** — textarea (documentação livre: ex. "domingo após o Batismo do Senhor").
- Mostrar `slug`/`tipo`/`regra` na **listagem** (coluna ou detalhe na linha).
- Respeitar a **unicidade do slug** no salvar (mostrar erro amigável se já existir).
- **❓ Decisão:** criar também um select de tipo reaproveitando constantes (hoje não há
  `TIPOS` em `constants/liturgia.ts`; provavelmente adicionar lá).
- **❓ Decisão:** campos `slug`/`tipo`/`regra` devem ser editáveis para dias **estruturais**
  (não-canônicos) ou apenas leitura para os vindos do dataset (`db:sync`)?

### Impacto
- `pages/admin/dias/index.vue` (form + listagem), possivelmente `constants/liturgia.ts`
  (novo `TIPOS_DIA`). Atualizar `docs/banco-de-dados.md`/`docs/frontend.md` se mudar o form.

---

## 2. Visual do dia no calendário: fundo = cor do **tempo**, número = **cor do dia**/prioridade ✅

### Situação atual (`components/CalendarioMensal.vue`)
- `classeCor()` usa a **cor do dia cadastrada** (`cor-<cor>`) e, só na ausência, `tempo-<tempo>`.
  Isso faz o **fundo** ficar com a cor do dia — divergindo da **legenda**, que é por tempo.
- Destaque é **binário**: `isDestaque` (domingo ou `ordemDestaque >= 45`) pinta o **número**
  com `--color-destaque-num` (dourado) e negrito (`.dia-destaque-num`).

### Comportamento desejado
- **Fundo do dia = cor do tempo litúrgico** (a mesma da legenda), **sempre**.
  - `classeCor` passa a aplicar `tempo-<tempo>` no `background` do `.dia-btn`.
- **Cor do número:**
  - Se o dia tem **cor cadastrada** → número nessa cor.
  - Se **não** tem → cor **default** (❓ decidir: **cor própria de cada tempo** *ou* um
    **cinza escuro** único para tudo — o dono sugeriu "cinza escuro" como opção).
  - **Domingos**: número em **dourado** por padrão; porém, se houver na mesma data um dia
    com **cor setada de maior prioridade**, o número assume a **cor desse dia**.
- **Alta prioridade (Festa/Solenidade)**: número **sublinhado** (além da cor).
  - Critério: `grau` ∈ {`Festa`, `Solenidade`} (e/ou `ordemDestaque >= 45`). **❓ decidir.**
- Manter tooltip com o nome do dia (já existe).
- Garantir **contraste/legibilidade** do número sobre o fundo do tempo em ambos os temas.

### Mudanças de API necessárias
- `GET /api/calendario/mes` (`server/api/calendario/mes.get.ts`) hoje devolve **um** dia por
  data (o de maior `ordemDestaque`). Para as regras acima (número assumir cor de um dia de
  maior prioridade na mesma data, domingo dourado etc.) e para a lista lateral (item 3),
  pode ser necessário devolver **a lista de dias da data** (com `nome`, `cor`, `tempo`,
  `grau`, `ordemDestaque`), não só o prioritário.
- **❓ Decidir o payload:** `dias: [...]` (lista completa) + campos derivados no server
  (ex.: `fundoTempo`, `corNumero`, `sublinhado`) ou deixar o front derivar.

---

## 3. Lista ao lado do calendário (`/calendario`): bolinha de cor + vários dias por data ✅

### Situação atual (`pages/calendario.vue`)
- `diasLista` mostra **um nome por data** (`info.nome`) e um destaque binário; sem indicador
  de cor.
- Só o dia prioritário da data chega (payload do `mes.get`).

### Comportamento desejado
- **Bolinha antes de cada nome** com a **cor do dia** (e, sem cor própria, a **cor do
  tempo**) — coerente com o item 2.
- **Data com mais de um dia litúrgico associado**: mostrar **todos** na **mesma linha** da
  data; a **coluna do nome** exibe as linhas internas (até **3**) dentro da **linha
  principal** do dia, **ordenadas por prioridade** (`ordemDestaque` desc).
- **❓ Decidir:** o que fazer quando houver **mais de 3** dias na mesma data (limitar a 3
  + "mais N"? mostrar todos?).
- Manter clique do dia navegando para `/dia/<data>`.

### Dependências
- Requer o payload com **lista de dias por data** (ver item 2, "Mudanças de API").
- Reusar `corEfetiva` (`constants/liturgia.ts`) para a bolinha/cores, com fallback ao tempo.

---

## 4. Observações
- Unificar a regra de cor do dia em **um helper compartilhado** (fundo do tempo + cor do
  número + sublinhado), para o mesmo comportamento no grid e na lista lateral.
- Reaproveitar o `diaPrioritario`/ordenação por `ordemDestaque` já usado em
  `pages/dia/[data].vue`.
- Relaciona-se a [`calendario-cores-e-performance.md`](calendario-cores-e-performance.md)
  (cores por prioridade + tooltip), que fica **absorvido por este plano** na parte visual.
- Atualizar `docs/frontend.md`/`docs/api/publicas.md` se o payload de `mes.get` mudar.
