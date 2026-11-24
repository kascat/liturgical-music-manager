# Mapeamento banco — cantos e associações

> **Contrato** entre o catálogo de cantos e o banco (`Canto`, `Link`, `CantoDia`). Execução do import:
> etapa separada, com backup/`--dry` (ver [`IMPORTACAO.md`](IMPORTACAO.md)).
>
> **Regra:** o catálogo/associação é decidido pela IA; o import é mecânico e valida o que já foi
> decidido.

---

## 1. Schema atual (referência)

```prisma
model Canto {
  id             Int
  nome           String
  artistas       String   @default("[]")
  cifra          String?
  fonteBiblica   String?
  rascunho       Boolean  @default(false)
  sugestao       Boolean  @default(false)
  ritmo          String?
  tempos         String   @default("[]")   // JSON
  momentos       String   @default("[]")   // JSON
  genericoTempos String   @default("[]")   // JSON
  semanas        String   @default("[]")   // JSON
  observacoes    String?
  links          Link[]
  dias           CantoDia[]
}

model Link {
  id                 Int
  cantoId            Int
  url                String
  tipo               String   // Cifra | Partitura | Audio | Video (LINK_TIPOS)
  descricao          String?
  exibirVisualizacao Boolean
  exibirPartitura    Boolean
}

model CantoDia {
  cantoId Int
  diaId   Int
  anos    String @default("[]")  // JSON A/B/C; [] = todos
  @@id([cantoId, diaId])
}
```

---

## 2. JSON do canto → banco

| JSON | Destino | Observação |
|---|---|---|
| `nome` | `Canto.nome` | |
| `artistas` | `Canto.artistas` | JSON-string. |
| `compositores`/`letristas`/`arranjadores` | `Canto.artistas`/`Canto.observacoes` | Se necessário, colunas novas. |
| `tipo` | **nova** `Canto.tipo` | `antifona_entrada`, `canto`, `salmo`, `ordinario`, `sequencia`, `arranjo`, `canto_mariano`, `hino`. |
| `momento` | `Canto.momentos` | JSON array; valores de `MOMENTOS`. |
| `tempos` | `Canto.tempos` | JSON array. |
| `celebracaoSugerida` | **nova** `Canto.celebracaoSugerida` ou `observacoes` | Texto livre. |
| `referenciasBiblicas` | **nova** `Canto.referenciasBiblicas` (JSON) ou `fonteBiblica` | `fonteBiblica` é string única; para várias referências, coluna nova. |
| `tune` | **nova** `Canto.tune` ou `observacoes` | Nome da melodia. |
| `ritmo` | `Canto.ritmo` | |
| `refrao`/`letra`/`cifra` | `Canto.cifra` | **Só se a licença permitir**; senão vazio. |
| `links[]` | `Link` | `tipo` = Cifra/Partitura/Audio/Video; `exibirPartitura` para partitura; `descricao` livre. |
| `fonte`/`fonteId`/`url` | **novas** `Canto.fonte`/`fonteId`/`fonteUrl` | Auditoria. |
| `fontesConsultadas` | **não persistir** (ou tabela de proveniência) | Auditoria. |
| `status` | **nova** `Canto.statusCuradoria` e/ou `rascunho`/`sugestao` | `sugestao=true` para imports. |
| `observacao` | `Canto.observacoes` | Append, não sobrescrever. |

---

## 3. JSON da associação → banco

| JSON | Destino |
|---|---|
| `cantoId` | `Canto.id` (resolver por `id`/`fonteId`). |
| `slug` | `DiasLiturgicos.id` → `CantoDia.diaId`. |
| `ciclo` | `CantoDia.anos` (JSON `["A"]`, `["B","C"]`, `[]` = todos). |
| `momento` | `Canto.momentos` (se ainda não estiver). |
| `prioridade` | **nova** `CantoDia.prioridade` (0 principal; 1+ alternativas). |
| `confianca` | **nova** `CantoDia.confianca` (`alta`/`media`/`baixa`) ou `observacoes`. |
| `motivo`/`referenciasBiblicas`/`evidencias` | **não persistir** (auditoria no JSON) ou `observacoes`. |
| `status` | **nova** `CantoDia.status` (opcional). |

### 3.1 Regra de `anos`

- `[]` = aparece em todos os ciclos A/B/C.
- `["A"]` = só ciclo A; `["B"]`/`["C"]` idem.
- Não use ano civil (2026) em `anos`; o sistema usa `anoLiturgico(data)`.

---

## 4. Colunas/tabelas propostas

### 4.1 `Canto`

```prisma
tipo               String  @default("")   // antifona_entrada|canto|salmo|ordinario|sequencia|arranjo|canto_mariano|hino
fonte              String  @default("")   // hinario-catolico, ...
fonteId            String  @default("")   // oficina:1, esp-...
fonteUrl           String?
celebracaoSugerida String?
referenciasBiblicas String @default("[]") // JSON array
tune               String?
statusCuradoria    String  @default("confirmado") // confirmado|revisar|conflito|faltante
```

> `sugestao`/`rascunho` já existem; use `sugestao=true` para imports não revisados.

### 4.2 `CantoDia`

```prisma
prioridade Int    @default(0)
confianca  String @default("") // alta|media|baixa
status     String @default("") // confirmado|revisar|conflito
```

### 4.3 `Link`

`tipo` usa `LINK_TIPOS` (`Cifra`, `Partitura`, `Audio`, `Video`). Para “vozes/estudo”, usar `Audio`
com `descricao` “Aprenda sua voz”. Se quiser distinguir, acrescentar `Vozes`/`Fonte` a `LINK_TIPOS`.

---

## 5. Ordem de importação

1. **Catálogo**: `Canto` (upsert por `fonte+fonteId`/`nome+artistas`), links.
2. **Vínculos**: `CantoDia` (resolver `slug`→`diaId`; `anos` A/B/C).
3. **Genéricos**: `genericoTempos`/`momentos`/`semanas` (não `CantoDia` de um dia).
4. **Validação**: conferir contagens, duplicatas, links e associações.
5. **UI/API**: conferir `/dia/[data]` e `/cantos`.

---

## 6. O que **não** é importado

- `fontesConsultadas`, `motivo`, `evidencias` (auditoria) — ficam no JSON.
- Conteúdo integral de letras/partituras sem licença.
- Brutos HTML/JSON da fonte.

---

## 7. Checklist do importador

- [ ] Cada canto tem `fonte`/`fonteId` únicos ou regra de dedup clara.
- [ ] `diaId` resolve para `DiasLiturgicos.slug`.
- [ ] `anos` só A/B/C/[].
- [ ] `CantoDia` sem duplicata (`cantoId,diaId` é PK).
- [ ] Links com `tipo` válido.
- [ ] Nenhum canto de Ordinário em `CantoDia` de dias.
- [ ] `--dry` mostra catálogo/associações e rejeições.
- [ ] Backup antes do `--commit`.
- [ ] UI: cantos do dia por momento, prioridade/confiança.
