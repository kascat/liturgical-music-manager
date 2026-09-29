# Plano: Cores por prioridade + tooltip no calendário e auditoria de performance das APIs

**Status:** ✅ concluído — **tooltip**, **auditoria de performance das APIs**, **cor litúrgica
no cadastro do dia** e as **cores por prioridade / visual do calendário** implementadas
(este item foi absorvido por
[`calendario-visual-e-form-dias.md`](calendario-visual-e-form-dias.md), também concluído).
**Área:** calendário (hoje `pages/index.vue`; futuramente tela dedicada), telas `/dia/[data]`,
rotas `server/api/calendario/*` e `server/api/dia/cantos.get.ts`.

> **Atualização:** `GET /api/calendario/mes` retorna `nome`/`ordemDestaque`/`cor` em
> **consulta única** (sem N+1) e o **tooltip** com o nome do dia foi implementado no
> `CalendarioMensal` (a lista de dias também já é exibida em `/calendario`). A **auditoria de
> APIs** foi concluída: `/api/dia/cantos` e `/api/destaques/proximos` foram enxugados e a
> rota sem uso `/api/calendario` (index) foi **removida**. A **cor litúrgica no cadastro do
> dia** (`DiasLiturgicos.cor`, migration `add_grau_cor_dias`) foi **concluída** — ver
> [`concluidos/regra-gloria-creio-na-lista-do-dia.md`](concluidos/regra-gloria-creio-na-lista-do-dia.md).
> As **cores por prioridade** seguem pendentes.
>
> **Ver também** [`calendario-visual-e-form-dias.md`](calendario-visual-e-form-dias.md)
> (revisão do visual do calendário/lista lateral, que absorve a parte visual deste plano,
> + campos que faltam no form de dias litúrgicos).

---

## 1. Cores do calendário por prioridade litúrgica

### Situação atual (código)
- A cor do dia é definida pelo **tempo litúrgico** (`tempo-<slug>`), em `pages/index.vue`
  (CSS `.dia-btn.tempo-*`).
- Existe um destaque apenas **binário**: `isDestaque` colore só o **número** do dia
  (`.dia-destaque-num`). Critério em `server/api/calendario/mes.get.ts`:
  `isDestaque = domingo || ordemDestaque >= 45`.
- A API `GET /api/calendario/mes` retorna apenas `{ tempo, isDestaque }` — **não** retorna
  nome nem prioridade.
- Não há **tooltip** ao passar o cursor.

### Comportamento desejado
- Exibir **cores diferentes conforme a prioridade** de cada dia.
- **Domingos** com uma **cor padrão própria** (distinta dos dias de semana).
- Quando um **domingo** coincidir com um dia litúrgico de **maior prioridade**, mostrar a
  **cor do dia litúrgico** (não a cor padrão de domingo).
- O mesmo vale para **dias litúrgicos de prioridade que caírem em dias de semana**.
- **Tooltip ao passar o cursor** com o **nome do dia litúrgico**.
  - Se os dias de semana comum **não** estiverem carregados, mostrar o tooltip **ao menos**
    para os dias de prioridade que foram carregados/exibidos.

### Decisões em aberto ❓
- **Base de cor**: manter as cores por **tempo** como base e sobrepor cores por
  **prioridade**, ou passar a colorir **por prioridade** (paleta dedicada)?
- **Mapa de cores**: associar cada faixa de `PRIORIDADES_LITURGICAS`
  (`constants/liturgia.ts`, 100…10) a uma cor. Quantas faixas? (ex.: agrupar 100–90, 85–80,
  70–60, 50–40, 30–10).
- **Domingo × prioridade**: o domingo já possui `ordemDestaque` (60 no Tempo Comum; 85 no
  Advento/Quaresma/Páscoa). Definir como distinguir "domingo padrão" de "domingo com dia
  litúrgico de maior prioridade" (comparar `ordemDestaque` das entradas da data).
- **Vários dias na mesma data**: usar o de **maior `ordemDestaque`** para cor e tooltip
  (mesma regra de `diaPrioritario` já usada em `pages/dia/[data].vue`); o tooltip pode
  listar todos os nomes da data.
- **Contraste/acessibilidade**: garantir legibilidade do número sobre cada cor (e um
  padrão para o modo impressão, se aplicável).

