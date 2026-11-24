# Mapa de importação — arquivos, chaves e banco de dados

> **Contrato de dados** entre a curadoria e o sistema. Diz **o que é cada arquivo**, **o que significa
> cada chave** e **como ela vira coluna/tabela** no banco. A execução (backup, `--dry`, migrations,
> rollback) está em [`IMPORTACAO.md`](IMPORTACAO.md). O modelo conceitual está em
> [`MODELO-DADOS.md`](MODELO-DADOS.md).

---

## 1. Arquivos de entrada

| Arquivo | Papel | Importar? |
|---|---|---|
| `dados/dias/<slug>.json` | Conteúdo do dia litúrgico (v3). | **Sim** → `DiaConteudo` + `DiasLiturgicos`. |
| `dados/comuns/<slug>.json` | Conteúdo de um Comum (dia sintético). | **Sim** → `DiaConteudo` (dia `tipo='comum'`). |
| `dados/referencia/dias-liturgicos.csv` | Dataset canônico de dias (slug/tipo/nome/grau/cor/tempo/regra). | **Sim** → `DiasLiturgicos` (via seed/sync). |
| `dados/inventario/ocorrencias-por-slug.csv` | Ocorrências 2018–2030 (data, ciclo, ferial, dia-título). | **Não** (referência de curadoria). |
| `dados/inventario/correcoes.csv` | Ledger de correções/movimentações. | **Não** (auditoria). |
| `dados/inventario/cobertura.csv` | Cobertura esperada × preenchida. | **Não** (relatório). |
| `fontes/`, `regras/`, `estado-atual/` | Mapeamento, regras e histórico. | **Não**. |

---

## 2. JSON do dia — chaves de topo

| Chave | Tipo | Obrigatória | Significado | Destino no BD |
|---|---|---|---|---|
| `schemaVersion` | string | sim | Versão do modelo (`curadoria-multifonte-1`). | Ignorado no import (ou `DiaConteudo` metadata). |
| `slug` | string | sim | `DiasLiturgicos.slug`. | `DiaConteudo.diaSlug` + resolução de `diaId`. |
| `nome` | string | sim | Nome do dia. | `DiasLiturgicos.nome` (confere/atualiza no sync). |
| `tipo` | string | sim | `fixo`/`movel`/`estrutural`/`comum`. | `DiasLiturgicos.tipo`. |
| `grau` | string | não | `S`/`F`/`M`/`m`/`""`. | `DiasLiturgicos.grau`. |
| `cor` | string | não | Cor litúrgica. | `DiasLiturgicos.cor`. |
| `tempo` | string | não | `advento`/`natal`/`quaresma`/`pascal`/`tempo_comum`. | `DiasLiturgicos.tempo`. |
| `semanaSlug` | string | não | Semana do tempo (`tc-s27` etc.). | `DiasLiturgicos.semanaSlug`. |
| `categorias` | string[] | não | Comuns aplicáveis ao santo. | `DiasLiturgicos.categorias` (JSON-string). |
| `nomeLiturgicoCurto` | string | não | Nome para substituir `(Nome)` no Comum. | **Nova coluna** `DiasLiturgicos.nomeLiturgicoCurto`. |
| `atualizadoEm` | string | sim | Data da última curadoria. | Ignorado (ou auditoria). |
| `cobertura` | objeto | sim | Status/matriz de cobertura. | **Não** (auditoria; opcional em tabela de curadoria). |
| `itens` | array | sim | Itens de conteúdo. | `DiaConteudo` (uma linha por item). |
| `faltantes` | array | não | Lacunas reais. | **Não** (auditoria; opcional tabela). |
| `divergencias` | array | não | Conflitos/observações de curadoria. | **Não** (ou tabela de auditoria). |
| `historico` | array | não | Movimentações/correções. | **Não** (auditoria). |

---

## 3. JSON do dia — chaves de `itens[]`

