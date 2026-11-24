# Handoff — Conteúdo litúrgico por dia (Pocket Terço como fonte primária)

**Status:** 🔶 em andamento (coleta + extração + normalização prontos; correção/validação dia a dia
pendente). Documento para retomar em nova sessão.
**Plano-mestre:** [`estado-atual/PLANO-PT-conteudo-por-dia.md`](estado-atual/PLANO-PT-conteudo-por-dia.md) (objetivo, schema,
API, UI, decisões). **Estado geral:** [`estado-atual/README.md`](estado-atual/README.md).

> ⚠️ Leia também [`regras/00-convencoes.md`](regras/00-convencoes.md) e
> [`../calendario-liturgico-brasil.md`](../calendario-liturgico-brasil.md) (§§8–9) antes de mexer.

> 🔄 **Mudança de abordagem (09/10/2026):** a extração+associação passa a ser feita
> **100% pela IA, dia a dia a partir do HTML, do mais recente para o mais antigo** — não
> mais pelos scripts automáticos (que têm erros: Evangelho com o Creio colado, Vigília
> Pascal com só 3 de 7 leituras, referências de antífona perdidas). O processo, o formato
> canônico por dia (`dados/dias/<slug>.json`), o ledger e o schema atualizado
> (`DiaConteudo.slot`, tipos `canto`/`oracao`) estão em
> **[`regras/10-processo-extracao-pt.md`](regras/10-processo-extracao-pt.md)**. Este
> handoff e os scripts (§3) ficam como **histórico**; a fila de revisão por script deixa de
> ser o caminho principal.

---

## 1. Objetivo

Popular e validar a **liturgia de cada dia** (leituras, salmo, aclamação, antífonas — Missal e
Gradual —, orações) no BD (`DiaConteudo`), usando o **Pocket Terço como fonte primária** (mais
completo) e a **API v3 como apoio/verificação**. O conteúdo é exibido em `/dia/[data]` e editável
no `/admin/dias`. Tudo o que é necessário para PROD (inclusive os **textos**) é **versionado** em
`dados/referencia/`.

## 2. Decisões travadas

1. **Fonte primária = Pocket Terço** (HTML `<main>`). **API `liturgia-diaria` v3 = apoio** (dias com
   múltiplas celebrações, ciclos, verificação cruzada).
2. **Antífonas com variantes**: uma linha por variante — `antifona_entrada`/`antifona_comunhao` com
   `variante='missal'|'gradual'` (latim em `textoLatim`). O ofertório vem em bloco único.
3. **Comitar o conteúdo para PROD, inclusive os textos**: `(dataset antigo, não incluído)` +
   `(dataset antigo, não incluído)`. Os HTML/JSON brutos do PT ficam em `dados/` (fora do git)
   como insumo.
4. **Cruzamento**: mesma data em outros anos + **mesma semana/férial agrupada por ciclo**
   (**ferial I/II** p/ férias; **A/B/C** p/ domingos) — §7.
5. **Comuns** (Mártires/Virgens/…) e **cantos de Salmo/Aclamação** ficam para etapa posterior (dados
   já preservados).

## 3. Pipeline (scripts + arquivos)

Ordem de execução (o que já foi feito está marcado ✅):

| # | Script | Entrada → Saída | Status |
|---|---|---|---|
| 1 | `sistema/scripts/coletar-pocketterco.ts` | web → `dados/fontes/pocketterco/html/YYYY-MM-DD.html` (só o `<main>`, sem scripts/menu) | ✅ 2021→hoje (2.098 dias) |
| 2 | `(script histórico removido)` | HTML → `(JSON do extrator antigo, não incluído)` (antífonas, orações, leituras, salmo, aclamação) | ✅ 2.098 |
| 3 | `(script histórico removido)` | JSON → **canônico** `(dataset antigo, não incluído)` + `dias-conteudo-textos.json`; (dataset antigo, não incluído); relatório em `(artefato histórico, não incluído)relatorio.md` | ✅ |
| 4 | `(script histórico removido)` | canônico → BD (`DiaConteudo`), upsert por chave; `--prune` remove o que saiu | ✅ (6.926 linhas) |
| — | `(script histórico removido)` + `(script histórico removido)` | API v3 (apoio). **Não** é mais a fonte do canônico | ✅ (histórico) |

Scripts npm: `liturgia:coletar` (API), `liturgia:normalizar` (API), `db:sync-conteudo`.
Os do PT rodam via `tsx` direto (ver §11).

