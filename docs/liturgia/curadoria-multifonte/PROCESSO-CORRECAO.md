# Processo de correção e preenchimento — minucioso, por `slug`

> **Objetivo:** corrigir as associações erradas já existentes (texto da féria no santo, do santo na
> féria, do Comum no dia, item duplicado, item de outro dia etc.) e completar o que falta, usando o
> **PT como base** e as demais fontes para **confirmar/preencher**. Nada é apagado: o que muda de
> lugar é **movido** e registrado.
>
> Este runbook complementa [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md). O contrato de dados e importação
> está em [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md).

---

## 1. Princípios

1. **Um `slug` por vez, inteiro.** Não deixe arquivo pela metade.
2. **PT é a base**; CDML/Gradual/Paulus/Hoje **confirmam e preenchem**. Não substitua o PT por uma
   fonte secundária sem evidência.
3. **Toda mudança tem evidência**: outra ocorrência/ano, outra fonte, link de melodia, título do dia,
   regra do Missal.
4. **Nada se perde**: mover, registrar, não apagar.
5. **Dúvida não é certeza**: registre `revisar`/`divergencia`/`faltante` e siga.
6. **Não corrija “no escuro”** itens de dias com mais de uma liturgia; primeiro determine o
   dia-título/coexistentes.
7. **Depois de cada `slug`**, valide e grave o ledger.

---

## 2. Ordem de ataque (worklist)

Priorize, nesta ordem:

1. **Dias com mais de uma liturgia na mesma data** (féria + memória/festa; dois santos; formulários).
2. **Santos/memórias** cujos arquivos hoje contêm leituras ferais ou textos genéricos.
3. **Férias do Tempo Comum** com antífonas/orações que parecem do domingo (extensão) ou de santo.
4. **Comuns**: textos genéricos que estão no dia e deveriam estar no Comum; `categorias` faltantes.
5. **Formulários** (Vigília/Noite/Aurora/Dia), especialmente Natal e vigílias.
6. **Dias novos do PT** (2026-09-30 → 2026-11-18) e lacunas de ciclo/ferial.
7. **Vigília Pascal / Semana Santa / Advento 17–24 / Oitava de Natal** (estruturas especiais).
8. **Demais dias** (QA final).

O worklist detalhado pode ser gerado em `dados/inventario/worklist-novos-pt.csv` (já existe para os
dias novos) e, para o restante, em `dados/inventario/worklist.md` (a partir das ocorrências e dos
arquivos). O ledger de execução é `ESTADO.md`.

---

## 3.0 Regra de busca e desambiguação (obrigatória)

Ao processar um `slug`, siga esta ordem **sempre**:

1. **PT primeiro.** Procure o conteúdo no PT local, nas datas em que o `slug` ocorre. Se o PT não
   tiver o slot/dimensão, procure nas **outras fontes mapeadas** (`CDML`, `Gradual`, `Paulus`,
   `Hoje é dia`, `Liturgia.pt`, conforme o slot — ver `fontes/README.md` §2).
2. **Data civil com mais de um dia litúrgico.** Identifique o **dia-título** e os **coexistentes**
   (`dados/inventario/ocorrencias-por-slug.csv` e calendário). Leia as fontes e **separe** o que é de
   cada dia: leituras, salmo, aclamação, evangelho, antífonas, orações, Comum/ad libitum. **Não**
   atribua o bloco inteiro ao dia-título por comodidade.
3. **Cruzar com outras datas/anos do mesmo `slug`.** Use as ocorrências 2018–2030 para comparar o
   mesmo dia litúrgico em outros anos:
   - o que **se repete** tende a ser estável/ferial/próprio do dia;
   - o que **só aparece** em certos anos/ciclos é próprio/variante daquele ano/ciclo;
   - o que aparece em anos **sem o santo** é ferial (não do santo);
   - para **santos fixos**, **férias**, **domingos** e **solenidades móveis**, esse cruzamento revela
     de quem é cada texto.
4. **Decidir com evidência.** Cada item recebe `fonte`, `evidencias` e `status`; o que for de outro
   dia é **movido**; a movimentação vai para o `historico`, `dados/inventario/correcoes.csv` e
   `PENDENCIAS.md`.
5. **Lacuna real.** Só registre `faltantes` depois de esgotar 1–3, com `fontesConsultadas`,
   `datasConsultadas` e `status`. Se nenhuma fonte tiver o texto, ele fica na **lista de pendências**
   — **não invente**.
6. **Sem script.** A decisão é da IA; scripts só coletam/listam/validam/relatam.

> Resumo: **PT → outras fontes → cruzar datas/anos do mesmo `slug` → decidir → registrar lacuna
> só se não houver em nenhuma fonte.**

## 3. Pipeline por `slug` (auditoria + correção)