| Chave | Tipo | Obrigatória | Significado | `DiaConteudo` (atual) | Ação |
|---|---|---|---|---|---|
| `id` | string | sim | Chave legível (`slug:slot:ciclo:ferial:variante:ordem:opcao`). | — | Ignorar (a chave real é a do BD). |
| `slot` | string | sim | Papel litúrgico (`primeira_leitura`, `salmo_1`, `antifona_entrada`…). | `slot` | Direto. |
| `tipo` | string | sim | Classe (`leitura`, `salmo`, `canto`, `evangelho`, `aclamacao`, `sequencia`, `oracao`, `antifona_*`, `coleta`, `sobre_oferendas`, `apos_comunhao`, `extra`). | `tipo` | Direto. |
| `ordem` | number | sim | Ordinal litúrgico (leitura/salmo/oração; `0` em antífonas; `8` Epístola). | `ordem` | Direto. |
| `opcao` | number | sim | Índice da alternativa dentro de `slot|variante|ordem`. | `opcao` | Direto. |
| `variante` | string | sim | **Fonte**: `""`/`missal`/`gradual`/`gradual_simplex`. | `variante` | Direto. |
| `uso` | string | sim | `""`/`ad_libitum`. | `uso` | Direto. |
| `forma` | string | não | `""`/`longa`/`breve`. | — | **Nova coluna** `forma`. |
| `contexto` | objeto | sim | `{ tempo, nota }` (ex.: `pascal`). | — | **Nova coluna** `contextoTempo` (e `nota` em `observacao`). |
| `ciclo` | string | sim | `*`/`A`/`B`/`C`. | `ciclo` | Direto. |
| `ferial` | string | sim | `*`/`I`/`II`. | `ferial` | Direto. |
| `referencia` | string | não | Referência bíblica/litúrgica. | `referencia` | Direto. |
| `titulo` | string | não | Rótulo do bloco. | `titulo` | Direto. |
| `refrao` | string | não | Salmo/aclamação: refrão. | `refrao` | Direto. |
| `texto` | string | sim | Texto vernáculo integral (ou rubrica). | `texto` | Direto. |
| `textoLatim` | string | não | Texto latino. | `textoLatim` | Direto. |
| `video` | string | não | URL de vídeo do salmo. | — | **Nova coluna** `video` (hoje ia em `observacao`). |
| `melodia` | string | não | URL de melodia/partitura da antífona. | — | **Nova coluna** `melodia` (hoje ia em `observacao`). |
| `partitura` | string | não | URL de partitura. | — | **Nova coluna** `partitura`. |
| `fonte` | string | sim | Id da fonte principal (`pocketterco`, `cdml-musicaliturgica`…). | `fonte` | Direto. |
| `fontes` | array | sim | Proveniência completa (`id`, `url`, `data`, `resultado`, `confianca`). | `fonteId`? | **Não persistir** no `DiaConteudo` (ou `DiaConteudoFonte`). |
| `evidencias` | string[] | sim | Datas que provam o item. | — | **Não** (auditoria). |
| `status` | string | sim | `confirmado`/`corroborado`/`conflito`/`revisar`. | — | **Não** (ou `status` de curadoria). |
| `observacao` | string | não | Notas de curadoria. | `observacao` | Direto (append, não sobrescrever). |

### 3.1 Chave lógica / unicidade

- `slug + ciclo + ferial + slot + variante + ordem + opcao` (+ `forma`/`contextoTempo` quando
  distinguirem).
- O BD atual tem `@@unique([diaSlug, ciclo, ferial, slot, variante, ordem, opcao])`. Se `forma` ou
  `contextoTempo` passarem a distinguir itens, **incluir na chave** ou criar um `contextoChave`.

---

## 4. JSON do Comum

Mesmas chaves do dia, com:

- `tipo: "comum"`;
- `categorias: []`;
- itens com `uso: "ad_libitum"` quando for o caso;
- marcadores `(Nome)`/`(N.)` preservados no `texto`;
- sem `Calendario` (não entra na tabela de datas).

---

## 5. Mapeamento para o schema atual

### 5.1 `DiasLiturgicos`

| JSON/CSV | Coluna |
|---|---|
| `slug` | `slug` |
| `tipo` | `tipo` |
| `nome` | `nome` |
| `semanaSlug` | `semanaSlug` |
| `tempo` | `tempo` |
| `grau` | `grau` |
| `cor` | `cor` |
| `categorias` | `categorias` (JSON-string) |
| `nomeLiturgicoCurto` | **nova** `nomeLiturgicoCurto` |

### 5.2 `DiaConteudo`

