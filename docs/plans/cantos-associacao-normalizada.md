# Plano: Associação de cantos ao calendário normalizada (futuro, sem prioridade)

**Status:** 📝 anotado — **sem prioridade** (só se necessário no futuro).
**Área:** schema Prisma, seed, `server/api/dia/cantos.get.ts`, rotas admin de cantos,
formulário `/admin/cantos/[id]`, `utils`/constantes de momentos.
**Relacionado:** `ano-liturgico-e-cantos-por-momento.md` (removido; substituído por esta
ideia), `docs/banco-de-dados.md`, `docs/frontend.md`.

> **Contexto:** o caso atual já é atendido por `CantoDia.anos` (ano por dia). Esta proposta
> é uma **normalização mais ampla**, só justificável se surgir a necessidade de variar o
> **momento** (abertura, comunhão, ofertório…) **por associação**.
>
> **Atualização:** as semanas deixaram de ser tabela (`CantoSemana`/`SemanasLiturgicas`
> removidas) e viraram **constantes**, com o vínculo em `Canto.semanas` (JSON). Ao planejar
> esta normalização, partir do modelo atual.

---

## 1. Ideia

Criar uma tabela única de associações do canto com o calendário, em que **cada linha** define
**um momento** e, opcionalmente, **dia**, **semana** e/ou **tempo**, além dos **anos**:

```
CantoAssociacao
  id
  cantoId     Int      (FK cascade)
  momento     String   (obrigatório — ex.: "Comunhão", "Ofertório")
  diaId       Int?     (FK DiasLiturgicos)  ┐
  semanaId    Int?     (FK SemanasLiturgicas) ├─ pelo menos um dos três
  tempo       String?  (slug do tempo)       ┘
  anos        String   @default("[]")   (A/B/C; vazio = todos)
```

- Cada associação é **independente**: pode haver várias para o mesmo canto, cada uma com seu
  **momento** e seus **anos**.
- Substitui, de forma normalizada, o que hoje está em:
  - `CantoDia` (dia + `anos`),
  - `CantoSemana` (semana),
  - `Canto.genericoTempos` (tempo genérico),
  - `Canto.momentos` (hoje **por canto**, não por associação).
- Resolve 100% dos casos: ex. o mesmo canto no **3º Domingo da Quaresma ano B** como
  **comunhão** e no **23º Domingo do Tempo Comum ano A** como **ofertório**.

## 2. UI proposta (cadastro do canto)

Gerenciador de **associações** com um botão **“+ Adicionar associação”** que cria linhas/cards.
Cada associação tem:

- **Momento** — `select` obrigatório (abertura, comunhão, ofertório, …).
- **Tipo de vínculo** — um `select` pequeno (`Dia | Semana | Tempo`) que decide **qual dos
  três** campos aparece; assim só um fica ativo por associação.
  - Alternativa (menos limpa): mostrar os 3 selects e, ao escolher um, **limpar/desabilitar**
    os outros.
- **Vínculo** — o `select` correspondente:
  - **Dia** → `RemoteSelect` (busca assíncrona, como já existe no form);
  - **Semana** → `select` das semanas;
  - **Tempo** → `select` dos tempos.
- **Anos** — checkboxes **A/B/C** (vazio = todos).
- **Remover** — botão para excluir a associação.

Regras de UX:
- Exatamente **um** vínculo (dia/semana/tempo) por associação.
- Validar antes de salvar: `momento` preenchido **e** um vínculo selecionado.
- Ao trocar o **tipo de vínculo**, limpar o valor do anterior.
- Ordenar/agrupar visualmente por momento (opcional).

## 3. Custo estimado (médio–alto)

Não é uma mudança pequena: mexe em **todo o caminho de leitura/escrita** dos cantos.

- **Schema/migrations**: nova tabela + migração dos dados atuais + remoção/ajuste de
  `CantoDia`, `CantoSemana`, `Canto.momentos`, `Canto.genericoTempos`.
- **Leitura** (`server/api/dia/cantos.get.ts`): hoje monta grupos por momento com
  prioridade dia → semana → genérico. Passaria a ler as associações e agrupar pelo `momento`
  de cada uma.
- **Escrita/Admin**: `POST/PUT /api/admin/cantos`, `GET /api/cantos/[id]` e o formulário
  (substituir os blocos atuais por um **gerenciador de associações**: momento + dia/semana/
  tempo + anos). É a parte de **UI mais trabalhosa**.
- **Outros consumidores**: `dia/cantos`, listagens que usam `Canto.momentos`, seeds, scripts.
- **Risco**: a migração de dados precisa distribuir `Canto.momentos` (global) para as
  associações — um canto com N momentos e M dias gera até N×M associações.

## 4. Migração por script (viável)

1. Para cada `CantoDia` (canto, dia, `anos`): criar uma associação por **momento** do canto
   (`Canto.momentos`) → `{ cantoId, momento, diaId, anos }`.
2. Para cada `CantoSemana`: idem com `semanaId`.
3. Para cada `Canto.genericoTempos`: idem com `tempo`.
4. Canto **sem** momento definido: usar um momento padrão (ex.: `_outros`/`Outros`) ou
   manter compatível com o agrupamento atual.
5. Rodar em transação; manter as tabelas antigas por um tempo (feature flag) e só depois
   removê-las.

## 5. Recomendação

- **Não fazer agora.** O `CantoDia.anos` cobre o presente.
- Reavaliar **somente** se for realmente necessário variar o **momento por associação**.
- Se for feito, priorizar: (a) script de migração testado em cópia do banco, (b) UI de
  associações simples (evitar matriz confusa), (c) validar em vários anos (2024–2030).

## 6. Observações

- Manter `anos` vazio = todos, como hoje.
- Atualizar `docs/banco-de-dados.md`, `docs/frontend.md`, `docs/api/` e o motor do calendário
  (se necessário) ao implementar.