### 3.1 Carregar

- Linha do `slug` em `dados/referencia/dias-liturgicos.csv`.
- `dados/dias/<slug>.json` (v2/v3).
- Ocorrências do `slug` em `dados/inventario/ocorrencias-por-slug.csv` (2018–2030): ciclo, ferial,
  `isTitulo`, coexistentes na mesma data.
- Fontes mapeadas em `fontes/` (PT, CDML, Gradual, Paulus, Hoje, GCatholic).

### 3.2 Montar a matriz esperada

- Slots esperados (antífonas, coleta, leituras, salmo, aclamação, evangelho, ofertório, sobre as
  oferendas, comunhão, pós-comunhão, extras).
- Dimensões: A/B/C (domingos/solenidades), I/II (férias do TC), fixo (tempos fortes).
- Variantes/opções/forma/contexto.
- Comuns (`categorias`) e formulários.

### 3.3 Auditar item a item

Para cada item atual, responda:

1. **É do dia?** (próprio, extensão do domingo, Comum, ad libitum, outro dia)
2. **A dimensão está certa?** (`ciclo`, `ferial`, `variante`, `opcao`, `forma`, `contexto`)
3. **O slot/tipo/ordem está certo?**
4. **O texto/referência está íntegro?** (sem UI, sem Creio no evangelho, aclamação separada)
5. **Há evidência?** (`evidencias`, fonte, outra ocorrência)
6. **Há conflito?** (outra fonte/ano)

### 3.4 Heurísticas de suspeita (usar sempre)

| Sinal | Provável causa | Ação |
|---|---|---|
| Leitura/salmo do santo aparece na féria em outro ano (sem o santo) | Conteúdo ferial no arquivo do santo | Mover para a féria; no santo, manter só o próprio. |
| Antífona/oração genérica repetida em vários santos | Texto de **Comum** | Mover para `dados/comuns/<comum>.json`; adicionar `categorias` ao santo. |
| Link de melodia aponta para o **domingo da semana** | **Extensão** da féria | Manter na féria (ou remover e deixar herdar, conforme dedup); não é próprio do santo. |
| Item só aparece em anos em que um santo celebra | Próprio do santo | Manter no santo; registrar evidências. |
| Mesma data com dois dias litúrgicos e um bloco “estranho” | Conteúdo do **outro** dia | Separar por dia-título/coexistentes; mover o que for do outro. |
| Leituras de um lado, antífonas/orações de outro | Férial × santo | Leituras na féria; orações/antífonas no santo/Comum. |
| Item igual ao domingo na féria | Duplicação/ herança | Remover da féria e deixar a Regra I herdar; manter se for variante legítima. |
| Antífona com “ad libitum”/genérica | Comum/ad libitum | Mover para o Comum; `uso: "ad_libitum"` quando for o caso. |
| Texto pascal distinto (não só +Aleluia) | Contexto de tempo | `contexto.tempo: "pascal"`; não criar variante falsa. |
| Duas formas breve/longa | Forma de leitura | `forma: "breve"/"longa"`; não duplicar slot. |
| Rubrica (“não há antífona…”) | Dia sem o elemento | Gravar a rubrica em `texto` (é o que aparece). |
| Título do dia/fonte diverge do `slug` | Associação errada | Conferir calendário/dia-título; mover. |

### 3.5 Decidir

- **Manter** (com evidência) → `status: confirmado/corroborado`.
- **Mover** → remover do `slug` atual, adicionar no destino, registrar.
- **Virar variante/opção/forma/contexto** → criar item separado.
- **Mover para Comum** → item no Comum + `categorias` no santo.
- **Duplicação de domingo** → remover da féria se a herança cobre; anotar.
- **Lacuna real** → `faltantes` (após consultar todas as fontes).
- **Dúvida** → `status: "conflito"` + `divergencias` + `PENDENCIAS.md`.

### 3.6 Registrar

- No JSON: `historico` do dia/destino, `observacao` do item, `evidencias`, `fontes`.
- No ledger de correções: `dados/inventario/correcoes.csv` (ver §4).
- Em `PENDENCIAS.md`: movimentações e dúvidas abertas.

### 3.7 Validar e gravar

- Checklist de [`CONTROLE-QUALIDADE.md`](CONTROLE-QUALIDADE.md) §2.
- Sem `null`, sem chave duplicada, sem texto truncado, sem Creio no evangelho.
- Arquivo completo; atualizar `ESTADO.md`.

---

## 4. Ledger de correções

Arquivo: `dados/inventario/correcoes.csv` (cabeçalho abaixo; uma linha por achado).

```csv
data_analise,slug,slot,ciclo,ferial,variante,problema,decisao,slug_destino,evidencia,status
```

