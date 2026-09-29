# Plano: Conteúdo litúrgico por dia (leituras, salmos, antífonas, orações)

**Status:** 📝 planejado (próxima etapa após a normalização de dias).
**Área:** `prisma/schema.prisma`, `prisma/referencia-*`, `server/api/**`, `pages/dia/[data].vue`,
`server/api/admin/**`, `pages/admin/**`, `scripts/*`.
**Relacionado:** `docs/plans/concluidos/dias-liturgicos-slugs-e-normalizacao.md` (§15),
`docs/liturgia/README.md`, `docs/liturgia/verificacao-cnbb-pocketterco.md`,
`docs/calendario-liturgico.md`, `docs/banco-de-dados.md`.

> A normalização dos dias (slug único, dataset canônico, ciclo A/B/C em `CantoDia.anos`) já
> está pronta. Esta etapa é **aditiva**: não muda o modelo de dias.

---

## 1. Objetivo

Guardar e exibir o **conteúdo litúrgico** de cada dia: leituras, salmo responsorial,
aclamação, evangelho, sequência, antífonas (entrada/ofertório/comunhão) e orações
(coleta, sobre as oferendas, após a comunhão). Exibir na coluna "Liturgia do dia"
(`/dia/[data]`) e permitir curadoria no admin.

Também faz parte deste escopo (anotações do dono):

- **Ciclos das leituras**: **A/B/C** (domingos/solenidades) e **ferial I/II (ano par e
  ímpar)** conforme o Ordo.
- **Antífonas** (entrada, ofertório, comunhão) e **orações** (coleta, sobre as oferendas,
  após a comunhão).
- **Comum dos santos** (dos Mártires, dos Pastores, das Virgens, das Santas Mulheres, dos
  Doutores, etc.): muitos dias de santo **não têm textos próprios** e usam um **Comum**.
  Modelar os **Comuns** e permitir que o **dia** aponte qual(is) Comum(ns) se aplicam.
- **Vínculo do canto ao Comum**: assim como o canto se vincula ao **dia** com os anos
  **A/B/C** (`CantoDia.anos`), permitir vincular o canto a um **Comum** (ex.: canto do
  "Comum das Virgens") para aparecer nos dias que usam esse Comum.
- **Vínculo do canto por ano par/ímpar** (ciclo ferial I/II): nova opção análoga ao vínculo
  A/B/C, para cantos que só valem em ano par ou ímpar.
- **Novo momento de canto**: `Preces` / `Resposta das preces` (ver §9).

## 2. Decisões (herdadas da §15)

- `DiasLiturgicos` é a definição **ano-independente** (slug/id estável) e serve de âncora.
- Os ciclos são atributos do **conteúdo**, não do dia → tabela filha.
- Ciclos: **A/B/C** (domingos e solenidades/festas — `utils/liturgia.ts` → `anoLiturgico`);
  **I/II** ferial (férias de 2ª a sábado — atenção: o ciclo ferial deve usar a paridade do
  **ano litúrgico**, não o ano civil; conferir no Ordo/pocketterco); **próprio do santo**
  (`ciclo`/`ferial` nulos).
- Dados canônicos em `docs/liturgia/dias-conteudo.csv` (chaves:
  `dia_slug,ciclo,ferial,tipo,ordem,variante,referencia,titulo,texto,fonte,observacao`),
  ligados ao dia por `slug`.
- **Comuns**: são um conjunto de textos **reutilizáveis** por vários dias. Modelar como
  entidade própria (`Comum`, com um `slug`/tipo — Mártires/Pastores/Virgens/...) e permitir
  que o dia referencie os Comuns aplicáveis (`DiaComum`) **e/ou** que o conteúdo
  (`DiaConteudo`) seja marcado como pertencente a um Comum. **❓** definir se o vínculo do
  Comum é do **dia** (recomendado: o dia "usa" um Comum) ou do **conteúdo**.
- **Ano par/ímpar**: o ciclo ferial I/II deve usar a paridade do **ano litúrgico** (não o
  civil) — conferir no Ordo/pocketterco. O vínculo do canto também ganha essa dimensão
  (§8).

## 3. Modelo proposto (aditivo)

```prisma
model DiaConteudo {
  id         Int     @id @default(autoincrement())
  diaId      Int
  dia        DiasLiturgicos @relation(fields: [diaId], references: [id], onDelete: Cascade)
  ciclo      String?  // 'A' | 'B' | 'C'  (null = serve a todos)
  ferial     String?  // 'I' | 'II'       (null = não se aplica)
  tipo       String   // leitura1|salmo|leitura2|aclamacao|evangelho|sequencia
                      // antifona_entrada|antifona_ofertorio|antifona_comunhao
                      // coleta|sobre_oferendas|apos_comunhao
  ordem      Int      @default(0)
  variante   String?  // ex.: Finados 1..7; 'votiva'; sequência pascal
  referencia String?
  titulo     String?
  texto      String?
  fonte      String?
  observacao String?

  @@unique([diaId, ciclo, ferial, tipo, ordem, variante])
  @@index([diaId])
}
```

E em `DiasLiturgicos`: `conteudos DiaConteudo[]`.

