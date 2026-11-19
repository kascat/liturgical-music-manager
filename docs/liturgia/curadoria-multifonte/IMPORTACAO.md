# Importação do JSON v3 para o sistema

> **Não executar durante a curadoria.** Este documento descreve como os JSONs de
> `dados/dias/` + `dados/comuns/` serão convertidos para o banco (`DiaConteudo` +
> `DiasLiturgicos`) e verificados no motor/UI. O **mapa de chaves/arquivos** está em
> [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md).
>
> **Estado:** plano proposto. Nenhuma migration/coluna nova foi criada ainda.

---

## 1. Pré-requisitos

1. Curadoria concluída e validada (ver [`CONTROLE-QUALIDADE.md`](CONTROLE-QUALIDADE.md)).
2. Backup do **banco do sistema** antes de qualquer migration/import (o banco não faz parte desta pasta).
3. Branch separada (`feat/liturgia-multifonte-import` ou similar) e PR revisada.
4. `--dry` limpo e contagens conferidas.
5. Dataset de dias atualizado (`dados/referencia/dias-liturgicos.csv`) — todo `slug` do JSON precisa
   existir em `DiasLiturgicos` (ou ser criado pelo sync canônico).
6. Comuns como dias sintéticos (`tipo = "comum"`) — como já ocorre hoje.

---

## 2. Estrutura atual relevante

`DiaConteudo` (hoje):

```prisma
model DiaConteudo {
  id         Int
  diaId      Int
  diaSlug    String
  ciclo      String  @default("*")
  ferial     String  @default("*")
  tipo       String
  ordem      Int     @default(0)
  opcao      Int     @default(0)
  variante   String  @default("")
  uso        String  @default("")
  slot       String  @default("")
  referencia String?
  titulo     String?
  refrao     String?
  texto      String?
  textoLatim String?
  fonte      String?
  fonteId    String?
  observacao String?
  @@unique([diaSlug, ciclo, ferial, slot, variante, ordem, opcao])
}
```

`DiasLiturgicos` já tem `categorias` (JSON-string) e os campos de calendário. `fonteId` existe, mas
está sem uso.

---

## 3. Colunas/tabelas propostas

> Nomes provisórios; decidir com o dono antes da migration. O objetivo é não espremer informação em
> `observacao` (como hoje acontece com `video`/`melodia`).

### 3.1 `DiaConteudo` — novas colunas

| Coluna | Tipo | Default | Para quê |
|---|---|---|---|
| `forma` | `String` | `""` | `longa`/`breve` (leitura com duas formas). |
| `contextoTempo` | `String` | `""` | `pascal`, etc. (formulário que muda por tempo). |
| `video` | `String?` | `NULL` | URL do vídeo do salmo. |
| `melodia` | `String?` | `NULL` | URL de melodia/partitura da antífona. |
| `partitura` | `String?` | `NULL` | URL de partitura (quando houver). |
| `status` | `String` | `"confirmado"` | `confirmado`/`corroborado`/`revisar` (opcional; ver §3.3). |

**Ajuste da chave única:** hoje é
`(diaSlug, ciclo, ferial, slot, variante, ordem, opcao)`. Se `forma`/`contextoTempo` passarem a
distinguir itens do mesmo slot, incluir na chave (ou criar um `contextoChave` concatenado).

### 3.2 `DiasLiturgicos` — nova coluna (opcional)

| Coluna | Tipo | Default | Para quê |
|---|---|---|---|
| `nomeLiturgicoCurto` | `String?` | `NULL` | Substituição de `(Nome)` no Comum em runtime (evita heurística). |

### 3.3 Proveniência (opcional, recomendada)

Duas alternativas:

**A. Não persistir proveniência** (mais simples) — `fontes[]`, `evidencias` e `status` ficam só no
JSON versionado. O BD guarda o conteúdo final. `fonte` continua sendo o id principal.

**B. Tabelas de proveniência** (mais rica):

```prisma
model FonteConteudo {
  id            Int      @id @default(autoincrement())
  slug          String   @unique   // pocketterco, gradual-romano, ...
  nome          String
  urlBase       String?
  tipo          String?            // site | api | livro | manual
  confiabilidade String?           // alta | media | baixa
  observacao    String?
}

model DiaConteudoFonte {
  id             Int      @id @default(autoincrement())
  diaConteudoId  Int
  diaConteudo    DiaConteudo @relation(...)
  fonteId        Int
  fonte          FonteConteudo @relation(...)
  url            String?
  consultadoEm   String?           // AAAA-MM-DD
  resultado      String?           // principal | confere | parcial | diverge
  confianca      String?
  @@unique([diaConteudoId, fonteId, url])
}
```

**Recomendação:** começar com **A** (não muda o schema além das colunas de conteúdo) e, se a
curadoria precisar de auditoria no BD, adotar **B** depois. O JSON já guarda tudo.

### 3.4 `fonteId`

Se adotar `FonteConteudo`, `DiaConteudo.fonteId` pode referenciar a fonte principal; senão, deixar
como está (sem uso).

---

## 4. Conversão JSON v3 → registro

