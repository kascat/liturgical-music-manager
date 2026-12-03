# Conteúdo litúrgico local — inventário e operação

> **Este arquivo não contém textos litúrgicos.** Ele registra **onde** o conteúdo de trabalho
> está na máquina, o estado atual e como importar. Os textos ficam em `data/` (gitignored) e,
> depois da revisão, **somente no banco**.
>
> **Próxima etapa (não é importação em massa):** revisão completa dos 206 cantos dos lotes
> 33º/Cristo Rei, com liturgia, descrição, letra/cifra, título, autores e links. Handoff:
> [`cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md`](cadastro-automatico-cantos/revisao-completa-33-cristo-rei.md).

## 1. Diretórios de trabalho (gitignored)

| Caminho | Conteúdo |
|---|---|
| `data/liturgia/conteudo/dias/*.json` | JSONs v3 de trabalho dos dias litúrgicos (textos/structure). |
| `data/liturgia/conteudo/comuns/*.json` | JSONs v3 dos 7 Comuns. |
| `data/liturgia/midia/*.json` | **Mídia extraída** (`video`/`melodia`/`partitura`) por dia, para o pipeline de cantos. |
| `data/liturgia/conteudo/ultimo-relatorio-importacao.json` | Último relatório do importador. |

- `data/` já está no `.gitignore`; nada disso sobe para o git.
- O **manifesto** (este arquivo) é versionado para as próximas sessões saberem o que existe.
- A fonte de trabalho inicial foram os JSONs v3 de
  `docs/liturgia/curadoria-multifonte/dados/` (copiados para `data/`).
- O conteúdo **ainda não foi revisado**; o que foi importado é apenas **amostra estrutural**.

## 2. Amostra importada para validação (2026-11-27)

**42 dias + 7 Comuns = 558 itens** em `DiaConteudo` (banco local). Inclui a **semana 33**
(7 dias) + 3 santos, a **semana 34** (6 dias), Cristo Rei, a **1ª semana do Advento**
(7 dias) + 7 santos paralelos, além da amostra inicial.

| Tipo | Slugs |
|---|---|
| Dias | `tc-s33-dom` + `tc-s33-seg`…`tc-s33-sab`, `cristo-rei`, `tc-s34-seg`…`tc-s34-sab`, `adv-s1-dom` + `adv-s1-seg`…`adv-s1-sab`, `quar-s6-sab` (Vigília Pascal), `natal-noite`, `natal-do-senhor`, `santo-agostinho`, `tc-s15-qua`, `tc-s15-dom`, `santa-isabel-da-hungria-religiosa`, `santos-roque-gonzalez...`, `apresentacao-de-nossa-senhora`, `santa-cecilia-virgem-e-martir`, `sao-clemente-i-papa-e-martir`, `sao-columbano-abade`, `santos-andre-dung-lac-presbitero-e-companheiros-martires`, `santa-catarina-de-alexandria-virgem-e-martir`, `santo-andre-apostolo`, `sao-francisco-xavier-presbitero`, `sao-joao-damasceno-presbitero-e-doutor-da-igreja`, `sao-nicolau-bispo`, `santo-ambrosio-bispo-e-doutor-da-igreja`, `imaculada-conceicao`, `sao-joao-diego` |
| Comuns | os 7 (`comum-nossa-senhora`, `comum-martires`, `comum-pastores`, `comum-doutores`, `comum-virgens`, `comum-santos-santas`, `comum-geral-tempo-comum`) |

Casos cobertos no teste:
- Vigília Pascal com 7 leituras/salmos/orações + Epístola + Evangelho + extras.
- Natal Noite/Dia (formulários separados).
- Santo Agostinho com fallback de Comum (pastores/doutores; padrão `comum-pastores`).
- Féria `tc-s15-qua` herdando antífonas/orações do domingo `tc-s15-dom`.
- Dias dos cantos já importados (`tc-s33-dom`, `cristo-rei`).

## 3. Comandos

```bash
# validar JSONs de trabalho
docker exec liturgical-music-dev npm run liturgia:validar -- --dir=data/liturgia/conteudo

# dry-run (não grava)
docker exec liturgical-music-dev npm run liturgia:importar -- --dir=data/liturgia/conteudo

# importar um recorte (sempre com backup automático)
docker exec liturgical-music-dev npm run liturgia:importar -- \
  --dir=data/liturgia/conteudo --only=quar-s6-sab,natal-noite --apply

# teste de fumaça do motor/API (dados de teste)
docker exec liturgical-music-dev npm run test:liturgia-conteudo
```

- O importador **cria/atualiza** Comuns sintéticos (`tipo='comum'`) e `DiaConteudo` por
  upsert; **não** mexe no `Calendario`.
- `--prune` remove itens do escopo que não estão no JSON (usar com cautela).
- A mídia é gravada em `data/liturgia/midia` **somente em `--apply`**; não vai para
  `DiaConteudo`.

## 4. O que falta antes de importar todo o conteúdo

- [ ] Revisar/conferir os textos e vínculos dos JSONs (o validador estrutural não prova conteúdo).
- [ ] Resolver `faltantes`/`divergencias` prioritárias (6 formulários, 23 não-ocorrências,
      306 divergências féria×domingo, 8 casos mistos).
- [ ] Popular `categorias` para todos os santos.
- [ ] Revisar a Vigília Pascal inteira (ordem, cânticos `canto_i`, `salmo_i`, `oracao_i`).
- [ ] Definir licença/armazenamento dos textos (git × BD).
- [ ] Importar em lotes, com `--dry` e aceite por lote.

## 5. Estado do schema/motor

- Schema aplicado: `DiaConteudo`, `CantoConteudo`, `DiasLiturgicos.categorias`/`nomeLiturgicoCurto`.
- API: `GET /api/dia/conteudo` (próprio > Comum > domingo; ciclo/ferial/contexto; alternativas).
- UI: `/dia/[data]` mostra um bloco “Liturgia do dia” (colapsável) com o conteúdo do BD,
  badges A/B/C vs Par/Ímpar **conforme a dimensão real**, alternador **Latim/Vernáculo** por
  item com `textoLatim`, e **seletores de celebração/Comum** quando aplicável.
- Cantos: a revisão dos lotes 33º/Cristo Rei separou **próprios** (dia/semana/conteúdo),
  **genéricos do TC** (`genericoTempos`) e **incertos** (`naoListar=true`).
- Mídia permanece fora da liturgia; será consumida pelo pipeline de cantos.
