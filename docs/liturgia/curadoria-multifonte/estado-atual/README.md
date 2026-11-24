# Snapshot do processo antigo (PT) — contexto

> **Caminhos:** todos os caminhos citados são relativos à raiz de `curadoria-multifonte/` (ver `MAPA-ARQUIVOS.md`).

> **Não é fonte de texto litúrgico.** São cópias dos relatórios/ledgers do processo PT para a IA
> entender o estado de entrada, os erros conhecidos e as pendências.
>
> **Tudo o que é necessário está nesta pasta.** Os caminhos citados nos documentos são relativos à
> raiz de `curadoria-multifonte/` (ex.: `dados/dias/`, `regras/10-processo-extracao-pt.md`).
> Se um documento histórico citar um arquivo que não existe aqui, ele é **histórico** e não é
> necessário para a curadoria (ver a coluna “Observação”).

## Arquivos

| Arquivo | O que é |
|---|---|
| `PROGRESSO-PT.md` | Ledger do sweep PT (pausado) — histórico. |
| `PENDENCIAS-PT.md` | Pendências/dúvidas do processo PT (#1–#24) — **insumo** para a curadoria. |
| `HANDOFF-GAPFILL.md` | Handoff do gap-fill/staging `dias-v2`, estado e decisões. |
| `PROCESSO-NORMALIZACAO.md` | Como os dados foram normalizados; regras e scripts. |
| `FALTANTES.md` / `FALTANTES.csv` | Worklist de cobertura (gerado). |
| `VALIDACAO.md` / `VALIDACAO.csv` | Relatório do validador (gerado). |
| `DUPLICADOS-FERIAS.md` | Duplicação féria↔domingo removida + casos mistos. |
| `DIVERGENCIAS-FERIAS.md` | Divergências féria × domingo (306). |
| `CROSS-CHECK-FERIAS.md` | Onde mais cada divergência aparece (Comum/outro dia). |
| `RUNBOOK-FALTANTES.md` | Protocolo do gap-fill (subagentes). |
| `RUNBOOK-SUBAGENTES.md` | Protocolo do sweep com subagentes. |
| `PLANO-PT-conteudo-por-dia.md` | Plano-mestre do conteúdo por dia. |
| `PLANO-PT-faltantes.md` | Plano do gap-fill por dia litúrgico. |
| `PLANO-PT-handoff.md` | Plano/handoff anterior. |
| `PLANO-PT-limpeza.md` | Plano de limpeza pós-conclusão. |
| `TEMPLATE-v2.json` | Template do canônico v2 (referência). |

## Como usar

- **Antes de decidir** um caso de féria × domingo, santo × Comum, formulário ou ciclo, consulte as
  pendências (#10–#24) e os relatórios.
- **Não** copie texto desses relatórios como se fosse fonte: eles citam trechos, mas a fonte é o
  HTML bruto em `dados/fontes/pocketterco/html/`.
- Se o processo antigo mudar, atualize este snapshot (ou registre que está defasado em
  `ESTADO.md`).
