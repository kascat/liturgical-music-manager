---
description: "Inicia a curadoria/importação do conteúdo litúrgico (IA por slug, multifonte). NÃO importa para o banco."
---

O dono pediu para **iniciar a importação da liturgia**.

1. Leia **inteiro** `docs/liturgia/curadoria-multifonte/COMECE-AQUI.md` e
   `docs/liturgia/curadoria-multifonte/PROMPT-INICIAL.md`.
2. Depois leia, na ordem: `README.md`, `PLANO.md`, `INSTRUCOES-IA.md`, `PROCESSO-CORRECAO.md`,
   `MODELO-DADOS.md`, `MAPA-IMPORTACAO.md`, `CONTROLE-QUALIDADE.md`, `regras/README.md`,
   `fontes/README.md`, `ESTADO.md` (todos dentro de `docs/liturgia/curadoria-multifonte/`).
3. Retome de `ESTADO.md` e comece pelo primeiro lote pendente de `PROCESSO-CORRECAO.md` §2
   (dias com múltiplas liturgias + dias novos do PT; use
   `dados/inventario/worklist-novos-pt.csv`).
4. Trabalhe **um `slug` por vez**, em lotes de 10–30. Para cada item, **leia as fontes e decida com
   a sua inteligência**. **Nunca** use script/regra fixa para decidir associação, dimensão, Comum,
   movimento, lacuna ou conflito. Scripts só para coleta/validação/relatórios mecânicos.
5. Atualize `dados/dias/<slug>.json` / `dados/comuns/<slug>.json`, `dados/inventario/correcoes.csv`,
   `PENDENCIAS.md` e `ESTADO.md`. Valide com `CONTROLE-QUALIDADE.md`.
6. **Não altere o banco** e **não rode o importador para o banco** nesta fase. A importação para o
   banco é uma etapa separada (`IMPORTACAO.md`/`MAPA-IMPORTACAO.md`), só quando o dono pedir
   explicitamente. Não faça commit sem o dono pedir.
7. Ao fim de cada lote, informe: `slugs` concluídos, itens movidos, lacunas, conflitos e
   `proximo_slug`.
