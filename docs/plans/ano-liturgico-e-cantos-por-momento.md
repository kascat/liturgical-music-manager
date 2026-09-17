# Plano: Ano litúrgico (A/B/C) e cantos por momento

**Status:** 📝 parcial — **anos por vínculo (canto×dia) ✅ implementado**; **momento por
vínculo** ainda pendente (requer desenho cuidadoso).
**Área:** schema (`Canto`, `CantoDia`, `CantoSemana`), motor do calendário, rotas da tela
do dia, admin de cantos.

> **Atualização:** o **badge de Ano A/B/C** (e Par/Ímpar) já é calculado no cliente
> (`utils/liturgia.ts`, ciclo começando no Advento) e exibido na tela do dia. Além disso,
> o **ano por dia** (`CantoDia.anos`) já está implementado: no cadastro do canto, cada dia
> selecionado tem checkboxes A/B/C (vazio = todos os anos), e a tela do dia filtra pelo
> ano da data. O que segue **pendente** é o **momento por vínculo**.

> Backlog de ideias. Nada implementado. A maior parte aqui são **decisões em aberto (❓)**.
> Relaciona-se ao item de roadmap "Suporte ao ano litúrgico A/B/C".

---

## Contexto
- O ciclo dominical tem **3 anos: A, B e C**. Leituras e cantos podem ser **específicos**
  de um ano.
- Ex.: o **2º Domingo do Tempo Comum do ano A** tem um **canto de comunhão** que **não**
  deveria aparecer nos anos B/C.
- Porém, o **mesmo canto** pode servir como **"Final"** em **outro ano ou ocasião**.
- Logo, a restrição de ano **não é uma propriedade fixa do canto**, mas sim da
  **associação canto × momento × ano**.

### Requisito (exemplos do usuário)
- O mesmo canto pode estar vinculado a **dias/semanas diferentes**, cada vínculo com seu
  **ano** e seu **momento**. Ex.:
  - **3º Domingo da Quaresma — ano B** (momento: **Comunhão**);
  - **23º Domingo do Tempo Comum — ano A** (momento: **Ofertório**).
- Ou seja, a granularidade precisa ser **por vínculo** (`CantoDia`/`CantoSemana`), não
  apenas por canto: o **momento pode variar conforme o vínculo**, e o **ano também**.
- Aceitar um **meio-termo** é válido (ex.: ano no vínculo + momento no vínculo, sem matriz
  completa) — decidir na implementação.

---

## Situação atual
- `Canto.anos` foi **removido** (não era usado). `Canto.momentos` (JSON-string) permanece,
  com granularidade **por canto**.
- **Implementado**: `CantoDia.anos` (JSON-string) — o ano é por **vínculo canto×dia**
  (vazio = todos). O admin tem checkboxes A/B/C por dia selecionado e a rota
  `server/api/dia/cantos.get.ts` filtra pelo ano da data (`anoLiturgico`).
- **Pendente**: o **momento por vínculo** — hoje `momentos` continua por canto, então
  ainda **não** é possível expressar "este canto é **comunhão no ano A** e **final no
  ano B**" (o ano já varia por dia, mas o momento não varia por vínculo).
- As associações `CantoSemana` (N:N) **não** têm momento nem ano (semanas seguem como estão).

---

## Problema
- Necessidade de granularidade **por associação**: **momento + ano litúrgico**, permitindo
  que o mesmo canto tenha regras diferentes por momento e por ano.

---

## Opções de modelagem (❓ a decidir)
- **A) Campos nas associações** (`CantoDia`/`CantoSemana`): adicionar `momentos`/`anos` no
  vínculo (override por dia/semana). Simples, mas duplica dados por vínculo. **Atende
  diretamente** ao requisito (mesmo canto com ano/momento diferentes por vínculo).
- **B) Nova tabela** `CantoMomentoAno` (ex.: `cantoId`, `momento`, `anos` JSON, opcional
  `diaId`/`semanaId`): mais flexível e expressa "dia/semana × momento × ano" por canto;
  exige migração dos dados atuais.
- **C) Manter `Canto.anos`** como "vale para estes anos" + filtro por momento em memória:
  mais simples, **mas não resolve** o caso do mesmo canto com anos diferentes por momento.
- **D) Híbrido**: manter `Canto.anos`/`momentos` como padrão e permitir **overrides** por
  vínculo (A) ou por uma tabela nova (B).

> Recomendação preliminar: **B** (ou **A** como versão mais enxuta), mas decidir ao
> desenvolver — considerar esforço de migração e UX de cadastro.

---

## Onde isso impacta
- **Admin de cantos**: definir, por momento, os anos aplicáveis (uma **matriz
  momento × ano** é poderosa, mas complexa de UI).
- **Tela do dia / API** (`server/api/dia/cantos.get.ts`): filtrar cantos pelo **ano
  litúrgico da data**.
- **Cantos por semana** (`CantoSemana`) e **genéricos do tempo** (`genericoTempos`) também
  entram na regra.
- **Determinar o ano litúrgico (A/B/C)** a partir da data:
  - o ano litúrgico **começa no Advento**; definir a fórmula/regra em conformidade com
    `docs/calendario-liturgico-brasil.md`.
  - Canto **sem** restrição de ano vale para **todos**.

---

## Pendências
- Definir UX de cadastro (evitar matriz confusa).
- Estratégia de **migração** dos dados atuais (`Canto.anos`, `Canto.momentos`).
- Compatibilidade com listas salvas/compartilhadas (ids + transpose).
- Testar em vários anos (2024–2030).

---

## Observações
- Atualizar `docs/banco-de-dados.md`, `docs/frontend.md` e a documentação do calendário ao
  implementar.
- Fonte de verdade das regras do ano litúrgico: `docs/calendario-liturgico-brasil.md`.