### Mudanças de API necessárias
- `GET /api/calendario/mes` deve retornar, por data, algo como
  `{ tempo, ordemDestaque, nome, isDomingo }` (hoje só `tempo`/`isDestaque`).
  - Assim o frontend decide a cor por prioridade e monta o tooltip.
  - Escolher a entrada de **maior `ordemDestaque`** quando houver várias.

### Cor litúrgica salva no cadastro do dia (fallback para o tempo)
- Salvar a **cor litúrgica** no cadastro do **dia litúrgico** (`DiasLiturgicos`):
  - Novo campo no schema (ex.: `cor String?` — slug/valor da cor), + **migration**, +
  atualizar `prisma/referencia-dias-liturgicos.ts`/seed, + formulário do admin
  (`/admin/dias`).
- Quando o dia **não** tiver cor definida, usar **por padrão a cor do tempo**
  (`tempo` do dia, hoje mapeado para `--color-<tempo>` em `constants/liturgia.ts`/CSS).
- Essa cor alimenta o **calendário** (cores por prioridade) e a **tela do dia**.
- **❓** Valores possíveis (paleta litúrgica: branco, vermelho, verde, roxo, rosa…) e como
  relacioná-los com as variáveis CSS existentes.
- Atualizar `docs/banco-de-dados.md` e `docs/frontend.md`.

---

## 2. Auditoria de performance das APIs (calendário e dia) ✅

> Concluída: payloads enxugados e rota sem uso removida (ver "Atualização" acima).

### Objetivo
Verificar se as rotas chamadas pelas telas do **calendário** e do **dia** não carregam
**todas as linhas/colunas** que a tela não usa — para otimizar o carregamento — **sem**
quebrar outros consumidores que dependam desses campos.

### Rotas a auditar e uso atual
| Rota | Consumidor(es) hoje | Observação |
|---|---|---|
| `GET /api/calendario/mes` | `pages/index.vue` (calendário) | só essa tela |
| `GET /api/dia/cantos` | `pages/dia/[data].vue` | só essa tela |
| `GET /api/calendario` (index, dia) | **nenhum uso no frontend** (só docs) | candidato a remoção/manter como API pública |

> Confirmado por busca: as duas primeiras só são chamadas por essas telas. Ainda assim,
> **atualizar `docs/api/publicas.md`** se o formato de resposta mudar.

### Achados / oportunidades
- **`/api/calendario/mes` (N+1)** — faz um `prisma.calendario.findMany` **por dia** do mês
  (~31 queries/mês) dentro do loop. Trocar por **uma** consulta com
  `data: { gte: 'YYYY-MM-01', lte: 'YYYY-MM-DD' }` + agrupar em memória.
  - Busca `nome` mas **não retorna** no payload (hoje só `ordemDestaque` é usada).
- **`/api/dia/cantos`** — o `select` já é razoável, mas:
  - A resposta inclui `cantos` e `cantosSemana` por dia, que são usados **no servidor**
    para montar `grupos`; se a tela não usa esses campos diretamente, avaliar **removê-los
    do payload** (ou confirmar uso em `pages/dia/[data].vue`).
  - Confirmar quais campos de `dias` a tela realmente usa (`nome`, `imagemUrl`,
    `ordemDestaque`, `diaSemana`, `id`…) e cortar o resto (`dataFixa`, `semanaId`,
    `semanaNome`?).
- **`/api/calendario` (index)** — verificar se ainda é necessário (não há uso no frontend);
  se não, remover rota + docs, ou documentar como endpoint público.

### Cuidados
- Antes de cortar campos, **buscar todos os consumidores** (frontend e docs) — regra de ouro
  do projeto: rota fina, `select` mínimo, mas sem quebrar uso existente.
- Manter `docs/api/publicas.md` sincronizado com o payload final.

---

## Observações
- Ao mover o calendário para uma tela dedicada (ver
  [`site-publico-e-acervo.md`](site-publico-e-acervo.md)), aplicar as cores/tooltip já no
  novo componente.
- Reusar a lógica de "dia prioritário" (`diaPrioritario` em `pages/dia/[data].vue`) — se
  possível extrair para `utils/`/`constants/` compartilhado.