**Arquivos canônicos versionados:** `(dataset antigo, não incluído)`,
`(dataset antigo, não incluído)`, (dataset antigo, não incluído),
`(artefato histórico, não incluído)` (overrides de associação). O `db:sync-conteudo` lê
**só** desses `../`.

## 4. Como foi pensada a extração (HTML do Pocket Terço)

O `<main>` foi salvo **inteiro** de propósito: a **estrutura muda por era**, então a extração é
tolerante e, quando necessário, faz-se em duas fases (salvar → extrair). Padrões e armadilhas
**por era**:

- **Rótulos de seção** vêm em `<strong>` e podem conter a referência depois (parênteses **ou**
  travessão) e até `<br>` antes do `</strong>`:
  - `2022–2024`: `<strong>Primeira Leitura (Ex 16, 2-4)</strong>`
  - `2025+`: `<strong>Primeira Leitura — Is 2, 1-5<br></strong>`
  - Salmo `2025+`: `<strong>Salmo Responsorial </strong><strong> — Sl 121(122), 1-2. … (R. cf. 1)</strong>`
    (a referência está em **outro `<strong>`**).
- **Antífonas com variantes** (entrada/comunhão): divs `id='antifonaEntradaMissal'` e
  `antifonaEntradaGradual` (idem comunhão). **2021 não tem** esses divs — cai no texto do bloco.
  Ofertório é bloco único (latim + `<hr>` + “Vernáculo:”).
- **Aclamação**: `2022+` usa `<b>Aleluia…</b><br><span>℣.</span> …`; **2021** usa `<b>V.</b>…<b>R.</b>`.
- **Salmo**: refrão e estrofes mudaram de posição; estrofes começam com `—`.
- **Vídeo do salmo**: iframe YouTube logo após o Salmo (guardado em `observacao` como `video=…`).

### Armadilhas já corrigidas (NÃO reintroduzir)

- **Capitulares**: `V isão`/`I rmãos` — tags inline devem ser removidas **sem** inserir espaço;
  tags de bloco (`<p>`, `<div>`, `<br>`, …) viram `\n`.
- **NBSP** (`\u00a0`) e `&nbsp;` → espaço.
- **UI que não é conteúdo**: remover `<button>…</button>`, `<iframe>…</iframe>`,
  `<div data-pocket-gradual-link>…</div>`, `<a>…</a>`, e os rótulos **“Sugestões de melodia”**,
  **“Gradual”**, **“Missal”**, **“Orações Eucarísticas”**.
- **Diálogos**: remover “Palavra do Senhor/Graças a Deus”, “Palavra da Salvação/Glória a vós,
  Senhor”, “O Senhor esteja convosco/Ele está no meio de nós”.
- **Referência com `)` sobrando** (`(Ex 16, 2-4)` → `Ex 16, 2-4)`): balancear parênteses.
- **Seção do Salmo invadindo a 2ª leitura/aclamação** (ex.: registro id=66): capturar a referência
  no `<strong>` seguinte e cortar as estrofes em `<span|</p>|<p|—`.
- **Cortar o refrão do domingo**: nas férias o PT **repete as antífonas do domingo anterior** — isso
  é a **regra da extensão** e está correto (o `<h1>` titula a féria, então cai na féria).

## 5. Regras de decisão do `normalizar-pocketterco.ts`

1. **Dia-título**: maior `ordemDestaque` entre os dias que o `Calendario` associa à data. Refina
   comparando o **`<h1>` do PT** com o nome dos candidatos (`similar`); se ≥ 0.5 usa aquele. Se o
   melhor < 0.35 → registra **mismatch** (fila de revisão). O `<h1>` já distingue **féria × santo ×
   festa/solenidade**, então a extensão ferial cai naturalmente na féria.
2. **Roteamento de leituras**: para celebração **não-estrutural** (santo) em **dia de semana**, se as
   assinaturas de leitura **variam entre anos** → são **ferais** → leitura/salmo/evangelho/aclamação
   vão para a **féria estrutural** (`tc-sNN-x`). Se são estáveis → **próprias** (ficam no santo).
   Antífonas/orações **não** são roteadas (ficam no dia-título).
3. **Dimensões (A/B/C e I/II)**: derivadas empiricamente por correlação entre anos (cada leitura
   distinta ↔ um ciclo). Sem correlação: se for leitura → **conflito**; senão (antífona/oração) →
   **revisão** de redação (prefere a versão **mais recente**).
   - **Correção (30/09)**: férias estruturais de 2ª–sáb do **Tempo Comum** usam **sempre `ferial`
     I/II** (nunca `ciclo`). O ciclo dominical só vale para domingos/solenidades. Fora do TC
     (Natal varia por **data**, não por féria) mantém-se a heurística. Corrigiu 58 dias do TC
     (ex.: `tc-s17-seg`: `ferial I` = Ex 32/Sl 105 · `ferial II` = Jr 13/Dt 32).
