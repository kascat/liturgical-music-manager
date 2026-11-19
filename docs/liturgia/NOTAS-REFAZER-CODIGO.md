# Notas para refazer o código da liturgia (implementação limpa)

> **Contexto e estado atual (2026-11-05):** a branch
> `liturgia-vinculada-ao-dia` está no mesmo commit de `main` (`5b750a3`). O
> código experimental da liturgia **foi descartado do working tree** (schema,
> migrations, API, motor, pages, scripts e componente). O código ativo voltou a
> ser o da `main`. A documentação/curadoria e as **cópias de referência** ficaram
> preservadas em `docs/`.
>
> A decisão é **manter a PROD estável** e **refazer a implementação limpa**,
> usando as cópias apenas como referência. Não há commit do experimento; os docs
> e as referências estão **untracked** nesta branch.
>
> Este arquivo lista o que **não** reaproveitar, o que **reaproveitar como
> referência** e o que a implementação limpa precisa contemplar.
>
> **Cópias de referência:** os arquivos do experimento foram salvos em
> [`referencia-codigo/`](referencia-codigo/README.md) com sufixo `.txt` (não são
> compilados). Use-os apenas para consulta; não são código ativo.
>
> **Cuidado:** como os docs/referências estão untracked, **não rode
> `git clean -fd`** antes de commitar ou mover essa pasta; isso apagaria a
> documentação e as cópias.

## 1. O que descartar

- **Migrations atuais** (`prisma/migrations/20260929223204_add_dia_conteudo` em
  diante): são incrementais, algumas esvaziam `DiaConteudo` e não representam o
  schema final. **Não copiar.** Refazer uma migration única/coerente.
- **Alterações de schema não finalizadas** em `prisma/schema.prisma`: usar como
  referência, mas reescrever conforme o modelo final.
- **Alterações de pages/API feitas no experimento**: podem ser refeitas do zero
  ou revisadas; não commitar como estão sem revisão.
- **Scripts temporários** de exploração (`liturgia-assemble-feria.mjs`,
  `remover-duplicados-ferias.ts`, etc.): avaliar caso a caso; não levar por
  inércia.
- **Componente** `components/AutoTextarea.vue`: verificar se ainda é necessário.

## 2. O que usar como referência (não copiar cegamente)

| Arquivo do experimento | O que aproveitar | Observação |
|---|---|---|
| `server/api/dia/conteudo.get.ts` | Lógica de merge/herança (Regra I/II), montagem por slot, filtros por ciclo/ferial/variante/opção. | Reescrever sobre o schema final; adicionar `forma`/`contextoTempo`/`video`/`melodia`/`partitura`. |
| `server/utils/liturgia-motor.ts` | `SLOTS_FALLBACK`, `comumPadrao`, `ORDEM_SLOT`, `rank`, `slotKey`, `nomeCurto`, `substituirNome`. | Boa base para o motor; manter puro e testável. |
| `server/api/admin/dia-conteudo/index.ts` | CRUD/consulta administrativa. | Revisar com o schema final e permissões. |
| `pages/dia/[data].vue` | UI de exibição: seletor de celebração/Comum, filtro de variante, ordem, badges. | Refazer/ajustar; 343 linhas de diff. |
| `pages/admin/dias/index.vue` | UI administrativa. | Revisar; 153 linhas de diff. |
| `scripts/importar-dia-conteudo.ts` | Contrato de import JSON → BD, wipe/reinsert. | Reescrever com a migration/chave final; manter `--dry`. |
| `scripts/liturgia-validar-conteudo.ts` | Validação de schema/duplicatas. | Adaptar ao modelo final. |
| `scripts/liturgia-info.ts`, `liturgia-view.ts`, `liturgia-faltantes.ts` | Ferramentas de inspeção/cobertura. | Úteis para QA; revisar. |
| `scripts/coletar-pocketterco.ts`, `cross-check-ferias.ts` | Coleta/conferência. | Verificar se a coleta é necessária na fase atual. |

## 3. Schema final que a nova migration deve contemplar

Baseado em `MODELO-DADOS.md`, `MAPA-IMPORTACAO.md` e `MODELO-INSTRUCOES.md`:

### `DiaConteudo`

Campos do experimento que devem permanecer:

- `diaId`, `diaSlug`, `ciclo`, `ferial`, `tipo`, `ordem`, `opcao`, `variante`,
  `uso`, `slot`, `referencia`, `titulo`, `refrao`, `texto`, `textoLatim`,
  `fonte`, `fonteId`, `observacao`.

Campos finais que **faltam** no experimento:

- `forma` (`""`/`longa`/`breve`);
- `contextoTempo` (`""`/`pascal`/...);
- `video`, `melodia`, `partitura`;
- `status` (opcional, se persistir auditoria).

Chave única final:

```text
(diaSlug, ciclo, ferial, slot, variante, ordem, opcao)
```

Incluir `forma` e/ou `contextoTempo` na chave **se** eles distinguirem itens do
mesmo slot (ver `MODELO-DADOS.md` §3.1).

### `DiasLiturgicos`

- `categorias` (JSON string) — já no experimento;
- `nomeLiturgicoCurto` — falta;
- conferir `semanaSlug` (já veio de migration anterior).

### `InstrucaoMusica`

- Tabela separada para a página de instruções dos músicos; contrato em
  `MODELO-INSTRUCOES.md` §6.
- Pode ficar para a fase de importação das instruções.

## 4. O que a implementação limpa precisa garantir

1. **Uma migration única** (ou sequência curta e coerente) para o schema final.
2. **Sem `DELETE` de dados** em migration de schema; conteúdo deve ser importado
   por script idempotente/wipe controlado fora da migration.
3. **Motor** com as regras I–VI (herança féria→domingo, santo→Comum, leituras sem
   herança, Glória/Creio, plural de santos, Aleluia pascal).
4. **API** `/api/dia/conteudo` com filtros por ciclo/ferial/variante/opção e
   campos novos.
5. **UI** `/dia/[data]` e admin com os campos novos e sem regressão visual.
6. **Importador** `--dry`/`--commit`, transacional, com contagens e rollback.
7. **Validador** v3 (schema, duplicatas, `null`, chaves, truncamento).
8. **Testes** dos casos de `CONTROLE-QUALIDADE.md` (domingos A/B/C, férias I/II,
   santos, Comuns, formulários, Vigília Pascal, dois santos).
9. **Importação** separada da curadoria; só na Fase B, quando o dono pedir.

## 5. Ordem sugerida de reconstrução

1. Schema + migration limpa + `prisma generate`.
2. Motor puro + testes unitários.
3. Importador + validador (em `--dry`).
4. API.
5. UI do dia.
6. UI/admin e ajustes finais.
7. Importação real (Fase B) após curadoria concluída.

## 6. Critério de “não é mais experimento”

- A migration nova roda do zero em banco limpo e em banco com dados atuais.
- `--dry` do importador é limpo.
- Testes de regra passam.
- Nenhuma dependência de dados temporários do experimento.
- A branch não carrega migrations incrementais nem código morto.