- `problema`: `ferial-no-santo`, `santo-na-feria`, `comum-no-dia`, `dia-errado`, `duplicado-domingo`,
  `dimensao-errada`, `forma`, `contexto`, `rubrica`, `fonte-divergente`, `faltante`, etc.
- `decisao`: `manter`, `mover`, `variante`, `comum`, `remover-heranca`, `registrar-faltante`.
- `status`: `aberta`, `resolvida`, `revisar`.
- O CSV é operacional; o `historico` do JSON é a prova por arquivo.

---

## 5. Casos especiais

### 5.1 Dois santos / combinação

- Mesmo Comum: Comum **uma vez**, nomes concatenados, plural em runtime (Regra V).
- Comuns diferentes: maior grau/próprio; o outro pode ser comemorado/omitido; não concatenar leituras.
- Formulário próprio combinado: só se o Missal/fonte trouxer; registrar como item/variante.
- Ver [`regras/15-comuns-regras-missal.md`](regras/15-comuns-regras-missal.md).

### 5.2 Férial × santo

- Leituras/salmo/aclamacção/evangelho: do **lecionário do dia** (féria), salvo leituras próprias do
  santo.
- Antífonas/orações: do **santo** (próprio ou Comum).
- Se o santo tem leituras próprias, elas substituem as da féria **naquele ano/grau**; registre a
  exceção e a dimensão.
- Comum: orações do santo/Comum; não copie texto do Comum para o santo.

### 5.3 Extensão (féria → domingo)

- Antífonas/orações do domingo podem ser repetidas na féria. O link de melodia para o domingo é
  indício.
- Se for igual ao domingo: remova da féria e deixe a herança (Regra I) — o dono já deduplicou 1.500
  itens; confira os 8 casos mistos.
- Se for variante própria da féria (ex.: gradual diferente): mantenha.

### 5.4 Formulários

- `natal-vigilia`, `natal-noite`, `natal-aurora`, `natal-do-senhor`/`adv-d24` etc. são `slugs`
  distintos.
- PT cobre parte; **Paulus** cobre Noite/Aurora/Dia; a **Vigília** segue sem fonte.
- Church/parish labels (“Missa da Noite”) não são confiáveis; confirme no calendário/Missal.

### 5.5 Vigília Pascal / Semana Santa

- `quar-s6-sab` é a Vigília Pascal; estrutura de 7 leituras + orações + cânticos/salmos + epístola +
  evangelho + extras.
- `canto_i` ≠ `salmo_i`; `oracao_i` após a leitura/salmo *i*.
- Revalidar a ordem completa; ver pendência #14.

### 5.6 Advento 17–24 / Oitava de Natal / Pós-Epifania

- Regras por **data**, não por semana; o `slug` por data x dia da semana pode ser ambíguo.
- Registrar `divergencias`/`observacao`; buscar confirmação em mais de um ano/fonte.

### 5.7 Pascal / Aleluia / Glória / Creio

- Aleluia pascal: dinâmico por tempo (Regra VI); texto-base não é reescrito, salvo se a fonte trouxer
  formulação pascal própria (`contexto.tempo`).
- Glória/Creio: por grau (motor); não inserir no texto.

### 5.8 Formas breve/longa e opções

- `forma: "breve"/"longa"`; `opcao` para alternativas da mesma fonte; `variante` para fonte.
- Não use `opção N` em `variante`.

---

## 6. Critério de “corrigido”

- [ ] Matriz esperada coberta ou lacuna justificada.
- [ ] Nenhum texto ferial no santo sem evidência de próprio; nenhum próprio na féria.
- [ ] Comuns/ad libitum vinculados; `categorias` corretas.
- [ ] Dimensões A/B/C e I/II corretas; formulários separados.
- [ ] Duplicações com o domingo resolvidas (herança × próprio).
- [ ] Movimentações registradas no CSV e no `historico`.
- [ ] Validador sem erros; avisos triados.
- [ ] `ESTADO.md` atualizado.

---

## 7. Lotes e retomada

- Lote pequeno (10–30 `slugs`) por sessão; um `slug` por vez.
- Checkpoint em `_progresso/<slug>.json` (opcional) e `ESTADO.md`.
- Subagentes: faixas disjuntas; não editam `ESTADO.md`/`PENDENCIAS.md` (orquestrador agrega).
- Não reprocessar um `slug` já concluído fora de QA.

---

## 8. Entregáveis

- `dados/dias/<slug>.json` e `dados/comuns/<slug>.json` corrigidos.
- `dados/inventario/correcoes.csv` com o histórico de correções.
- `PENDENCIAS.md` com movimentações/abertas.
- `ESTADO.md` com o progresso.
- Relatório de cobertura (`dados/inventario/cobertura.csv`, a gerar).
