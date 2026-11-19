# PENDÊNCIAS — curadoria multifonte

> Dúvidas, bloqueios e decisões pendentes **do processo novo**. As pendências do processo PT estão
> em [`estado-atual/PENDENCIAS-PT.md`](estado-atual/PENDENCIAS-PT.md) e continuam válidas como
> insumo (não como obrigação de resolver antes).
>
> Regras: se a IA **consegue decidir** com evidência, resolve e registra. Se **não consegue**,
> registra aqui (`⬜ aberta`) e segue. Não apagar; ao resolver, mudar para `✅ resolvida` e anotar.

## Abertas

| # | Assunto | Dúvida/bloqueio | Status |
|---|---|---|---|
| 1 | **Sites/fontes** | **Resolvida para as fontes atuais:** 5 fontes analisadas (PT, CDML, Gradual, Paulus, Hoje é dia) + GCatholic. O dono pode indicar fontes adicionais depois; o mapeamento é extensível. | ✅ resolvida |
| 2 | **Prioridade das fontes** | **Definida (2026-10-30):** PT é a base; CDML (antífonas/orações/Comuns), Gradual (Gradual/melodia), Paulus (leituras/formulários) e Hoje é dia (conferência) confirmam/preenchem. Missal/Gradual/Leccionário são a verdade doutrinal. | ✅ resolvida |
| 3 | **Licença** | Definir se os textos integrais continuam versionados no repositório como hoje ou se ficam só em `dados/`/BD. | ⬜ aberta |
| 4 | **Campos novos** | Confirmar nomes: `forma`, `contextoTempo`, `video`, `melodia`, `partitura`, `status`, `nomeLiturgicoCurto`. | ⬜ aberta |
| 5 | **Proveniência no BD** | Persistir (`FonteConteudo`/`DiaConteudoFonte`) ou manter só no JSON? | ⬜ aberta |
| 6 | **Edição direta** | A IA edita `dados/` diretamente ou trabalha em `dados/staging/` e o dono promove? | ⬜ aberta |
| 7 | **Comuns** | Manter como dias sintéticos (`tipo='comum'`) ou tabela separada? | ⬜ aberta |
| 8 | **Cobertura** | Confirmar `slugs_total` após mapear as fontes (o snapshot tem 498 + 7). | ⬜ aberta |
| 9 | **Ledger** | Usar markers `_progresso/<slug>.json` além do `ESTADO.md`? | ⬜ aberta |
| 10 | **Formulários ausentes** | 6 formulários sem fonte no PT. **Paulus** cobre `natal-aurora` e `natal-vigilia`? Não: cobre Noite/Aurora/Dia, **não** a Vigília. `natal-vigilia`, `assuncao-vigilia`, `epifania-vigilia`, `santos-pedro-e-sao-paulo-vigilia`, `todos-os-santos-vigilia` seguem sem fonte. Confirmar no Missal/CDML. | 🟡 parcial |
| 11 | **23 `nao-ocorre-no-ciclo`** | Dimensões (A/B/C, I/II) que o PT não cobre; dependem de fonte externa/mais anos. | ⬜ aberta |
| 12 | **8 casos mistos de férias** | `estado-atual/DUPLICADOS-FERIAS.md` — decisão do dono (herdar × manter próprio). | ⬜ aberta |
| 13 | **306 divergências féria×domingo** | `estado-atual/DIVERGENCIAS-FERIAS.md` — legítima × deslocada; a curadoria multifonte deve resolver com evidência. | ⬜ aberta |
| 14 | **Vigília Pascal** | Revalidar a ordem completa contra a fonte (inclui `canto_i`/`oracao_i`). | ⬜ aberta |
| 15 | **Aleluia pascal / contexto** | Implementar `contextoTempo` + Regra VI no motor; definir os dias com formulário pascal distinto. | ⬜ aberta |
| 16 | **`forma` longa/breve** | Definir exibição e migração dos 25 itens atuais. | ⬜ aberta |
| 17 | **Duplicação féria×domingo** | Confirmar a dedup de 1.500 itens e os 8 mistos antes de importar. | ⬜ aberta |
| 18 | **Comuns `categorias`** | Popular categorias para **todos** os santos (hoje só 14 exemplos no processo antigo). | ⬜ aberta |
| 19 | **Paulus** | Confirmar: (a) as páginas diárias são só do ano corrente? (b) a Missa da Vigília existe? (c) quais outros formulários (Assunção, Epifania, etc.) têm página? (d) uso permitido. | ⬜ aberta |
| 20 | **CDML/Música Litúrgica** | Cobertura do Próprio do Tempo/Santos é parcial; a página de Outubro veio vazia. Inventariar páginas/PDFs e mapear para `slug`. Confirmar se o texto é fiel ao Missal. | ⬜ aberta |
| 21 | **Hoje é dia de Liturgia** | Blog: cobertura irregular, sem latim, data do post ≠ data litúrgica. Definir regra de mapeamento post → `slug` e usar só como secundária. | ⬜ aberta |
| 22 | **Gradual Romano** | Texto público mascarado (`publicTextDisplayMode: masked`); confirmar se o texto integral exige login. Definir uso: referência/melodia/partitura, não texto integral. | ⬜ aberta |
| 23 | **GCatholic** | Confirmado: é **calendário/precedência**, sem texto. Já incorporado em `dados/referencia/calendario-gcatholic/` (2025–2029) + dataset `dias-liturgicos.csv` (629 dias) + ocorrências 2018–2030. Se precisar de outros anos do GCatholic, baixar e atualizar o dataset. | ✅ resolvida (manter/atualizar) |
| 24 | **Combinação de santos/Comuns** | Usar `regras/15-comuns-regras-missal.md`: mesmo Comum uma vez + plural em runtime; Comuns diferentes → maior grau/próprio; verificar se há formulário próprio combinado no Missal. Decidir como registrar alternativas. | ⬜ aberta |
| 25 | **Licença/termos** | Confirmar uso/armazenamento dos textos de Paulus, CDML, Hoje é dia e Gradual; definir o que pode ir para o repositório. | ⬜ aberta |
| 26 | **IGMR (sinopse)** | PDF de 112 páginas (comparação das 3 edições, pt-PT) em `dados/fontes/igmr-sinopse/bruto/`; usar para estrutura/rubricas. Pendente: confirmar licença/uso, decidir se a referência principal é a 3ª edição (SNL 2003) ou a tradução brasileira, e extrair para `regras/` as rubricas que impactarem o modelo/importação. | ⬜ aberta |
| 27 | **Página de instruções para músicos** | Proposta em `regras/16-pastoral-musica.md`. Pendente: confirmar a edição oficial do Missal/CNBB e eventuais ajustes no Ordinário; inventariar as seções IGMR/Rito da Missa do CDML e do Hoje é dia; definir licença do texto integral; extrair 15–25 regras de música com referência IGMR/Missal e validar. | ⬜ aberta |
| 28 | **Missal oficial / licença** | Obter/validar a edição oficial atual do Missal Romano (CNBB) para os textos fixos e ajustes do Ordinário; definir licença para armazenar/publicar IGMR e textos do Missal. Sem isso, o CDML/IGMR ficam como semente/estudo, não como norma. | ⬜ aberta |
| 29 | **Instruções para músicos em JSON/BD** | Contrato em `MODELO-INSTRUCOES.md` (`dados/instrucoes/<slug>.json`; tabela proposta `InstrucaoMusica`). Pendente: aprovar o schema final, definir se a página lê JSON ou BD e incluir no import quando o dono pedir a Fase B. | ⬜ aberta |
| 30 | **Licença de cantos (Hinário Católico)** | O site permite uso pastoral, mas **não cede direitos**; incluir letras/partituras em app/redistribuição exige autorização. Definir o que armazenar (metadados/links × letra/cifra/partitura) antes do import de cantos. | ⬜ aberta |
| 31 | **Módulo de cantos** | Esquema em `cantos/` (catálogo, associação por dia, mapeamento `Canto`/`Link`/`CantoDia`). Pendente: coletar/analisar a fonte, definir prioridade/limite de sugestões e validar a associação por referência bíblica/celebração. | ⬜ aberta |
| 32 | **Outras fontes de cantos** | O dono indicará fontes futuras; cada uma precisa de mapeamento/licença em `cantos/FONTES-CANTOS.md`. | ⬜ aberta |
| 33 | **Liturgia.pt — Lecionários (PDF)** | **Coleção completa recebida (2026-11-09): 64 PDFs (~31 MB)** em `dados/fontes/liturgia-pt-leccionarios/bruto/` (Preliminares, Dominical A/B/C, Ferial tempos fortes, Ferial ímpar/par, Santoral, Missas rituais/votivas/defuntos/diversas, Virgem Santa Maria). **Apenas 3 amostras foram extraídas/validadas**; o restante **não foi lido** (evitar estouro de contexto). Extração `pdftotext -layout` limpa nas amostras. É **pt-PT**, não CNBB/Brasil: usar como **conferência/estrutura**; processar **um volume por vez**. Pendente: licença e validação por volume. | 🟡 parcial |

## Movimentações (conteúdo realocado)

> Registrar aqui **também** (além do `historico` do JSON): data, item, de `slug`, para `slug`,
> motivo, status.

| Data | Item | De | Para | Motivo | Status |
|---|---|---|---|---|---|
| — | — | — | — | _(nenhuma ainda)_ | — |

## Registradas / resolvidas

| Data | Assunto | Decisão |
|---|---|---|
| 2026-10-29 | Fundação | Pasta e estrutura criadas; nenhuma decisão litúrgica nova tomada. |
