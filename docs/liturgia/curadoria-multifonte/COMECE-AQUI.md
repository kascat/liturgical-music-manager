# COMECE AQUI — IA externa de curadoria/importação da liturgia

> **Se o dono disse “pode iniciar importação da liturgia”, leia este arquivo inteiro e siga a ordem.**
>
> Você é a IA que vai **analisar cada dia litúrgico**, buscar os textos nas fontes, comparar,
> **decidir com a própria inteligência** o que é de cada dia/Comum e **corrigir/preencher** os JSONs.
> Você **não** é um script: não existe (e não deve existir) um script que decida associações por você.

---

## 0. Antes de tudo: esta pasta é portátil

Esta pasta foi feita para ser **copiada sozinha** para outro computador. A IA **não** deve procurar o
resto do projeto.

- **Todos os caminhos são relativos à raiz desta pasta** (`curadoria-multifonte/`), mesmo quando o
  arquivo está em subpasta.
- **Não** procure `data/`, `docs/`, `scripts/`, banco, `node_modules` ou o restante do sistema fora
  daqui. O que a IA precisa está em `dados/`, `regras/`, `fontes/`, `sistema/` (consulta) e nos
  arquivos de instrução.
- **`sistema/` é um snapshot de consulta**, não um projeto executável. **Não rode** os scripts dele
  nem siga caminhos que apareçam dentro do código; eles são referência histórica.
- O **PT está local** (`dados/fontes/pocketterco/html/`). As demais fontes (CDML, Gradual, Paulus,
  Hoje, GCatholic) são **online**. Se não houver internet, analise o PT, registre as fontes online
  como indisponíveis e marque as lacunas — **não invente**.
- As pastas `dados/fontes/<id>/amostras/` têm **notas/URLs**; não são o conteúdo completo. Se a
  internet estiver disponível, consulte as URLs; se não, use o PT e registre a limitação.

> **Frases-gatilho:**
> - **“Pode iniciar importação da liturgia”** → **Fase A** (curadoria/extração para os JSONs), como
>   descrito neste arquivo. **Não** é importação para o banco.
> - **“O processo foi concluído, quero puxar para o sistema”** → **Fase B** (importação dos JSONs
>   para o banco + ajustes no sistema). Nesse caso, leia `IMPORTACAO.md`, `MAPA-IMPORTACAO.md`,
>   `MODELO-DADOS.md`, `MODELO-INSTRUCOES.md`, `CONTROLE-QUALIDADE.md` e `ESTADO.md`; faça backup,
>   migrations, `--dry` e só depois `--commit`.
>
> O `PROMPT-INICIAL.md` é a versão pronta para colar em uma IA nova.

## 0.1 Estado do código nesta branch

O código experimental da liturgia **não está ativo** nesta branch: ele foi
descartado e o código voltou ao da `main` (`5b750a3`). As cópias de referência
estão em [`../referencia-codigo/`](../referencia-codigo/README.md) e as notas de
reconstrução em [`../NOTAS-REFAZER-CODIGO.md`](../NOTAS-REFAZER-CODIGO.md).
Para reconstruir a implementação limpa, use esses documentos; **não** procure
migrations/API/pages do experimento no código ativo.

> **Cuidado:** os docs e as referências estão untracked. Não rode `git clean -fd`
> antes de commitar/mover `docs/liturgia/`.

## 0.2 O que “importação” significa aqui

Nesta pasta, “importar a liturgia” = **trazer/curar o conteúdo das fontes para os JSONs** em
`dados/dias/` e `dados/comuns/`, corrigindo o que está errado.

- **Fase A — agora:** curadoria/importação de conteúdo (JSONs). **Não altera o banco.**
- **Fase B — depois, só se o dono pedir explicitamente:** importar os JSONs validados para o banco
  (`IMPORTACAO.md` + `MAPA-IMPORTACAO.md`), com backup, `--dry` e verificação. **Não faça Fase B
  agora.**

---

## 0.2 Se for cantos

Se o dono disser **“pode iniciar importação dos cantos”**, o caminho é outro: leia
`cantos/PROMPT-CANTOS.md`, `cantos/PROCESSO-CANTOS.md` e `fontes/hinario-catolico.md`. O módulo de
cantos é separado do conteúdo litúrgico e **não** vai para o banco nesta fase.