| JSON | Banco |
|---|---|
| `slug` | resolver `diaId` por `DiasLiturgicos.slug`; gravar `diaSlug`. |
| `slot`,`tipo`,`ordem`,`opcao`,`variante`,`uso`,`ciclo`,`ferial`,`referencia`,`titulo`,`refrao`,`texto`,`textoLatim`,`fonte`,`observacao` | colunas homônimas. |
| `forma` | `forma` (nova). |
| `contexto.tempo` | `contextoTempo` (nova). |
| `video`,`melodia`,`partitura` | colunas novas (não mais em `observacao`). |
| `fontes`,`evidencias`,`status` | não persistir (ou `DiaConteudoFonte`/`status`). |
| topo `categorias` | `DiasLiturgicos.categorias` (JSON-string). |
| topo `nomeLiturgicoCurto` | `DiasLiturgicos.nomeLiturgicoCurto` (se adotado). |

**Regras de conversão**

- Ignorar chaves desconhecidas (compatibilidade).
- **Falhar** se faltar campo obrigatório, se houver `null`, chave duplicada ou `diaId` não resolvido.
- Ordem de import: (1) dias + Comuns sintéticos; (2) `categorias`; (3) `DiaConteudo`.
- `Comum` (`tipo = "comum"`) não entra no `Calendario`.

---

## 5. Processo de importação (proposto)

### 5.1 Preparação

```bash
# no projeto, faça backup do banco antes de tudo (exemplo)
cp "$BANCO" "$BANCO.bak-pre-multifonte-$(date +%Y%m%d-%H%M%S)"

# validar (script a adaptar/criar)
npx tsx sistema/scripts/liturgia-validar-conteudo.ts --dir dados/dias

# dry-run (script novo ou adaptação do importar-dia-conteudo.ts)
npx tsx sistema/scripts/importar-dia-conteudo.ts --dir dados --dry
```

### 5.2 Migrations

Criar **uma migration** com as colunas de §3.1/§3.2 (e, se adotado, §3.3). Nunca editar o `.db` na
mão. Rodar `prisma migrate deploy` no entrypoint (como já ocorre).

### 5.3 Import

```bash
npx tsx sistema/scripts/importar-dia-conteudo.ts --dir dados --commit
```

- O import atual é **wipe + reinsert**. Fazer backup e rodar `--dry` antes.
- Considerar import **transacional** (tudo ou nada).
- Conferir contagens antes/depois.

### 5.4 Verificação

1. Contagens: dias reais, comuns, itens, itens por status.
2. `GET /api/dia/conteudo?data=...` para uma amostra (domingo A/B/C, féria I/II, santo, Comum,
   formulário, Vigília).
3. Conferir `slot`, `origem`, `fonte`, `forma`, `contextoTempo`.
4. UI `/dia/[data]`: seletor de celebração, seletor de Comum, filtro de variante, ordem, badges.
5. Testes golden (ver `CONTROLE-QUALIDADE.md`).

### 5.5 Rollback

- Restaurar o backup do `.db` e reverter a migration (ou manter colunas vazias).
- Reverter o commit da branch.
- Nunca corrigir "na mão" no banco de produção sem backup.

---

## 6. Ordem de exibição e motor (verificação)

O import só deixa os dados disponíveis. A conferência final precisa validar:

- **Regra I** — féria do TC herda do domingo por `slot|variante`.
- **Regra II** — santo → Comum padrão via `categorias` + hierarquia.
- **Regra III** — leituras/salmo/aclamação/evangelho não herdam.
- **Regra IV** — Glória/Creio por grau.
- **Regra V** — múltiplos santos com o mesmo Comum (plural/nomes) no montador de saída.
- **Regra VI** — Aleluia pascal dinâmico por `tempo`.
- **`ORDEM_SLOT`** — ordem da celebração (incluindo extras e Vigília).
- **`contextoTempo`** — formulários pascais distintos (ex.: `santos-carlos-lwanga`, `sao-bonifacio`).
- **`forma`** — exibição da forma breve/longa.
- **`video`/`melodia`/`partitura`** — exibidos a partir das colunas novas.

Cada uma deve ter pelo menos um caso de teste documentado.

---

## 6.1 Instruções para músicos (tabela separada)

O conteúdo de **instruções** (IGMR/Missal/pastoral da música) não é diário e não
entra em `DiaConteudo`. O contrato está em [`MODELO-INSTRUCOES.md`](MODELO-INSTRUCOES.md):

- arquivos: `dados/instrucoes/<slug>.json`;
- tabela proposta: `InstrucaoMusica` (id, titulo, categoria, momento, tempos,
  regra, resumo, texto, fonte, referencias, opcoes, tags, status, observacao);
- importação independente do conteúdo diário;
- validar `id` único, referências e ausência de `null`.

Se a importação das instruções não for aprovada nesta fase, manter os JSONs
versionados e a página lendo os arquivos (ou adiar a tabela).

## 7. Critérios de aceite da importação

- [ ] Backup feito e guardado.
- [ ] Migration aplicada em dev e testada em prod (deploy).
- [ ] `--dry` sem erros; `--commit` sem itens ignorados.
- [ ] Contagens conferem com o JSON (itens/dia e total).
- [ ] Nenhum `diaId` nulo; nenhum `slug` órfão.
- [ ] Comuns fora do `Calendario`.
- [ ] Amostra de API/UI correta em todos os cenários de §5.4.
- [ ] Regras do motor de §6 verificadas.
- [ ] `estado-atual/README.md` e `regras/00-convencoes.md` atualizados.
