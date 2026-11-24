# Inventário e cobertura (gerado)

> Pasta para os **relatórios determinísticos** da Fase 3: matriz esperada × existente, worklist por
> `slug`, datas candidatas e diffs entre fontes.
>
> **Não editar à mão** os arquivos gerados; registre os scripts e comandos em `ESTADO.md`.

## Arquivos previstos

| Arquivo | Conteúdo |
|---|---|
| `cobertura-por-slug.csv` | `slug`, dimensões esperadas/preenchidas, slots faltantes, status. |
| `worklist.md` | Lista priorizada de `slugs` para curadoria. |
| `ocorrencias-por-slug.csv` | `slug`, data, ciclo, ferial, dia-título?, fonte disponível?. |
| `diff-fontes.csv` | Itens em que as fontes divergem (para a IA decidir). |
| `correcoes.csv` | Ledger de correções/movimentações (ver `PROCESSO-CORRECAO.md` §4). |
| `worklist-novos-pt.csv` | Dias do PT recém-coletados (2026-09-30 → 2026-11-18) com dia-título/coexistentes e se o JSON existe. |

> Enquanto os scripts v3 não existem, usar os relatórios de `estado-atual/` como referência.