4. **Assinatura de comparação (`sigChave`)**: **leitura** pela **referência** normalizada (absorve
   revisões de redação da CNBB); **salmo** pelo **número** (a fonte mudou o formato: 2024 só “Sl N”);
   o resto pelo **texto** (Jaccard ≥ 0.985 para quase-iguais).

## 6. Estado atual (números)

- **BD**: `DiaConteudo` com **6.834** linhas (subset PT). `Calendario` 2021–2026 gerado.
- **Canônico**: `(dataset antigo, não incluído)` + `dias-conteudo-textos.json`.
- **Faltantes**: (dataset antigo, não incluído) — **152** dias sem liturgia (vigílias/
  formulários como Vigília/Aurora do Natal; férias estruturais duplicadas de 17–24/12 e oitava;
  memórias facultativas). Decidir fonte depois.
- **Fila de revisão** (`(artefato histórico, não incluído)relatorio.md`): **118 conflitos de leitura** +
  **40 mismatches**.

## 7. Validação/cruzamento (a implementar)

Ideia: provar se um item é da **féria**, do **santo** ou do **Comum**, usando o **mesmo dia/feria em
outros anos agrupado pelo ciclo**.

- **Prova by feria + ciclo**: comparar a **mesma `diaSlug` (féria)** em anos de **mesmo ciclo
  ferial** (I/II). Se a leitura/salmo batem entre anos diferentes (mesmo com santos diferentes),
  são **ferais**.
  - **Exemplo real (validado manualmente)**: `tc-s18-qui` (5ª feira da 18ª sem. TC)
    - 2022 (São João M. Vianney, **ano II**) e 2024 (São Domingos, **ano II**) → **Jr 31 + Sl 50**
    - 2021 e 2025 (**ano I**) → **Nm 20 + Sl 94**
    - ⇒ Jr 31/Sl 50 são **ferais do ano II**, não de São Domingos. Antífonas/orações de São Domingos
      são próprias.
- **Prova para domingos**: mesma **`diaSlug`** em anos de **mesmo ciclo A/B/C**.
- **Regra da extensão**: comparar as antífonas da féria com as do **domingo anterior**
  (mesma semana). Se idênticas → são da féria (extensão), não do santo.
- **Comum provável**: antífona/oração que aparece **em vários santos** → marcar (não gravar como
  próprio sem confirmação). O PT **não** rotula o Comum.
- Implementar em `normalizar-pocketterco.ts` (ou passo novo) e mandar o que não bater para a fila.

## 8. O que falta fazer (checklist)

- [ ] **Corrigir referências vazias em festas**: Transfiguração (06/08) e São Lourenço (10/08) vêm
      com referência de leitura vazia (o PT às vezes rotula a 2ª leitura como “Primeira Leitura” e
      omite a referência). Buscar a referência no corpo/`<strong>` seguinte ou em outra fonte.
- [ ] **Implementar a prova cruzada** (§7) e usá-la para decidir feria×próprio×Comum.
- [x] **Dimensão ciclo×ferial (30/09)**: férias do TC agora gravam `ferial` I/II (normalizador +
  canônico + BD re-sincronizado; 58 dias corrigidos). Falta a **associação**: dias em que a féria
  é substituída por memória/festa ficam sem a leitura do outro ano (ex.: `tc-s18-qui` só tem o
  ano I). Resolver junto com a prova cruzada (§7).
- [x] **Evangelho com 2 opções (30/09)**: extrator captura as opções; normalizador só mantém
  quando há `>=2` opções em **todos** os anos (Santos Marta/Maria/Lázaro, N. Sra. das Dores,
  São José) com `opção 1`/`opção 2`; corrige o texto terminando em "Ou". Mesclagem da API por
  `tipo|ordem` (traz todas as variantes do dia vencedor).
- [ ] **Curar a fila**: 118 conflitos de leitura + 40 mismatches.
- [ ] **Decidir a fonte dos 152 faltantes** (Vigília/Aurora do Natal, vigílias de solenidades,
      férias estruturais duplicadas, memórias facultativas).