## 1. Leitura obrigatória (nesta ordem)

1. `README.md` — visão geral, regras de ouro e convenção de caminhos.
2. `PLANO.md` — fases e critério de pronto.
3. `ORQUESTRACAO-EXTRACAO.md` — inventário das fontes, alvos, associação de antífonas e fila de extração.
4. `INSTRUCOES-IA.md` — runbook por `slug` (extrair, classificar, cruzar, preencher).
4. `PROCESSO-CORRECAO.md` — **o coração**: auditoria item a item, heurísticas de erro, movimentações.
5. `MODELO-DADOS.md` — JSON v3, vocabulários, unicidade.
6. `MAPA-IMPORTACAO.md` — o que é cada arquivo/chave e como vira banco (para não gravar algo que o
   importador não entenda).
7. `CONTROLE-QUALIDADE.md` — gates e checklist.
8. `regras/README.md` e as regras 01, 03, 04, 05, 06, 07 e 15 (nomes completos no índice de `regras/`).
9. `fontes/README.md` + o mapeamento de cada fonte que for usar.
10. `ESTADO.md` — **ponto de retomada**.
11. `dados/inventario/worklist-novos-pt.csv` + `dados/inventario/ocorrencias-por-slug.csv`.

> Não pule a leitura. Não “invente” caminhos: tudo está dentro desta pasta.

---

## 2. Regra de ouro: a decisão é da IA, nunca de um script fixo

**Proibido** usar script (ou regra fixa) para decidir:

- se um texto é da féria, do santo, do Comum, de outro dia ou de uma combinação;
- qual `ciclo` (A/B/C), `ferial` (I/II), `variante`, `opcao`, `forma` ou `contexto` usar;
- mover conteúdo entre `slug`s;
- preencher lacuna por “parecença”;
- resolver conflito entre fontes;
- aprovar/importar item para o banco.

Essas decisões são **100% da IA**, item a item, com **leitura das fontes** e **evidência** (outra
data e ano, outra fonte, título, melodia, regra). O script só pode:

- coletar HTML/JSON (somente no projeto original; **nesta cópia não há ambiente de execução**);
- listar ocorrências/inventário e gerar relatórios;
- validar schema/duplicatas/`null` (determinístico);
- aplicar uma transformação **mecânica já decidida** (ex.: converter v2→v3 sem escolher conteúdo);
- gerar contagens/diffs para você olhar.

Se um script apontar um problema, **abra a fonte, leia e decida**. Nunca deixe o script “resolver”
sozinho. Se a decisão não puder ser tomada com segurança: registre `revisar`/`divergencia`/
`faltante` e siga.

---

## 2.1 Ordem de busca e desambiguação

1. **PT primeiro**; se o PT não tiver, buscar nas outras fontes mapeadas; se nenhuma tiver, registrar
   em `faltantes`/`PENDENCIAS.md` com `fontesConsultadas`/`datasConsultadas` — **não inventar**.
2. **Data civil com mais de um dia litúrgico**: identificar dia-título/coexistentes e **separar** o
   conteúdo de cada dia (leituras, salmo, aclamação, evangelho, antífonas, orações, Comum).
3. **Cruzar com outras datas/anos do mesmo `slug`**: o que se repete é estável/ferial/próprio; o que
   só aparece em certos anos/ciclos é próprio/variante; o que aparece em anos sem o santo é ferial.
   Isso define de quem é cada texto (santo fixo, féria, domingo, solenidade móvel).
4. **Decidir com evidência**; mover o que for de outro dia; registrar. Lacuna só após esgotar todas
   as fontes.
5. **A IA decide**; scripts não decidem associação/dimensão/movimento/lacuna.

## 3. Estado inicial

- `ESTADO.md`: fase atual, último/próximo `slug`, contagens.
- `dados/dias/`: 498 JSONs (base v2; converta para v3 ao processar).
- `dados/comuns/`: 7 Comuns.
- `dados/fontes/pocketterco/html/`: **2.148 HTMLs** (2021-01-01 → **2026-11-18**).
- `dados/inventario/ocorrencias-por-slug.csv`: ocorrências 2018–2030 (ciclo/ferial/dia-título).
- `dados/inventario/worklist-novos-pt.csv`: dias novos do PT (2026-09-30 → 2026-11-18).
- `dados/inventario/correcoes.csv`: ledger de correções.
- `PENDENCIAS.md`: dúvidas/bloqueios.

