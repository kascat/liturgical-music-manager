# Fonte — GCatholic (calendário)

> **id:** `gcatholic` · **tipo:** site de calendário · **idioma:** pt-BR (há EN/ES)
> **Status:** ✅ já incorporada · **Decisão:** **manter como referência de calendário/precedência**;
> **não** é fonte de texto litúrgico.

## 1. Acesso

- Página anual: `https://gcatholic.org/calendar/AAAA/BR-pt` (ex.: `2026/BR-pt`).
- iCal: `https://gcatholic.org/calendar/ics/AAAA-pt-BR.ics?v=3`.
- Navegação por ano (2025/2027) e links para santos, dioceses e igrejas.
- No projeto, as fontes foram salvas em:
  `dados/referencia/calendario-gcatholic/`
  (`2025-pt-BR.ics`, `2026-pt-BR.ics`, `2027-pt-BR.ics`, `2028-pt-BR.{csv,html,md}`,
  `2029-pt-BR.{csv,html,md}`).
- O dataset consolidado é `dados/referencia/dias-liturgicos.csv` (629 dias), que é a fonte de
  `DiasLiturgicos`; o GCatholic é a origem/referência.

## 2. Cobertura

- **Todos os dias do ano**, com celebração principal, memórias/festas/solenidades, grau (S/F/M/m),
  tempo litúrgico e dias coexistentes.
- **Não** traz textos de leituras, antífonas, orações ou evangelho.
- Links para páginas de santos/igrejas (biografia/contexto), não para a liturgia da Missa.

## 3. O que fornece bem

- **Datas e precedência**: qual celebração é o dia-título, quais memórias/festas coexistem, quais
  foram transferidas (ex.: São Pedro e Paulo, Assunção, Epifania).
- **Calendário de referência** para conferir o dataset e o motor.
- **Cobertura anual** e navegação por ano.
- **iCal** para importação/checagem.

## 4. O que **não** fornece

- Texto litúrgico (leituras, salmos, antífonas, orações, evangelho).
- Detalhe de formulários (Vigília/Noite/Aurora/Dia) além do nome/celebração.
- Latim ou melodia.

## 5. Como usar na curadoria

1. Conferir **quando** um `slug` ocorre e qual é o **dia-título**/coexistentes.
2. Conferir **precedência/transferências** antes de associar conteúdo.
3. **Nunca** usar como fonte de texto; para texto, use PT/CDML/Paulus/Hoje/Gradual.
4. Se precisar de anos novos, baixar o `.ics`/página e atualizar o dataset; registrar a data.

## 6. Decisão

**Manter** como fonte de **calendário/precedência** (já incorporada). **Não descartar.** Não é fonte
de conteúdo litúrgico.
