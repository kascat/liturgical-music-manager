# Controle de qualidade — curadoria multifonte

> Critérios objetivos para considerar um `slug`, um lote e o dataset final **prontos**.
> Complementa [`INSTRUCOES-IA.md`](INSTRUCOES-IA.md) (§11) e [`IMPORTACAO.md`](IMPORTACAO.md).

---

## 1. Gates (portões) de qualidade

| Gate | Quando | Critério |
|---|---|---|
| **G1 — Arquivo** | Ao gravar cada `<slug>.json` | Passa no checklist de §2 e no validador determinístico (0 erros). |
| **G2 — Lote** | Ao fim de cada lote | Todos os `slugs` do lote em G1; ledger atualizado; nenhum texto perdido. |
| **G3 — Dataset** | Antes do import | 100% dos `slugs` cobertos ou justificados; 0 erros; avisos triados; lacunas reais registradas. |
| **G4 — Import** | Antes do `--commit` | Backup + migration + `--dry` limpo + contagens conferidas. |
| **G5 — Sistema** | Após import | API/UI e regras do motor conferidas em amostra estratificada. |

---

## 2. Checklist por arquivo (`<slug>.json`)

### 2.1 Estrutura

- [ ] `schemaVersion`, `slug`, `nome`, `tipo`, `atualizadoEm` presentes.
- [ ] `cobertura.status` coerente com `dimensoesEsperadas` × `dimensoesPreenchidas`.
- [ ] `itens`, `faltantes`, `divergencias`, `historico` são arrays.
- [ ] Nenhum `null`; tipos corretos.
- [ ] `id` único e legível.

### 2.2 Itens

- [ ] `slot`/`tipo` no vocabulário de `MODELO-DADOS.md` §4.1.
- [ ] `ordem` correta (leitura/salmo/oração *i*; `0` antífonas; `8` Epístola).
- [ ] `opcao` correta (0 = principal).
- [ ] `variante` ∈ `""|missal|gradual|gradual_simplex`.
- [ ] `uso` ∈ `""|ad_libitum`.
- [ ] `forma` ∈ `""|longa|breve`.
- [ ] `contexto.tempo` slug válido/`""`.
- [ ] `ciclo` ∈ `"*"|A|B|C`; `ferial` ∈ `"*"|I|II`.
- [ ] `texto` integral (ou rubrica); `refrao` em salmo/aclamação; `textoLatim` quando houver.
- [ ] `fonte` + `fontes[]` + `evidencias` + `status` presentes.
- [ ] Nenhuma chave lógica duplicada.
- [ ] Nenhum ruído de UI/homilia.
- [ ] Evangelho sem Creio; aclamação separada.
- [ ] Referências normalizadas e plausíveis.

### 2.3 Lacunas e conflitos

- [ ] `faltantes` só após consultar todas as fontes mapeadas **e** cruzar outras datas/anos do mesmo
      `slug` (ver `PROCESSO-CORRECAO.md` §3.0).
- [ ] Cada `faltante` tem `fontesConsultadas`, `datasConsultadas`, `status`.
- [ ] `divergencias` abertas registradas em `PENDENCIAS.md`.
- [ ] Itens movidos registrados no `historico` e em `PENDENCIAS.md`.

---

## 3. Validações determinísticas (a implementar/adaptar)

O validador atual (`sistema/scripts/liturgia-validar-conteudo.ts`) cobre parte do v2. Para o v3, deve
checar:

1. **Schema:** chaves obrigatórias, tipos, ausência de `null`, `schemaVersion` correta.
2. **Unicidade:** chave lógica por item (+ `forma`/`contexto` quando aplicável).
3. **Dimensões:** `ciclo`/`ferial` válidos; domingos com A/B/C onde esperado; férias do TC com I/II
   na 1ª leitura/salmo; tempos fortes sem I/II.
4. **Coerência de slots:** leituras com `ordem` certa; aclamação com `refrao`+`texto`; salmo com
   `refrao`; antífonas com `variante`.
5. **Conteúdo:** evangelho sem "Creio"/"Profissão de fé"; aclamação não colada; referências com
   "cara" de livro; sem resíduo de UI; sem texto vazio quando `status=confirmado`.
6. **Proveniência:** `fonte` conhecida; `fontes` não vazia; `evidencias` não vazia (exceto Comuns).
7. **Cobertura:** `faltantes` coerentes com a matriz esperada.
8. **Comuns:** `tipo=comum`; marcadores `(Nome)`/`(N.)` preservados; `uso` correto.
9. **Cross-check:** diffs entre fontes para os mesmos itens; relatório de divergências.
10. **Relatório:** `VALIDACAO-MULTIFONTE.md/.csv` + exit code 1 se houver erro.

> Enquanto o validador v3 não existir, usar o validador v2 como base e validar o v3 manualmente com
> o checklist de §2.

---

## 4. Matriz de conflitos (como decidir)

