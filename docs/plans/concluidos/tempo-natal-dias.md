# Plano: Dias do Tempo do Natal (antes/depois da Epifania)

**Status:** ✅ **implementado** (motor + seed + migração). Ver decisões em
"Implementação".
**Área:** motor litúrgico + seed + descrições.

---

## Problema

As descrições dos dias de janeiro (Tempo do Natal) estão erradas: tudo cai como
"Xª Semana do Natal", sem distinguir o período antes/depois da Epifania.

Exemplos relatados:
- `03/01/2026` → gera **"Sexta-feira da 2ª Semana do Natal"**, deveria ser
  **"6ª feira do Tempo do Natal antes da Epifania"** (Epifania 2026 = 04/01).
- `10/01/2025` → gera **"Sexta-feira da 2ª Semana do Natal"**, deveria ser
  **"6ª feira do Tempo do Natal depois da Epifania"** (Epifania 2025 = 05/01,
  Batismo = 12/01).

## Análise do estado atual (sem alterações de código)

Comportamento do motor (`obterQueryDiaLiturgico`) hoje:

| data | tempo | semanaNumero | identificador | resultado (dia cadastrado) |
|---|---|---|---|---|
| 2025-12-26 | natal | 1 | — | "…da 1ª Semana do Natal" (Oitava) |
| 2025-12-31 | natal | 1 | — | "…da 1ª Semana do Natal" (Oitava) |
| 2026-01-01 | natal | 2 | MAE_DE_DEUS | Maria, Mãe de Deus (ok) |
| 2026-01-02 | natal | 2 | — | "…da 2ª Semana do Natal" ← errado (antes da Epifania) |
| 2026-01-03 | natal | 2 | — | "…da 2ª Semana do Natal" ← errado |
| 2026-01-04 | natal | 2 | EPIFANIA | Epifania (ok) |
| 2026-01-05 | natal | 2 | — | "…da 2ª Semana do Natal" ← errado (depois da Epifania) |
| 2026-01-11 | natal | 2 | BATISMO_DO_SENHOR | Batismo (ok) |

### Causas (as três camadas estão envolvidas)

1. **Cadastro (`prisma/seed.ts`)** — cria apenas duas "semanas" genéricas do Natal
   (`1ª Semana do Natal` e `2ª Semana do Natal`, dias 1–6, sem domingos). Essa
   estrutura **não reflete** a realidade litúrgica do Natal:
   - Oitava do Natal (26–31/12): férias/festas dentro da oitava.
   - Tempo do Natal **antes da Epifania** (2/jan até a véspera da Epifania).
   - Tempo do Natal **depois da Epifania** (dia após a Epifania até o Batismo).
2. **Cálculo (`server/utils/liturgical-calendar.ts`)** — `calcularSemanaEEspecial`
   para `natal` usa uma heurística por mês: `d.getUTCMonth() === 11 ? 1 : 2`
   (dezembro → semana 1, janeiro → semana 2). Ignora a posição de Epifania e do
   Batismo (que variam por ano — Epifania domingo entre 2 e 8/jan).
3. **Descrição** — os nomes cadastrados ("1ª/2ª Semana do Natal") são
   imprecisos/inexistentes na liturgia para esses períodos.

> Não é um problema só de "descrição": o cálculo não distingue os períodos e o
> seed não possui os dias corretos para representá-los.

## Implementação

### Seed
Substituir a estrutura "1ª/2ª Semana do Natal" por registros condizentes com o
Tempo do Natal (dias 1–6; domingos são solenidades por identificador/dataFixa):

- **Oitava do Natal** (26–31/12): dias "da Oitava do Natal"
  (ex.: "Sexta-feira da Oitava do Natal"). Atenção aos dias 26–28/12 que são
  **festas** próprias (Santo Estêvão, São João, Santos Inocentes) — decidir se
  entram como dias próprios.
- **Tempo do Natal antes da Epifania**: "X-feira do Tempo do Natal antes da Epifania".
- **Tempo do Natal depois da Epifania**: "X-feira do Tempo do Natal depois da Epifania".

### Motor
`calcularSemanaEEspecial` (natal) deve classificar por faixa usando Epifania/Batismo:
- Oitava (26–31/12) → semana da Oitava.
- `>= 2/jan` e `< Epifania` → "antes da Epifania".
- `> Epifania` e `< Batismo` → "depois da Epifania".
- Epifania e Batismo seguem resolvidos por `identificador` (EPIFANIA/BATISMO_DO_SENHOR).

Cada faixa vira uma "semana" (`SemanasLiturgicas` com `tempo: 'natal'`) para o
lookup por `semana: { numero, tempo }` + `diaSemana` continuar funcionando.
Anos em que uma faixa não existir (ex.: Epifania em 2/jan sem "antes da Epifania";
Batismo na 2ª-feira sem "depois da Epifania") simplesmente não usam aquele registro.

## Perguntas em aberto (antes de implementar)

Decisões tomadas durante a implementação:

1. **Oitava**: nomenclatura por ordinal do dia — "Xº Dia na Oitava do Natal"
   (25/12 = 1º, 26/12 = 2º, ..., 31/12 = 7º). Registros como `dataFixa`
   (12-26..12-31), `tempo: 'natal'`, `ordemDestaque: 20` (féria privilegiada).
2. **Festas 26–28/12** (Santo Estêvão, São João, Santos Inocentes): **não**
   hardcoded no seed — cadastradas via admin (`/admin/dias`) como dia fixo
   (`dataFixa: '12-26'` etc., `tempo: 'natal'`, prioridade 45 = Festa). O gerador
   as associa automaticamente pela etapa de `dataFixa`, e a tela do dia mostra a
   festa como título e a oitava como subtítulo (maior `ordemDestaque` vence).
3. **Nomenclatura das faixas**: "X-feira do Tempo do Natal antes/depois da
   Epifania" (padrão "Segunda-feira/…/Sábado" do sistema). A Oitava (26–31/12)
   entrou no mesmo escopo.
4. **Semana**: cada faixa virou uma `SemanasLiturgicas` (`tempo: 'natal'`,
   numero 1 = antes, numero 2 = depois, dias 2ª a sábado).

## Testes
- `scripts/test-liturgical-calendar.ts` estendido: oitava via dataFixa
  (25–31/12), 03/01/2026 antes (semana 1), 05–10/01/2026 depois (semana 2),
  12/01/2026 = 1ª Semana do TC, 2024 (Batismo na 2ª-feira, sem "depois",
  09/01 = 3ª feira da 1ª Semana do TC), 2028 (Epifania em 02/01, sem "antes").
- Validado 2024–2030 e geração real em banco SQLite temporário (vínculos por ano,
  exemplos do usuário conferidos).

## Impacto operacional
- Não há mudança de schema (só dados do seed + lógica).
- Após implementar: `npm run db:seed` (migra: remove "1ª/2ª Semana do Natal" e
  cria oitava + faixas) e **reset dos anos** em `/admin/calendario` (regenera a
  tabela `Calendario`). Cadastrar as festas 26–28/12 em `/admin/dias`.