| JSON | Coluna |
|---|---|
| `slug` | `diaSlug` + `diaId` (lookup) |
| `slot` | `slot` |
| `tipo` | `tipo` |
| `ordem` | `ordem` |
| `opcao` | `opcao` |
| `variante` | `variante` |
| `uso` | `uso` |
| `forma` | **nova** `forma` |
| `contexto.tempo` | **nova** `contextoTempo` |
| `ciclo` | `ciclo` |
| `ferial` | `ferial` |
| `referencia` | `referencia` |
| `titulo` | `titulo` |
| `refrao` | `refrao` |
| `texto` | `texto` |
| `textoLatim` | `textoLatim` |
| `fonte` | `fonte` |
| `observacao` | `observacao` |
| `video` | **nova** `video` |
| `melodia` | **nova** `melodia` |
| `partitura` | **nova** `partitura` |
| `fontes` | `fonteId`/tabela de proveniência (opcional) |
| `evidencias` | não persistir (auditoria) |
| `status` | não persistir (ou coluna de curadoria) |

---

## 6. Colunas/tabelas propostas (migration)

### 6.1 `DiaConteudo`

```prisma
forma          String  @default("")
contextoTempo  String  @default("")
video          String?
melodia        String?
partitura      String?
```

### 6.2 `DiasLiturgicos`

```prisma
nomeLiturgicoCurto String?
```

### 6.3 Proveniência (opcional)

Se quiser auditoria no BD:

```prisma
model FonteConteudo {
  id             Int     @id @default(autoincrement())
  slug           String  @unique
  nome           String
  urlBase        String?
  tipo           String?
  confiabilidade String?
  observacao     String?
}

model DiaConteudoFonte {
  id            Int      @id @default(autoincrement())
  diaConteudoId Int
  diaConteudo   DiaConteudo @relation(fields: [diaConteudoId], references: [id], onDelete: Cascade)
  fonteId       Int
  fonte         FonteConteudo @relation(fields: [fonteId], references: [id])
  url           String?
  consultadoEm  String?
  resultado     String?
  confianca     String?
  @@unique([diaConteudoId, fonteId, url])
}
```

**Recomendação:** começar sem as tabelas de proveniência (o JSON as guarda); adicionar depois se a
auditoria no BD for necessária.

---

## 7. Ordem de importação

1. **Dias** (`DiasLiturgicos`): sync/seed a partir de `dados/referencia/dias-liturgicos.csv` (upsert
   por `slug`, **sem deletar**).
2. **Comuns**: criar/atualizar os 7 `DiasLiturgicos` com `tipo='comum'` (fora do `Calendario`).
3. **Categorias**: gravar `categorias` nos dias.
4. **DiaConteudo**: resolver `diaSlug`→`diaId`; importar itens (wipe+reinsert ou upsert por chave).
5. **Migrations** de colunas novas (antes do passo 4, se o import usar as colunas).
6. **Verificação**: contagens, API, UI, motor.

---

## 8. O que **não** é importado

- `cobertura`, `faltantes`, `divergencias`, `historico`, `fontes[]`, `evidencias`, `status` — ficam no
  JSON/CSV como auditoria. Se o sistema precisar exibir “lacunas” no admin, criar tabela própria.
- `id` do item — calculado; não é chave do BD.
- Dados de fonte bruta (HTML/JSON) — não vão para o banco.
- `ocorrencias-por-slug.csv`, `correcoes.csv` — operacionais.

---

## 9. Contrato do importador (checklist)

- [ ] Validar `schemaVersion`, campos obrigatórios, sem `null`.
- [ ] Falhar se `diaSlug` não existir em `DiasLiturgicos` (ou criar antes).
- [ ] Falhar se houver chave lógica duplicada.
- [ ] `--dry` mostra contagens por dia/tipo e itens que seriam ignorados.
- [ ] `--commit` transacional; backup antes.
- [ ] Importar `video`/`melodia`/`partitura`/`forma`/`contextoTempo` nas colunas novas.
- [ ] Preservar `observacao` (append, não sobrescrever).
- [ ] Conferir contagens e amostra de API/UI.

---

## 10. Resumo visual

```text
dados/dias/<slug>.json ─┐
dados/comuns/<slug>.json ─┼─> validação ─> importador ─> DiaConteudo
dados/referencia/dias-liturgicos.csv ─> sync/seed ─> DiasLiturgicos
                                   └─> categorias / nomeLiturgicoCurto
fontes, regras e estado-atual ─> NÃO importados (auditoria)
```
