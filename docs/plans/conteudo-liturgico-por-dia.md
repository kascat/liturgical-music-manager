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
