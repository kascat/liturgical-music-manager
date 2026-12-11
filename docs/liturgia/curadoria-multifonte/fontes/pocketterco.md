# Fonte — Pocket Terço (PT)

> **id:** `pocketterco` · **tipo:** site/HTML · **idioma:** pt-BR · **textos:** © CNBB
> **Status do mapeamento:** ✅ (baseado no processo antigo; revalidar seletores quando necessário).

## 1. Acesso

- URL por data: `https://pocketterco.com.br/liturgia/DD/MM/AAAA`
  (formato **dia/mês/ano**, ex.: `https://pocketterco.com.br/liturgia/05/10/2025`).
- Os HTMLs estão **fisicamente nesta pasta** em:
  `dados/fontes/pocketterco/html/AAAA-MM-DD.html` (2.172 arquivos, 2021-01-01 → 2026-12-12,
  ~107 MB). É o `<main>` de cada dia, sem scripts, menus e anúncios.
- Manifesto: `dados/fontes/pocketterco/manifesto-html.csv` (`data,arquivo,bytes`).
- O HTML é ignorado pelo git local (`.gitignore`), mas acompanha a pasta quando ela é copiada.
- Ferramenta de leitura sem ruído de UI (snapshot em `sistema/scripts/liturgia-view.ts`; requer o
  ambiente do projeto): `npx tsx sistema/scripts/liturgia-view.ts --data AAAA-MM-DD`.
- **Datas atuais/novas fora da cobertura local:** busque atualizado no site
  (`https://pocketterco.com.br/liturgia/DD/MM/AAAA`), **salve o HTML localmente** (nos dois
  espelhos) e atualize o manifesto **antes** de extrair. O local serve para datas passadas; o
  site é a fonte para o que ainda não foi coletado — nunca extraia sem salvar a fonte.

## 2. Cobertura

- **Anos:** 2021 → 2026-12-12 (2.172 dias).
- Deve cobrir os ciclos A/B/C (jan–nov) e Advento/Natal de dezembro nos anos coletados.
- **Não cobre tudo:** falta parte dos formulários (Vigília/Noite/Aurora), alguns dias/ciclos
  suprimidos e às vezes não distingue Comum × próprio.
- **Cuidado:** o site mantém os textos, mas tem **erros/typos** conhecidos (ver §6).

## 3. Estrutura do HTML (visão conhecida)

O HTML salvo é o `<main>` do dia. Seções/blocos observados:

| Bloco | Como aparece | Uso |
|---|---|---|
| Celebração | `<h1>` | Dia-título/celebração (conferir com o calendário). |
| Antífona de entrada | `id="antifonaEntradaMissal"` e `id="antifonaEntradaGradual"` | Missal + Gradual, com latim/vernáculo. |
| Coleta | bloco de oração | `coleta`. |
| Leituras | blocos numerados/rótulos | `primeira_leitura`, `segunda_leitura`… |
| Salmo | refrão + estrofes + iframe de vídeo | `salmo_1`, `refrao`, `texto`, `video`. |
| Aclamação | bloco com refrão + versículo | `aclamacao` (`refrao` + `texto`). |
| Evangelho | bloco | `evangelho` (sem o Creio). |
| Antífona do ofertório | bloco único (latim + vernáculo) | `antifona_ofertorio` (`variante=gradual`). |
| Sobre as oferendas | oração | `sobre_oferendas`. |
| Antífona da comunhão | `id` missal/gradual (idem entrada) | `antifona_comunhao`. |
| Depois da comunhão | oração | `apos_comunhao`. |
| Extras | blocos próprios (Exulte, bênção do fogo, adoração da cruz, oração universal…) | `extra_<nome>`. |
| Homilia / Apoiadores / menus / botões | ruído | **descartar**. |

> Os `id`s exatos e a variação entre 2021–2026 devem ser confirmados no HTML de amostra antes de
> automatizar. A leitura por IA (`liturgia-view`) é a forma recomendada.

## 4. O que a fonte fornece bem

- Antífonas de entrada/comunhão em **Missal e Gradual**, com **latim**.
- Antífona do ofertório (Gradual).
- Coleta, sobre as oferendas, pós-comunhão.
- Leituras, salmo (com **vídeo**), aclamação, evangelho.
- **Sugestões de melodia** das antífonas (link para `gradualromano.com.br`), útil como indício de
  proveniência/extensão.
- Rubricas em dias sem antífona (ex.: Sexta-feira Santa) — gravar em `texto`.

## 5. Limitações e cuidados

1. **Formulários:** em dias com várias Missas (Natal, vigílias), o site costuma trazer **só uma ou
   duas**. Anotar as faltantes e buscar outra fonte.
2. **Rótulo não confiável:** "Dia/Noite/Vigília/Aurora" não corresponde necessariamente ao `slug`.
   Conferir com o calendário/`regras/01-calendario-liturgico-brasil.md` §9.
3. **Comum não é rotulado:** textos genéricos precisam ser inferidos por comparação e movidos para o
   Comum (com `categorias`).
4. **Extensão:** nas férias, antífonas podem ser as do domingo da semana (link de melodia aponta para
   o domingo).
5. **Dia com mais de um dia litúrgico:** separar féria × santo × formulário; comparar com outros anos.
6. **Erros/typos conhecidos:** `SI`/`S1` → `Sl`; `Ар` (cirílico) → `Ap`; referências com pontos;
   `perantemim`, `Oque`, `RespondeI-me`; blocos de UI ("Abstinência de carne"). Corrigir e registrar.
7. **Evangelho × Creio:** não incluir o Creio no evangelho.
8. **Aclamação colada:** separar da leitura anterior.
9. **Capítulos:** preservar `V isão`/`I rmãos` sem inserir espaço indevido.
10. **NBSP/`&nbsp;`** → espaço; remover `\r`.

## 6. Confiabilidade

- **Mantido/atualizado**, mas **não é verdade absoluta**.
- Usar como **fonte principal de texto** quando não houver fonte oficial/estruturada melhor, sempre
  com cruzamento e registro de divergências.
- Erros devem ser corrigidos com evidência de outra fonte/ocorrência.

## 7. Amostras recomendadas

Salvar em `dados/fontes/pocketterco/amostras/` (se permitido):

- um domingo do Tempo Comum (ciclo A/B/C);
- uma féria do TC (par e ímpar);
- uma solenidade fixa e uma móvel;
- um santo com leituras próprias e um com leituras ferais;
- um formulário (Natal/Vigília) e a Vigília Pascal;
- um dia do Advento 17–24/12.

## 8. Como usar nesta curadoria

1. Localize o HTML pelo manifesto (`AAAA-MM-DD`).
2. Leia com `liturgia-view` ou diretamente o HTML.
3. Extraia o texto integral e classifique conforme [`../INSTRUCOES-IA.md`](../INSTRUCOES-IA.md).
4. Registre `fonte: "pocketterco"`, a URL e a data da consulta.
5. Cruze com as demais fontes mapeadas.

> O extrator antigo (`pocketterco-json/`, `dias-conteudo.csv`) **não** é fonte. Use só como oráculo
> de diff, se necessário.