- [ ] **Cantos de Salmo e Aclamação** (dados já preservados: `refrao`, `estrofes`, `referencia`,
      `video`). Salmo: `nome`=“Salmo - Sl X(Y) [refrão]”, `fonteBiblica`=referência+refrão,
      `cifra`=texto puro, `artistas`=“Somente letra”, `momentos`=[“Salmo”], vinculado ao dia
      (anos A/B/C; paridade I/II → exige `CantoDia.paridade`, fase 2).
- [ ] **Fase 2**: Comuns (`Comum`/`DiaComum`/`CantoComum`), `CantoDia.paridade`.
- [x] **UI — mesclagem + abas (30/09)**: `/dia/[data]` mescla conteúdos por prioridade
      (`mesclado` na API) e separa **Cantos | Liturgia** em abas (Liturgia completa, sem
      expansores); bloco lateral com antífonas/salmo/aclamação e leituras só com referência.
- [ ] **UI**: avaliar mostrar Missal **e** Gradual (variantes) com toggle de latim e o vídeo
      do salmo.
- [ ] **Docs**: atualizar `regras/13-banco-de-dados.md` (tabela `DiaConteudo`) e `sistema/api-docs/*`
      (rotas `/api/dia/conteudo` e admin `dia-conteudo`).
- [ ] **Investigar reset do `Calendario`**: durante os testes, 2024–2030 foram apagados por algo
      externo (não pelo código). Ver `/api/admin/calendario/reset` e o entrypoint.
- [ ] **Dockerfile/prod**: scripts que importam `sistema/server/utils` não rodam no estágio `production`
      (só `sistema/prisma, sistema/scripts, sistema/utils e sistema/constants`). O `db:sync-conteudo` lê de `dados/`; se for rodar no
      container, garantir os arquivos e, se importar o motor, copiar `sistema/server/utils`.

## 9. Pitfalls de ambiente

- **`node_modules` local é do root** (Docker): `prisma generate`/`tsx` com Prisma local pode falhar.
  Rodar scripts com Prisma **dentro do container** (`docker compose -f docker-compose.dev.yml exec`).
- **Prisma Client** precisa ser regenerado após mudar o schema (`DiaConteudo`).
- **`Calendario`** precisa ter os anos gerados (lazy: uma chamada a `/api/dia/cantos?data=AAAA-…`
  gera o ano). Hoje: 2021–2026.
- **Banco**: `../banco do projeto (não incluído)` (fora do git). Fazer backup antes de migrações destrutivas.

## 10. Formato canônico (`DiaConteudo`)

`(dataset antigo, não incluído)`: `dia_slug,ciclo,ferial,tipo,ordem,variante,referencia,titulo,refrao,fonte,observacao`.
Textos em `dias-conteudo-textos.json`, chave `diaSlug|ciclo|ferial|tipo|ordem|variante` → `{texto,textoLatim}`.
- `ciclo`: `A|B|C|*`; `ferial`: `I|II|*`; `variante`: `missal|gradual|longa|breve|''`.
- `tipo`: `leitura|salmo|evangelho|aclamacao|sequencia|antifona_entrada|antifona_ofertorio|antifona_comunhao|coleta|sobre_oferendas|apos_comunhao|extra`.
- Salmo: `refrao` + `texto` (estrofes); `observacao` guarda `video=<url>`.

## 11. Comandos (dentro do container `liturgical-music-dev`)

```bash
# Coleta o <main> do Pocket Terço (pode rodar fora do container; usa só HTTP)
npx tsx sistema/scripts/coletar-pocketterco.ts --de 2021-01-01 --ate 2026-09-29 --conc 4

# Extrai o JSON rico (rápido, offline; pode rodar fora do container)
npx tsx (script histórico removido) --de 2021-01-01 --ate 2026-09-29

# Normaliza para o canônico (precisa do Prisma/Calendario)
docker compose -f docker-compose.dev.yml exec -T app ./node_modules/.bin/tsx (script histórico removido) --de 2021-01-01 --ate 2026-09-29

# Grava no BD (upsert; --prune remove o que saiu do dataset)
docker compose -f docker-compose.dev.yml exec -T app ./node_modules/.bin/tsx (script histórico removido) --prune
```

## 12. Referências

- Plano-mestre: `estado-atual/PLANO-PT-conteudo-por-dia.md` (§§3, 7.6, 7.7).
- Regras: `regras/01-calendario-liturgico-brasil.md` (§§8 antífonas, 9 formulários).
- Fonte/verificação: `regras/09-verificacao-cnbb-pocketterco.md`.
- Estado: `estado-atual/README.md`.
