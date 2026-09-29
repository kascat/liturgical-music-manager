# Plano: Carregar mais cantos por momento na tela do dia

**Status:** 📝 backlog — **não implementado** (anotação).
**Área:** `server/api/dia/cantos.get.ts` (rota única atual), `pages/dia/[data].vue`,
possivelmente uma nova rota `/api/dia/cantos-momento`.

> Hoje a tela do dia chama **uma única rota** que devolve **todos** os cantos do dia
> (dia + semana + genéricos do tempo), já agrupados por momento. Quando um momento tem
> muitas opções, a lista fica longa de uma vez.

---

## 1. Situação atual

- `GET /api/dia/cantos?data=YYYY-MM-DD` (`server/api/dia/cantos.get.ts`) devolve:
  - `dias[]` (campos usados pela tela) e
  - **`grupos[]`** = todos os momentos, cada um com **todos** os cantos, ordenados por
    prioridade (0 = dia → 1 = semana → 2 = genérico). Aplica a **regra de Glória/Creio** e
    monta `tags` (nome do dia/semana) e `_outros`.
- A tela (`pages/dia/[data].vue`) usa `dados.grupos` direto (`todosPorMomento`) e renderiza
  todos os itens de cada momento (`v-for item in momento.cantos`).

## 2. Comportamento desejado

- Exibir inicialmente **até 5 cantos por momento** (limite configurável).
- Quando um momento tiver **mais** que o limite, mostrar um botão **"Carregar mais"** (ou
  "Expandir") que **busca mais do backend** (não apenas revela o que já veio).
- Após expandir, listar os itens extras **com scroll individual por momento** **ou** um
  comportamento de **sanfoninha/accordion** (abrir/fechar o momento).
- Manter toda a regra atual (prioridade dia→semana→genérico, tags, Glória/Creio).

## 3. Abordagem sugerida

- **Pagamento do payload**: a rota principal passa a devolver, por momento, apenas os
  **primeiros N** cantos **+ `total`** (contagem completa). Isso corta o volume inicial.
- **Nova rota de paginação** (ou parâmetros na mesma): ex.
  `GET /api/dia/cantos-momento?data=...&momento=Comunhão&offset=5&limit=5`, devolvendo os
  próximos itens **na mesma ordenação**. Reaproveitar a lógica de montagem dos grupos para
  não divergir da rota principal (extrair helper compartilhado).
  - **❓** Reusar `/api/dia/cantos` com `?momento=&offset=&limit=` ou criar rota separada?
- **Estado no front**: por momento, guardar `itens[]`, `total`, `offset`, `expandido`.
  O botão "Carregar mais" faz `$fetch` com o próximo `offset` e concatena.
- **UX**: decidir entre **scroll interno** por momento (altura máxima + `overflow-y`) ou
  **accordion** (momento colapsável com contagem). Ambos combinam com o "carregar mais".

## 4. Cuidados

- `data` inválida/ano não gerado: manter a geração lazy do calendário já feita na rota.
- Manter a **regra de Glória/Creio** (`server/utils/regras-cantos-dia.ts`) idêntica ao
  paginar — nunca recalcular diferente.
- Reaproveitar `parseArray`/ordenação; documentar o payload em `docs/api/publicas.md`.
- Não quebrar o consumidor atual (a tela precisa passar a usar `total`/paginação com
  fallback caso a API devolva todos os cantos).

## 5. ❓ Decisões em aberto

- Limite inicial fixo (5) ou configurável por query?
- **Scroll por momento** vs **accordion** (ou os dois: accordion + "carregar mais" dentro)?
- Paginar **por momento** (só o momento clicado busca mais) — parece o mais adequado.
- Rota nova vs parâmetros na rota existente.
