# Plano: Semanas do Tempo Comum (fronteira da semana)

**Status:** ✅ **implementado** — `calcularSemanaTempoComum` em
`server/utils/liturgical-calendar.ts` (regra "domingo inicia a semana").
**Área:** `calcularSemanaTempoComum` em `server/utils/liturgical-calendar.ts`.

---

## Problema

A semana do Tempo Comum "avança" na segunda-feira após o domingo, mas o correto é
que **o domingo inicia a semana** (a semana vai de domingo a sábado). Ou seja, os
dias após o domingo devem continuar na mesma semana.

Exemplos relatados (2026):
- `19/07/2026` → "Domingo da 16ª Semana do Tempo Comum" ✅
- `20/07/2026` → "Segunda-feira da **17ª** Semana do Tempo Comum" ❌
  (deveria ser **16ª**, pois a 16ª semana vai de 19/07 (dom) a 25/07 (sáb)).

## Causa

Em `calcularSemanaTempoComum` a fronteira da semana está invertida:

- **2ª parte (após Pentecostes)**: usava o domingo que **encerra** a semana
  (`addDias(d, 7 - dow)`). Assim a 2ª-feira após um domingo caía na semana do
  **próximo** domingo (ex.: 20/07 → 17ª).
- **1ª parte (após o Batismo)**: usava `floor(diff/7) + 2` para todos os dias,
  deslocando as 2ªª-feiras da semana correta em +1 (ex.: 12/01/2026 caía como 2ª
  semana quando deveria ser 1ª).

Os demais tempos (Advento, Quaresma, Páscoa) **não** têm esse bug — suas fórmulas
já estão ancoradas num domingo inicial e produzem a convenção "domingo inicia a semana".

## Correção proposta (validada com a fórmula abaixo)

Ancorar pela **domingo que inicia a semana** de cada data: `weekSunday = d - dow(d)`.

**1ª parte** (`d >= dia após o Batismo && d < Quarta de Cinzas`):
```
weekSunday = d - dow(d)
se weekSunday < inicioTC1 → semana 1        // 1ª semana é parcial (sem domingo)
firstSunday = inicioTC1 + (7 - dow(inicioTC1))   // sempre o "2º Domingo"
semana = 2 + floor((weekSunday - firstSunday) / 7)
```

**2ª parte** (`d > Pentecostes`):
```
weekSunday = d - dow(d)
domingosAteFim = floor((cristoRei - weekSunday) / 7) + 1
semana = 34 - (domingosAteFim - 1)
```

Resultados validados (2024–2030, sem alterar código):

| data | semana (proposta) | observação |
|---|---|---|
| 2026-07-19 | 16 | 16º Domingo ✅ |
| 2026-07-20 | **16** | continua a 16ª semana ✅ (fix do bug) |
| 2026-07-26 | 17 | ✅ |
| 2026-10-13 | 28 | (28º Domingo = 11/10) |
| 2026-11-16 | 33 | (33º Domingo = 15/11) |
| 2026-11-22 | 34 | Cristo Rei ✅ |
| 2026-05-25 | 8 | 2ª-feira após Pentecostes (semana 8) |
| 2026-01-12 | 1 | 1ª semana (parcial, sem domingo) ✅ |
| 2026-01-18 | 2 | 2º Domingo ✅ |
| 2026-01-19 | 2 | ✅ |
| 2024-01-09 | 1 | Batismo na 2ª-feira (início em 3ª-feira) ✅ |
| 2024-01-15 | 2 | ✅ |
| Cristo Rei 2024–2030 | 34 | sempre ✅ |

## Impacto nos testes existentes

`npm run test:liturgical` tem expectativas que **precisarão ser atualizadas** com a
correção (valores antigos → novos):
- `TC 2026-05-25 = semana 9` → **8**
- `TC 2026-10-13 = semana 29` → **28**
- `TC 2026-11-16 = semana 34` → **33** (a 34ª semana em 2026 começa em 22/11)

## Implementação

1. `calcularSemanaTempoComum` (1ª e 2ª parte) ancorada em `weekSunday = d - dow(d)`.
   - **Ajuste fino**: `firstSunday = addDias(inicioTC1, 7 - dow(inicioTC1))` (e não
     `+6` fixo) para os anos em que o Batismo cai na 2ª-feira (Epifania ≥ 7/jan —
     ex.: 2024 e 2029), quando `inicioTC1` é 3ª-feira e `+6` cairia na 2ª-feira.
2. Testes (`scripts/test-liturgical-calendar.ts`): expectativas atualizadas e
   regressões adicionadas (19→20/07/2026 = 16; 12/01/2026 = 1, 18 e 19/01/2026 = 2;
   Batismo na 2ª-feira 2024: 09/01 = 1 e 15/01 = 2).
   - Além das 3 esperadas, `2024-05-20` mudou **8 → 7** (a semana de Pentecostes
     2024 tem 27 domingos até Cristo Rei; 34 − 27 = 7). A lista do plano original
     não cobria esse caso.
3. Validado 2024–2030: Cristo Rei sempre 34; todos os dias de cada semana
   (dom–sáb) compartilham o mesmo número; `npm run test:liturgical` verde
   (199 verificações).

## Impacto operacional

- Sem mudança de schema; sem necessidade de re-rodar o seed.
- Após implementar: **reset dos anos** em `/admin/calendario` para regenerar a
  tabela `Calendario` com a numeração correta.

## Como validar neste ambiente (gotchas locais)

- **Testes**: rodam no host, sem build/seed → `npm run test:liturgical`
  (usa `tsx --tsconfig .nuxt/tsconfig.json scripts/test-liturgical-calendar.ts`).
- **Build** (`npm run build`): `node_modules/` e `.nuxt/` pertencem ao root (criados
  pelo container). O build precisa rodar via Docker:
  `docker run --rm -v "$PWD:/app" -w /app node:20-slim bash -c "apt-get update -qq && apt-get install -y -qq openssl ca-certificates >/dev/null 2>&1; npm run build"`.
  ⚠️ **Após um build, remover `.nuxt` e `.output`** (via Docker, pois são root):
  `docker run --rm -v "$PWD:/app" -w /app node:20-slim rm -rf .nuxt .output`.
  Do contrário o `nuxt dev` (dev flow via `./devops/start-dev.sh`) quebra com
  "Package import specifier #internal/nuxt/paths is not defined".
- **Prisma no host não funciona** (engine é gerado para o container, openssl 3.0.x).
  Comandos de banco (migrate/seed) devem rodar dentro do container:
  `docker compose -f docker-compose.dev.yml exec app ./node_modules/.bin/tsx prisma/seed.ts`.
- O seed **não** precisa ser re-rodado para correções só de cálculo.
