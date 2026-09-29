# Plano: Coluna lateral na tela do dia + calendário reutilizável + liturgia do dia

**Status:** 📝 parcial — itens 1 (coluna lateral) e 2 (calendário reutilizável) ✅
concluídos; **liturgia do dia** (leituras/antífonas) pendente.
**Área:** `pages/dia/[data].vue`, `pages/index.vue` (calendário), novo componente de
calendário, model `DiasLiturgicos`/relacionada.

> Backlog de ideias. Nada implementado. Itens com **❓** dependem de decisão.

---

## Situação atual
- `pages/dia/[data].vue` é coluna única: `cabecalho-liturgico` e depois a seção de cantos.
- A seção de cantos tem:
  - `.cantos-header`: rótulo "Cantos" + botão **"Gerar lista"** + `.select-label` com a
    instrução ("Para criar sua lista, selecione os cantos desejados e clique em 'Gerar lista'").
  - `.cantos-footer`: `.select-label` ("Cantos selecionados: N") + botão **"Gerar lista"**.
- Seleção por checkboxes (`selecionados`); `irParaImpressao()` navega para `/lista?cantos=...`.
- O calendário mensal está **inline** em `pages/index.vue` (`dadosMes`, `diasDoMes`,
  `carregarMes`) — não é componente.

---

## 1. Coluna à direita na tela do dia

### Comportamento desejado
- Criar **coluna à direita** com:
  - **Lista dos cantos selecionados**, com **remover** e **ordenar**.
  - **Scroll individual** da coluna (sticky abaixo da topbar + `overflow-y: auto`),
    no mesmo padrão da tela `/lista` (`--app-topbar-h`).
- **Mover a mensagem de instrução** ("Como gerar a lista") para esse bloco da coluna
  lateral, **junto com o botão "Gerar lista"**.
- **Remover** essa mensagem/botão do **início** e do **final** da lista de cantos do dia.

### Decisões ❓
- **Mobile**: empilhar a coluna (acima/abaixo) ou virar gaveta?
- Os **checkboxes** continuam na lista principal (a lateral só reflete) ou a seleção
  passa a ser feita na lateral?
- Ordenação: drag & drop (como `/lista`) e/ou stepper ↑↓.

---

## 2. Calendário reutilizável (mesmo componente nos dois lugares)

### Comportamento desejado
- **Extrair** o calendário de `pages/index.vue` para um **componente** (ex.:
  `CalendarioMensal.vue`).
- Usar o **mesmo componente** em:
  - **Home** (e futura tela dedicada do calendário) — tamanho **maior**;
  - **Coluna lateral da tela do dia** — tamanho **menor**.
- Tamanho/estilo via **prop** (ex.: `size="compact" | "full"` ou `mode`), **sem** parecer
  gambiarra no código — apenas variação de classe/estilo do mesmo componente.
- **Clique no dia**:
  - na home: navega para `/dia/[data]`;
  - na coluna do dia: **❓** redireciona para o dia clicado **ou** troca os cantos na
    mesma tela.

### Observações
- Aplicar também as **cores por prioridade + tooltip** planejadas em
  [`concluidos/calendario-cores-e-performance.md`](concluidos/calendario-cores-e-performance.md)
  — já no componente extraído (uma implementação serve aos dois lugares).
- Ver também o calendário na tela dedicada em
  [`site-publico-e-acervo.md`](site-publico-e-acervo.md).

---

## 3. Liturgia do dia na coluna lateral (futuro)

### Comportamento desejado
- Futuramente, exibir na coluna lateral a **liturgia do dia** exibido, ex.:
  - **1ª Leitura**, **Salmo responsorial**, **Versículo da aclamação**, **Evangelho**
    e **antífonas** (de entrada/ comunhão, etc.).

### Impacto
- **Modelagem de dados**: salvar essas informações no cadastro do **dia litúrgico** —
  novos campos em `DiasLiturgicos` (TEXT/JSON) ou **tabela relacionada**
  (ex.: `LeiturasDia`).
- **❓** Fonte dos dados (CNBB / Pocket Terço / digitação manual no admin) e necessidade
  de tela admin para editar.
- Atualizar `docs/banco-de-dados.md` e `docs/calendario-liturgico*.md` se mexer no cadastro
  do dia.

### Comportamento temporário (até existir o cadastro da liturgia)
- O bloco na **coluna lateral** pode **já existir**, exibindo:
  - o **nome do dia** (novamente) e, abaixo, o **link para o Pocket Terço** que hoje já
    existe na tela (`linkPocketTerco` em `pages/dia/[data].vue`);
- O **nome do dia continua** sendo exibido na **parte principal** como título, como é hoje.
- Depois, esse mesmo bloco passa a mostrar as leituras/salmo/aclamação/evangelho/antífonas
  quando o cadastro existir.

---

## Observações
- Atualizar `docs/frontend.md` (tela `/dia/[data]` e novo componente de calendário).
- Manter mobile-first.