| Conflito | Decisão |
|---|---|
| Texto igual, redação levemente diferente | Provável tradução/edição. Escolher fonte prioritária; registrar a outra em `fontes[]`. |
| pt-PT (Liturgia.pt) × pt-BR (PT/CNBB) | Traduções diferentes. Preferir PT/CNBB para o texto final; usar Liturgia.pt como conferência; registrar quando divergir. |
| Referência bíblica diferente | Conflito real. Regra litúrgica + maioria das ocorrências; registrar. |
| Ciclo A/B/C diferente | Verificar o ano litúrgico da data (Advento!). Criar variante se ambas existirem. |
| Ferial I/II diferente | Verificar paridade do ano civil; criar variante se ambas existirem. |
| Missal × Gradual | São itens diferentes (`variante`). Não é conflito. |
| Opção 1 × 2 | `opcao` diferente. Não é conflito. |
| Longa × breve | `forma` diferente. Não é conflito. |
| Texto "pascal" × "comum" | `contexto.tempo: "pascal"`; verificar se é só +Aleluia (Regra VI) ou texto distinto. |
| Féria repete domingo | Extensão/herança. Decidir: manter próprio na féria ou remover e herdar (Regra I). |
| Santo com texto genérico | Mover para o Comum; santo recebe `categorias`. |
| Fonte sem o formulário | `faltante`/`formulario-ausente`; buscar outra fonte; não preencher por semelhança. |
| Fonte com erro óbvio (typo) | Corrigir e registrar em `observacao`/`divergencias`. |
| Sem evidência para decidir | `status: "conflito"` + `divergencias` aberta + `PENDENCIAS.md`. |

---

## 5. Amostra estratificada obrigatória (G3/G5)

Validar manualmente pelo menos:

- [ ] Um domingo de cada ciclo A, B e C (com 1ª/2ª leitura, salmo, evangelho, aclamação).
- [ ] Uma féria do TC em ano par e uma em ano ímpar (I/II).
- [ ] Uma solenidade fixa (ex.: Natal, São José) e uma móvel (ex.: Páscoa, Pentecostes).
- [ ] Um santo com leituras próprias e um com leituras ferais.
- [ ] Um santo multicategoria (ex.: bispo e mártir) e o Comum padrão.
- [ ] Dois santos no mesmo dia compartilhando Comum (Regra V).
- [ ] Um formulário (Vigília/Noite/Aurora) e a Vigília Pascal.
- [ ] Um dia do Advento 17–24/12 e um da oitava de Natal.
- [ ] Um dia com antífona ad libitum.
- [ ] Um dia com `forma` breve/longa.
- [ ] Um dia com `contexto.tempo: "pascal"` (se houver).

---

## 6. Verificação no sistema (G5)

### 6.1 API `GET /api/dia/conteudo`

- [ ] Retorna os dias da data por prioridade.
- [ ] `?dia=<slug>` resolve o dia específico com heranças.
- [ ] `?usarComum=<slug>` troca o Comum (validando `categorias`).
- [ ] `slot`, `origem`, `fonte`, `fonte_reaproveitada_slug`, `forma`, `contextoTempo` corretos.
- [ ] `alternativas` (ad libitum + outros Comuns) presentes.
- [ ] `(Nome)` substituído pelo nome curto no runtime.

### 6.2 UI `/dia/[data]`

- [ ] Seletor de celebração (chips) e de Comum.
- [ ] Filtro Missal/Gradual/Simples.
- [ ] Badge de proveniência.
- [ ] Ordem da celebração (`ORDEM_SLOT`), incluindo extras e canto na Vigília.
- [ ] Glória/Creio pela regra.
- [ ] Aleluia pascal (Regra VI).
- [ ] Vídeo/melodia/partitura exibidos.

### 6.3 Testes

- [ ] `npm run test:liturgical` (calendário) sem regressão.
- [ ] `npm run test:regras-cantos` (Glória/Creio) sem regressão.
- [ ] `npm run build` (compila TS + Nitro).
- [ ] Teste golden de precedência/coexistência (se existir; senão, criar amostra documentada).

---

## 7. Métricas do dataset

Registrar em `ESTADO.md`/relatório:

- `slugs` totais, concluídos, parciais, não iniciados.
- Itens por status (`confirmado`/`corroborado`/`conflito`/`revisar`).
- Lacunas por tipo (`sem-fonte`/`pendente`/`nao-existe`/`suprimido`).
- Divergências abertas/resolvidas.
- Cobertura por dimensão (A/B/C, I/II, formulários).
- Itens movidos.
- Cobertura por fonte (quantos itens cada fonte provou).

---

## 8. Definição de "pronto" por `slug`

- [ ] Arquivo v3 completo e validado.
- [ ] Matriz esperada coberta ou lacunas justificadas.
- [ ] Itens com fonte/evidência/status.
- [ ] Divergências resolvidas ou abertas com registro.
- [ ] Movimentações registradas.
- [ ] `cobertura.status` coerente.
- [ ] Ledger atualizado.

---

## 9. Definição de "pronto" do dataset

- [ ] 100% dos `slugs` (ou justificativa formal).
- [ ] Validador v3: 0 erros; avisos triados.
- [ ] Amostra estratificada aprovada.
- [ ] `faltantes` revisados pelo dono.
- [ ] Import `--dry` limpo.
- [ ] Backup e plano de rollback prontos.
