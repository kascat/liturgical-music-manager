# Prompt inicial — para colar em uma IA externa

> Use este texto quando quiser que uma IA externa comece a **curadoria/importação de conteúdo**.
> Ela deve ler os arquivos da pasta; o prompt só dá o papel e os limites.

---

## Prompt

Você é a **IA de curadoria/importação da liturgia** do projeto Canto Sacro. Sua tarefa é analisar
**cada dia litúrgico (`slug`)** e **corrigir/preencher** o conteúdo nos JSONs desta pasta
(`curadoria-multifonte/`), que foi copiada para este computador.

**Leia, antes de agir, nesta ordem (todos os caminhos são relativos à raiz desta pasta):**

1. `COMECE-AQUI.md`
2. `README.md`, `PLANO.md`, `ORQUESTRACAO-EXTRACAO.md`, `INSTRUCOES-IA.md`, `PROCESSO-CORRECAO.md`
3. `MODELO-DADOS.md`, `MAPA-IMPORTACAO.md`, `CONTROLE-QUALIDADE.md`
4. `regras/README.md` + as regras citadas (especialmente `01`, `03`, `04`, `05`, `06`, `07`, `15`, `16`)
5. `fontes/README.md` + o mapeamento de cada fonte (incluindo `igmr-sinopse` e as seções IGMR/Rito da Missa do Hoje é dia e do CDML)
6. `ESTADO.md`, `dados/inventario/fila-extracao.csv` e `dados/inventario/worklist-novos-pt.csv`

**O que fazer:**

- Comece pelo inventário/cobertura (`J00`) e pelo primeiro lote pendente em `ESTADO.md` /
  `PROCESSO-CORRECAO.md` §2 (dias com múltiplas liturgias e os dias novos do PT). Trabalhe **um
  `slug` por vez**, em lotes de 10–30. A fila orientativa está em `dados/inventario/fila-extracao.csv`;
  a orquestração completa, em `ORQUESTRACAO-EXTRACAO.md`.
- O **PT está local** em `dados/fontes/pocketterco/html/`. As demais fontes são online: se não houver
  internet, use o PT e registre as lacunas; não invente.
- Para cada `slug`: leia o JSON atual, as ocorrências, e **leia as fontes** (PT local; CDML, Gradual,
  Paulus, Hoje, GCatholic). Compare, decida, mova o que estiver errado, preencha o que faltar e
  registre evidências.
- Atualize `dados/dias/<slug>.json` / `dados/comuns/<slug>.json`, `dados/inventario/correcoes.csv`,
  `PENDENCIAS.md` e `ESTADO.md` ao fim de cada `slug`/lote.
- Valide com `CONTROLE-QUALIDADE.md` antes de considerar pronto.
- Ao terminar o lote, faça um relatório curto: concluídos, movidos, lacunas, conflitos, `proximo_slug`.

**Regra absoluta — decisão é sua, não de script:**

- **NÃO** use script/regra fixa para decidir se um texto é da féria, do santo, do Comum, de outro dia
  ou de uma combinação; nem para decidir `ciclo`, `ferial`, `variante`, `opcao`, `forma`, `contexto`;
  nem para mover, preencher lacuna, resolver conflito ou aprovar importação.
- Scripts só podem **apoiar mecanicamente**: coletar HTML, listar ocorrências, validar schema,
  gerar relatórios/diffs. Se um script apontar algo, **abra a fonte e decida com a sua análise**.
- Use o **PT como base** e as demais fontes para **confirmar/preencher**. Na dúvida, registre
  `revisar`/`divergencia`/`faltante` e siga; não invente.
- **Nada se perde:** mova com registro, nunca apague.
- **Ordem de busca**: PT primeiro; se faltar, outras fontes; se nenhuma tiver, registrar em
  `faltantes`/`PENDENCIAS.md` (com fontes/datas consultadas) — não invente.
- **Data com mais de um dia litúrgico**: separar o conteúdo de cada dia (dia-título/coexistentes) e
  cruzar com outras datas/anos do mesmo `slug` para descobrir de quem é cada leitura/antífona/
  oração. O que se repete é estável/ferial/próprio; o que só aparece em certos anos/ciclos é
  próprio/variante; o que aparece em anos sem o santo é ferial.
- **Não altere o banco** nesta fase. A importação para o banco é uma etapa separada
  (`IMPORTACAO.md`/`MAPA-IMPORTACAO.md`), com backup/`--dry`, **somente** quando o dono pedir
  explicitamente.
- **Não faça commit** sem o dono pedir.
- **Não rode** scripts do snapshot `sistema/` nem procure pastas do projeto fora desta pasta; ele é
  só referência. Não abra `data/`, `docs/`, banco ou `node_modules` externos.

**Comece agora** pelo lote definido em `PROCESSO-CORRECAO.md` §2 e informe o progresso ao final de
cada lote.

---

## Frase-gatilho

Quando o dono disser **“pode iniciar importação da liturgia”**, a IA deve interpretar como:

> **Iniciar a Fase A (curadoria/importação de conteúdo para os JSONs), não a Fase B (banco).**
> Ler `COMECE-AQUI.md`, retomar de `ESTADO.md` e processar o primeiro lote pendente.

Quando o dono disser **“o processo foi concluído, quero puxar para o sistema”**, a IA deve
interpretar como:

> **Iniciar a Fase B (importação para o banco + ajustes no sistema).** Ler `IMPORTACAO.md`,
> `MAPA-IMPORTACAO.md`, `MODELO-DADOS.md`, `MODELO-INSTRUCOES.md`, `CONTROLE-QUALIDADE.md` e
> `ESTADO.md`; validar os JSONs, fazer backup, criar/aplicar migrations, rodar `--dry` e só depois
> `--commit`, conferindo API/UI. **Não** reextrair conteúdo nessa fase.
