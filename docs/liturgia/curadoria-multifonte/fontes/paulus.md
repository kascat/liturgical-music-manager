# Fonte — Paulus (Liturgia Diária / O Domingo)

> **id:** `paulus` · **tipo:** site editorial (Paulus Editora) · **idioma:** pt-BR
> **Status:** ✅ mapeada (2026-10-30) · **Decisão:** **usar para leituras e formulários**; **não**
> usar para antífonas/orações.

## 1. Acesso

- Liturgia Diária: `https://www.paulus.com.br/portal/liturgia-diaria/`
  - Página diária: `/liturgia-diaria/<dia>-<dia-da-semana>-<n>/`
    (ex.: `28-quarta-feira-12`; `4-quarta-feira-12`).
  - Páginas de formulário: `/liturgia-diaria/missa-da-noite/`, `/liturgia-diaria/missa-do-dia/`,
    `/liturgia-diaria/missa-da-aurora-2/`.
- O Domingo: `/portal/o-domingo/<data>-<celebracao>/` e `/portal/o-domingo-palavra/...`.
- Santo do dia: `/portal/santo/<slug>/`.
- Busca do portal (`/?s=...`) — útil para localizar páginas, mas não é um índice litúrgico.

## 2. Cobertura observada

- **Liturgia Diária**: 1ª leitura, salmo, evangelho; **2ª leitura** quando o dia tem (domingos,
  solenidades); “Aleluia” com versículo; reflexão; biografia do santo.
- **Formulários de Natal**: páginas para **Missa da Noite**, **Missa do Dia** e **Missa da Aurora**
  (a Missa da Vigília não foi localizada; a busca “missa da vigília” retornou notícias, não uma
  página litúrgica).
- As páginas diárias parecem ser do **ano corrente** (ex.: “Dia a dia com o Evangelho 2026”) e
  organizadas por **dia do mês**, não por ano histórico. Não é um arquivo estável de 2021–2025.
- “O Domingo” traz reflexão/artigo, não o formulário completo com antífonas/orações.

## 3. O que fornece bem

- **Leituras, salmo, evangelho e 2ª leitura** em português, texto integral.
- **Formulários de Natal** (Noite/Aurora/Dia): leituras e evangelho próprios.
- **Reflexão** e **biografia do santo** (contexto, não liturgia).
- **Versículo da aclamação** (“Aleluia”) no evangelho.
- Ajuda a **conferir referências** e a preencher leituras quando o PT omitiu um formulário.

## 4. O que **não** fornece / limitações

- **Sem antífonas** (entrada/ofertório/comunhão) e **sem orações presidenciais** (coleta, sobre as
  oferendas, pós-comunhão).
- **Sem latim**.
- **Sem arquivo histórico por ano**: as páginas são por dia do mês/ano corrente; usar só quando a
  data e celebração corresponderem.
- **Missa da Vigília** não localizada (pode não existir no portal).
- Não é fonte oficial; é subsídio editorial. Cruzar com PT/CDML/Missal.

## 5. Como usar na curadoria

1. Para **leituras/evangelho/2ª leitura** de um dia: localizar a página diária do dia do mês; conferir
   se a celebração exibida é a mesma do `slug`/data; extrair o texto.
2. Para **Natal**: usar as páginas de formulário (`missa-da-noite`, `missa-da-aurora-2`,
   `missa-do-dia`) para preencher os formulários que o PT não traz.
3. Para **domingos**: usar “O Domingo – Palavra”/“Liturgia Diária” como conferência; não esperar
   antífonas.
4. Registrar `fonte: "paulus"`, URL e data.
5. Se a página não corresponder ao ano/celebração, **não usar**.

## 6. Amostras verificadas

- `/liturgia-diaria/28-quarta-feira-12/` — S. Simão e S. Judas, leituras/salmo/evangelho.
- `/liturgia-diaria/missa-da-noite/` — Natal, Noite (leitura, salmo, 2ª leitura, evangelho).
- `/liturgia-diaria/missa-da-aurora-2/` — Natal, Aurora.
- `/liturgia-diaria/missa-do-dia/` — Natal, Dia; links para Noite/Aurora.
- `/o-domingo/25de-outubro-30-domingo-do-tempo-comum/` — artigo/reflexão (não formulário).

## 7. Decisão

**Usar** para **leituras, evangelho, 2ª leitura e formulários de Natal** (Noite/Aurora/Dia).
**Não usar** para antífonas/orações/latim. **Não descartar.** Cobertura histórica limitada; cruzar
sempre.
