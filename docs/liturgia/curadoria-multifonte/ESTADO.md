# ESTADO — ledger da curadoria multifonte

> **Ponto de retomada.** Atualize a seção *Estado* no mesmo passo em que gravar um arquivo de
> `slug`. Um `slug` só conta como concluído quando o JSON está completo e validado.
>
> Processo: [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md) · Plano: [`PLANO.md`](PLANO.md).

## Estado

```yaml
fase: 2
fase_nome: base de conhecimento e inventário (em andamento)
ultimo_slug: ""
proximo_slug: ""
slugs_concluidos: 0
slugs_total: 505          # 498 dias + 7 Comuns (snapshot atual)
lotes_concluidos: 0
atualizado_em: 2026-11-05
```

> `slugs_total` deve ser recalculado a partir do dataset canônico + Comuns no inventário (Fase 3).

## Fases

| Fase | Nome | Status |
|---|---|---|
| 0 | Fundação (pasta, cópias, modelo, instruções) | ✅ concluída (2026-10-29) |
| 1 | Mapeamento das fontes | ✅ concluída para as fontes atuais (2026-10-30); extensível a novas fontes |
| 2 | Base de conhecimento/regras consolidadas | 🟡 em andamento (regras + `15-comuns-regras-missal.md`) |
| 3 | Inventário e cobertura por `slug` | 🟡 em andamento (ocorrências 2018–2030, worklist dos novos PT; cobertura a gerar) |
| 4 | Coleta das fontes | ⬜ pendente |
| 5 | Curadoria por `slug` | ⬜ pendente |
| 6 | Validação final | ⬜ pendente |
| 7 | Importação para o banco | ⬜ pendente |
| 8 | Verificação no motor/UI | ⬜ pendente |

> **Cantos:** módulo separado (`cantos/`), com ledger próprio em
> [`cantos/ESTADO-CANTOS.md`](cantos/ESTADO-CANTOS.md). Não faz parte do `DiaConteudo`.

## Snapshot de entrada (2026-10-29)

- Snapshot do canônico do projeto em `dados/dias/`: **498 arquivos**.
- Snapshot dos Comuns em `dados/comuns/`: **7 arquivos**.
- HTML do PT: **2.148 arquivos** (2021-01-01 → 2026-11-18), em **cópia física** em
  `dados/fontes/pocketterco/html/` (~106 MB; ignorado pelo git local, mas presente para copiar a
  pasta a outra máquina).
- Dataset de dias: `dados/referencia/dias-liturgicos.csv` (629 dias) + fixos/móveis.
- Estado do processo antigo (referência): ver `estado-atual/` —
  - `FALTANTES.md`: 0 `gap-real`, 6 formulários ausentes, 23 `nao-ocorre-no-ciclo`,
    149 `sem-conteudo-proprio`, 475 completos (gerado 2026-10-16);
  - `VALIDACAO.md`: 505 arquivos, 0 erros, 51 avisos (gerado 2026-10-17);
  - BD (processo antigo): 5.726 itens / 505 dias (2026-10-17).

## Log

| Data | Ação | Detalhe |
|---|---|---|
| 2026-10-29 | Fundação | Pasta criada e **autossuficiente**: canônico/Comuns/dataset, regras e relatórios copiados, HTML do PT em cópia física, snapshot do código do sistema (`sistema/`), inventário de ocorrências 2018–2030 e modelo v3/runbook escritos. Nenhum conteúdo importado/alterado no sistema. |
| 2026-10-30 | PT atualizado | Coletados **50 dias novos** do PT (2026-09-30 → 2026-11-18) e copiados para a pasta; manifesto regenerado (**2.148 HTMLs**). |
| 2026-10-30 | Worklist novos PT | Gerado `dados/inventario/worklist-novos-pt.csv` (92 linhas, dias-título e coexistentes no período). |
| 2026-10-30 | Fase 1 (fontes) | Analisadas 5 fontes + GCatholic em `fontes/`; nenhuma descartada; matriz fonte × slot em `fontes/README.md`; criada `regras/15-comuns-regras-missal.md`; pendências #19–#25. |
| 2026-10-30 | Processo + import | Criados `PROCESSO-CORRECAO.md` (auditoria/minuciosidade), `MAPA-IMPORTACAO.md` (contrato de chaves→BD) e `dados/inventario/correcoes.csv`; prioridade confirmada: PT base, demais confirmam/preenchem. |
| 2026-10-30 | Entrada da IA | Criados `COMECE-AQUI.md`, `PROMPT-INICIAL.md`; regra explícita: **a IA decide cada item, scripts só apoiam**. |
| 2026-11-05 | Fonte IGMR | Adicionado PDF da IGMR — sinopse das três edições (112 pp., pt-PT) em `dados/fontes/igmr-sinopse/bruto/`; mapeamento em `fontes/igmr-sinopse.md`; referência normativa de estrutura/rubricas, não de textos diários. |
| 2026-11-05 | Pastoral da música | Avaliadas as seções IGMR/Rito da Missa do Hoje é dia e do CDML; criada `regras/16-pastoral-musica.md` com o mapa IGMR, avaliação das fontes e proposta de página de instruções para músicos; pendência #27. |
| 2026-11-05 | Orquestração da extração | Criados `ORQUESTRACAO-EXTRACAO.md` (inventário das fontes, alvos, associação de antífonas, protocolo de execução longa) e `dados/inventario/fila-extracao.csv` (jobs J00–J19); atualizados `MAPA-ARQUIVOS.md` e `COMECE-AQUI.md`; pendência #28. |
| 2026-11-05 | Handoff de importação | Criado `MODELO-INSTRUCOES.md` (JSON das instruções para músicos + tabela proposta); documentadas as frases-gatilho da Fase A (curadoria) e Fase B (importação para o banco) em `COMECE-AQUI.md`/`PROMPT-INICIAL.md`; handoff em `ORQUESTRACAO-EXTRACAO.md` §12; pendência #29. |
| 2026-11-05 | Notas de reconstrução | Criado `docs/liturgia/NOTAS-REFAZER-CODIGO.md` com o que descartar/reutilizar do experimento (migrations, motor, API, pages, scripts) e o schema final; decisão de manter a PROD estável e refazer a implementação limpa. |
| 2026-11-05 | Reset do código | Código experimental descartado do working tree; branch volta ao código da `main` (`5b750a3`). Cópias de referência em `docs/liturgia/referencia-codigo/`; notas em `docs/liturgia/NOTAS-REFAZER-CODIGO.md`. Docs/referências seguem untracked; não rodar `git clean -fd`. |
| 2026-11-09 | Cantos (fonte) | Analisado o **Hinário Católico** (índice bíblico-litúrgico com ~1.537 itens, antífonas, cantos, arranjos, partituras/vozes). Criados `fontes/hinario-catolico.md` e o módulo `cantos/` (modelo, processo, mapeamento, templates, prompt). Licença pendente #30. |
| 2026-11-09 | Fonte Liturgia.pt | Recebida a **coleção completa: 64 PDFs (~31 MB)** (Preliminares, Dominical A/B/C, Ferial tempos fortes/ímpar/par, Santoral meses/Comuns, Missas rituais/votivas/defuntos/diversas, Virgem Santa Maria). Apenas **3 amostras** foram extraídas/validadas (`pdftotext -layout`); o restante **não foi lido** (evitar contexto). É **pt-PT**: usar como conferência/estrutura, não texto canônico CNBB. Inventário em `dados/fontes/liturgia-pt-leccionarios/inventario.md`; pendência #33 parcial. |
