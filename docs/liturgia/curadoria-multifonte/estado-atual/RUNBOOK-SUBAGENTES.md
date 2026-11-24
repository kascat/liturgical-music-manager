# RUNBOOK — subagentes da extração da liturgia do Pocket Terço

> Protocolo operacional do **Modo A (subagentes)**. Regras litúrgicas completas em
> [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md) — este arquivo é o **checklist** que o orquestrador passa a
> cada subagente. Modos de execução e retomada: [`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md) §15.

## Papel de cada um

- **Orquestrador** (agente principal): divide o lote em **faixas de datas contíguas e
  disjuntas** (ex.: ~7–10 dias), dispara os subagentes em paralelo, agrega os resultados,
  valida os JSONs e atualiza `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`. **Não** processa datas.
- **Subagente `general`** (um por faixa): processa **somente** as datas da sua faixa, do mais
  recente ao mais antigo. Grava os `<slug>.json` e o marker do dia. **Não** edita
  `estado-atual/PROGRESSO-PT.md` nem `estado-atual/PENDENCIAS-PT.md`.

## Leitura obrigatória do subagente (antes de começar)

1. `regras/10-processo-extracao-pt.md` (inteiro; §§3–8 são as regras).
2. `regras/11-chaves-canonico-v2.md`.
3. `estado-atual/PENDENCIAS-PT.md` (padrões já conhecidos).
4. Exemplos prontos (em `dias/`): `tc-s22-qua.json`, `tc-s22-dom.json`, `sao-gregorio-magno-papa-e-doutor-da-igreja.json`.

## Regras de ouro (resumo — detalhe em INSTRUCOES)

- **Um canônico por DIA LITÚRGICO (`slug`)** em `dados/dias/<slug>.json`. Não
  existe arquivo por data.
- **Nunca `null`**: use `""`, `"*"` ou `[]`. `evidencias` sempre com a(s) data(s) que provam o item.
- `ciclo` = ano litúrgico **A/B/C** (começa no Advento); `ferial` = paridade do **ano civil**
  (**par = II, ímpar = I**). **Sempre confirmar por data no `liturgia-info`** (não presumir).
- **Féria do TC**: `primeira_leitura`/`salmo_1` variam por I/II; o resto `*`. Antífonas/coleta/
  ofertório/sobre-oferendas/após-comunhão = **extensão do domingo anterior** (observação
  "Extensão do Nº Domingo do TC (féria)"). O **Gradual da comunhão** pode ter variante
  **própria da féria** (`...-comunhao-feria-N-custom-*`).
- **Memória**: antífonas/orações próprias no `slug` do santo; **leituras ferais** no `slug` da
  féria (confirmar cruzando outro ano). Se for **liturgia totalmente própria**, tudo no santo.
- **Festa/Solenidade** que assume o dia: **tudo** no `slug` da celebração; a féria **não**
  recebe conteúdo naquele ano.
- **Domingo**: leituras/salmo/aclamação/evangelho com `ciclo` A/B/C; antífonas/coleta/
  oferendas/após-comunhão `*`.
- **Nunca** incluir o Creio no evangelho. Aclamação: refrão em `refrao`, versículo em `texto`.
  `texto` integral, sem rótulos de UI ("Graças a Deus", "Abstinência de carne", Homilia).
- **Merge criterioso**: se o item já existe e confere, **acrescente a data** em `evidencias`;
  se diverge, crie `variante`/`divergencias` — **nunca** remova conteúdo.
- **Não invente**: na dúvida, anote em `observacao` (item) ou `divergencias` (dia) e siga.

## Ferramentas

```bash
# Contexto (dias candidatos, prioridade, dimensões) — via Docker (Prisma local quebrado):
docker exec liturgical-music-dev ./node_modules/.bin/tsx sistema/scripts/liturgia-info.ts --data AAAA-MM-DD --texto
# Leitura do dia:
npx tsx sistema/scripts/liturgia-view.ts --data AAAA-MM-DD
# Cruzamento por slug (todas as datas/anos):
docker exec liturgical-music-dev ./node_modules/.bin/tsx sistema/scripts/liturgia-info.ts --slug <slug> --texto
# Montar féria a partir do domingo-base (opcional; formato em INSTRUCOES §15 e no cabeçalho do script):
node sistema/scripts/liturgia-assemble-feria.mjs <domingo-slug> <feria-slug> /tmp/<patch>.json
# Validar JSON:
node -e "JSON.parse(require('fs').readFileSync('dados/dias/<slug>.json','utf8'));console.log('ok')"

# Retomada (orquestrador): calcula o proxima_data a partir dos markers `_progresso/`
npx tsx sistema/scripts/liturgia-progresso.ts --inicio 2025-04-20 --texto
```

## Procedimento POR DIA (checkpoint obrigatório)

1. `liturgia-info --data` → identifique o dia-título (maior `ordemDestaque`) e os demais.
2. `liturgia-view --data` → leia o conteúdo.
3. Extraia itens e decida a associação (regras acima), cruzando outros anos quando preciso.
4. Grave/atualize **todos** os `<slug>.json` tocados pelo dia (arquivo completo, de uma vez).
5. **Só então** grave o marker `_progresso/<AAAA-MM-DD>.json`:
   `{ "data": "AAAA-MM-DD", "h1": "<h1 do PT>", "slugs": ["..."], "observacao": "" }`.
6. Só então passe para a data anterior.

> Marcadores disjuntos + faixas disjuntas ⇒ **nenhum subagente sobrescreve o outro**. O marker
> é gravado por último: ou o dia está inteiro, ou não conta. Crash no meio ⇒ perde-se, no
> máximo, o dia em andamento (retomada contígua).

## Relatório final do subagente (única mensagem)

- Datas processadas (nenhuma pulada), com **slugs + `<h1>`**.
- Achados notáveis (H1 divergente, provável Comum, divergência entre anos, >1 slug, seções vazias).
- Dúvidas não resolvidas (o orquestrador leva para `estado-atual/PENDENCIAS-PT.md`).
- **Não** editar `estado-atual/PROGRESSO-PT.md`/`estado-atual/PENDENCIAS-PT.md`.