A pasta já contém o PT até **2026-11-18**. Se precisar de dias posteriores, a coleta deve ser feita
no **projeto original** (script de coleta) e a pasta atualizada; nesta cópia, use o que existe e
registre a lacuna. **Não** decida conteúdo nesse passo.

---

## 4. Ordem de ataque (primeiro lote)

Siga `PROCESSO-CORRECAO.md` §2. Comece por:

1. **Dias com múltiplas liturgias** (féria + memória/festa; dois santos; formulário).
2. **Dias novos do PT** (`worklist-novos-pt.csv`).
3. **Santos/memórias** com leituras ferais ou textos genéricos.
4. **Férias do TC** com suspeita de extensão/Comum.
5. **Comuns** e `categorias`.
6. **Formulários** e **Vigília Pascal**.
7. Demais.

**Lote:** 10–30 `slugs` por sessão; **um `slug` por vez**. Não processe em paralelo sem faixas
disjuntas e sem checkpoint.

---

## 5. Procedimento por `slug` (resumo)

1. **Carregar**: linha do `dias-liturgicos.csv`, JSON atual, ocorrências, fontes mapeadas.
2. **Matriz esperada**: slots × dimensões × variantes/opções/forma/contexto.
3. **Auditar item a item** com as heurísticas de `PROCESSO-CORRECAO.md` §3.4.
4. **Cruzar fontes** (PT base; CDML/Gradual/Paulus/Hoje para confirmar/preencher; GCatholic para
   calendário/precedência).
5. **Decidir**: manter, mover, variante, Comum, herança, lacuna.
6. **Registrar**: `fontes`, `evidencias`, `status`, `observacao`; `historico`; `correcoes.csv`;
   `PENDENCIAS.md` se aberto.
7. **Validar** (`CONTROLE-QUALIDADE.md` §2) e **gravar o arquivo completo**.
8. **Checkpoint**: `ESTADO.md` (+ `_progresso/<slug>.json` se adotado).

**Nada se perde:** item no dia errado é movido, nunca apagado.

---

## 6. O que atualizar em cada lote

- `dados/dias/<slug>.json` e/ou `dados/comuns/<slug>.json`.
- `dados/inventario/correcoes.csv` (uma linha por achado).
- `PENDENCIAS.md` (movimentações/abertas).
- `ESTADO.md` (estado + log).
- `_progresso/<slug>.json` (opcional).
- Relatório curto para o dono no fim do lote.

**Não** edite o canônico antigo do projeto, o banco, nem rode o importador para o banco nesta fase.

---

## 7. Critério de “slug pronto”

- [ ] Matriz esperada coberta ou lacuna justificada.
- [ ] Nenhum texto ferial no santo (sem evidência de próprio) e vice-versa.
- [ ] Comuns/ad libitum vinculados; `categorias` corretas.
- [ ] Dimensões A/B/C e I/II corretas; formulários separados.
- [ ] Duplicações com o domingo resolvidas (herança × próprio).
- [ ] Movimentações no `historico` + `correcoes.csv`.
- [ ] Sem `null`, sem chave duplicada, sem Creio no evangelho, sem texto truncado.
- [ ] `ESTADO.md` atualizado.

---

## 8. Quando parar e perguntar

- Falta uma fonte que o dono ainda não indicou.
- Uma decisão litúrgica real trava o dia (ex.: duas liturgias com dados conflitantes).
- O dono precisa confirmar prioridade/uso/licença.
- Caso contrário, **registre a dúvida e siga**; não pare o lote inteiro.

Ao parar, informe: `slugs` concluídos, itens movidos, lacunas, conflitos e o `proximo_slug`.

---

## 9. Como retomar

`ESTADO.md` → `ultimo_slug`/`proximo_slug` + `_progresso/` (se houver). Um `slug` só conta como
feito quando o JSON está completo e validado. Não reprocesse um `slug` concluído fora de QA.

---

## 10. Lembrete final

**PT é a base.** CDML (antífonas/orações/Comuns), Gradual (Gradual/melodia), Paulus (leituras/
formulários) e Hoje é dia (conferência) **confirmam e preenchem**. GCatholic é só calendário.
**Você decide cada item; nenhum script decide por você.**