**Comuns** (novo — ver §7/§8):

```prisma
model Comum {
  id        Int     @id @default(autoincrement())
  slug      String  @unique  // ex.: comum-virgens, comum-martires, comum-pastores
  nome      String           // ex.: "Comum das Virgens"
  tipo      String?          // agrupamento/ordem (opcional)
  diaRefs   DiaComum[]
  cantoRefs CantoComum[]
}

model DiaComum {           // N:N entre dia e comuns aplicáveis
  diaId   Int
  comumId Int
  ordem   Int    @default(0)
  @@id([diaId, comumId])
}

model CantoComum {         // vínculo do canto a um Comum (análogo a CantoDia)
  cantoId Int
  comumId Int
  anos    String @default("[]")   // A/B/C (vazio = todos)
  paridade String @default("[]")  // ['par','impar'] (vazio = ambos) — §8
  @@id([cantoId, comumId])
}
```

## 4. Passos sugeridos

1. Migration `add_dia_conteudo` (tabela + relação).
2. Script(s) de seed/sync a partir de `docs/liturgia/dias-conteudo.csv` (upsert por chave,
   não-destrutivo), no mesmo padrão do `db:sync` de dias.
3. API de leitura: estender `/api/dia/cantos` (ou nova rota `/api/dia/conteudo`) devolvendo o
   conteúdo filtrado por **ciclo A/B/C** (da data) e **ferial I/II**.
4. UI: preencher a coluna "Liturgia do dia" (hoje só tem badges + link do Pocket Terço).
5. Admin: curadoria do conteúdo por dia (form/tabela), reaproveitando `RemoteSelect`.
6. Validação: conferir dias-chave (Finados com variantes; sequência pascal; domingo com
   memória; férias I/II).

## 5. Fonte do conteúdo (futuro)

Crawl completo do `pocketterco.com.br` (textos CNBB) por dia, em mais de um ano, para
preencher `dias-conteudo.csv`. Ver `docs/liturgia/verificacao-cnbb-pocketterco.md`.

## 6. Fora de escopo agora

- Não implementar nesta sessão: apenas planejamento/registro.
- Crawl do pocketterco (item separado).

---

## 7. Comum dos santos (Mártires, Pastores, Virgens, etc.) + vínculo do canto

### Contexto
- Vários dias de santo não possuem textos próprios e usam um **Comum** (Mártires, Pastores,
  Virgens, Santas Mulheres, Doutores, Santos homens/mulheres, para a Igreja...). O dia
  precisa indicar **qual Comum** se aplica; o conteúdo do Comum é reutilizável.

### Comportamento desejado
- Cadastrar **Comuns** (slug/nome) e permitir que cada **dia** referencie os Comuns
  aplicáveis (N:N `DiaComum`).
- Na **Liturgia do dia** (`/dia/[data]`), exibir os textos do Comum quando o dia não tiver
  próprio (ou em paralelo).
- **Vínculo do canto ao Comum**: assim como `CantoDia` (dia × canto × anos A/B/C), criar
  `CantoComum` para o canto aparecer nos dias que usam aquele Comum. A regra de exibição
  combina dia/Comum com o filtro de ano.
- **❓** UI de seleção no cadastro do canto (similar ao `RemoteSelect` de dias hoje).
- **❓** Um canto vinculado a um Comum deve **sempre** aparecer no dia que usa o Comum, ou
  entrar como candidato como os cantos de semana/tempo (sujeito à regra de Glória/Creio)?

## 8. Ciclo ferial par/ímpar no vínculo do canto

- Hoje o vínculo `CantoDia.anos` guarda **A/B/C** (vazio = todos) e a tela do dia filtra
  pelo ano (`utils/liturgia.ts` → `anoLiturgico`, `anoParImpar`).
- **Novo**: adicionar a dimensão **par/ímpar** (ciclo ferial **I/II**) ao vínculo, tanto no
  dia quanto no canto, **análoga ao A/B/C**:
  - `CantoDia.paridade` (JSON-string `['par']`/`['impar']`; vazio = ambos).
  - No cadastro do canto, checkboxes **Par/Ímpar** por dia selecionado (junto de A/B/C).
  - A tela do dia filtra também por `anoParImpar(data)`.
- **❓** a paridade deriva da data (já existe `anoParImpar` em `utils/liturgia.ts`) e o
  vínculo deve permitir "qualquer" (vazio). Confirmar a base (ano litúrgico, não civil).

## 9. Novo momento: Preces / Resposta das preces

- Adicionar a `MOMENTOS` (`constants/liturgia.ts`) o momento **`Preces`** (e, se fizer
  sentido como item separado, **`Resposta das preces`**) — ex.: preces da comunidade,
  oração dos fiéis, resposta cantada.
- Verificar impacto: seleção de momentos no cadastro do canto, agrupamento em
  `/api/dia/cantos`, exibição na `/lista` e no `.docx`, e cor/ordem do momento no momento
  litúrgico. Hoje já existe `Oração dos Fiéis` na lista — avaliar se `Preces` é um item
  distinto (decisão do dono). **❓** `Preces` e `Resposta das preces` são **um** momento ou
  **dois**?
