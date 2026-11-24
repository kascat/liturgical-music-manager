---
description: "Importação inteligente de liturgia e cantos para uma data/semana (link do post + playlist)."
---

Carregue a skill `importacao-inteligente-liturgia-cantos` e execute o modo completo.

Se o dono não informou, pergunte **antes**:
1. a **data** ou **semana/dia litúrgico**;
2. o **link do post/lista de cantos** (se houver);
3. o **link da playlist** (se não estiver na legenda do post).

Fluxo obrigatório:
1. resolver o escopo (dias da data civil, ciclo A/B/C, par/ímpar, semana, formulários);
2. auditar/completar a **liturgia** do(s) dia(s) via JSON canônico/v3 + fontes, validar e importar
   o recorte (`liturgia:importar --only=...`, `--dry` antes);
3. extrair/casar os cantos (`cantos:preparar`, `cantos:descricoes`, `cantos:importar` dry-run);
4. decidir vínculos com `DiaConteudo`/Comuns/semana/tempo/`CantoConteudo`;
5. aplicar com backup, auditar similares e **não duplicar**;
6. desmarcar `naoListar` só quando o vínculo for seguro; o resto fica pendente com observação;
7. entregar relatório com **lista de dúvidas** e validações (testes/build/API/UI).

Não commitar nem fazer push sem o dono pedir.
