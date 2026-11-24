# Fonte — Hoje é dia de Liturgia (WordPress)

> **id:** `hoje-e-dia-de-liturgia` · **tipo:** blog/WordPress · **idioma:** pt-BR
> **Status:** ✅ mapeada (2026-10-30) · **Decisão:** **usar como fonte secundária** de texto
> completo (antífonas/orações/leituras) e conferência; **não** como fonte única.

## 1. Acesso

- Base: `https://hojeediadeliturgia.wordpress.com/`
- Post mensal: `https://hojeediadeliturgia.wordpress.com/AAAA/MM/DD/liturgia-<mes>-AAAA`
  (ex.: `.../2025/02/16/liturgia-maio-2025`).
- Páginas por celebração: `.../AAAA/MM/DD/liturgia-do-<celebracao>/` e
  `.../AAAA/MM/DD/liturgia-da-palavra-do-<celebracao>-ano-<A|B|C>/`.
- Categorias úteis: Liturgia Mensal, Liturgia da Palavra, Solenidades/Festas/Memórias, Advento,
  Natal, Quaresma, Páscoa, Tempo Comum, Rito da Missa.
- **Série IGMR**: posts individuais por número/capítulo (ex.:
  `.../2014/11/06/igmr-no-313`); a busca `?s=IGMR` retorna ~402 posts.
- **Rito da Missa**: categoria com ~106 posts de partes fixas/orações do rito.
- **Orações** (3) e **Você Sabia que…** (13): conteúdo de estudo.
- Busca interna do WordPress e navegação “Post anterior/próximo”.

## 2. Cobertura observada

- **Mensal**: um post por mês (ex.: maio/2025), com o dia, a celebração, a cor, o grau, a página do
  Missal, as referências de leitura (1ª, salmo, 2ª quando há, evangelho) e links para as páginas
  completas.
- **Celebrações**: páginas com o **texto completo da Missa** (antífona de entrada, coleta, leituras
  por referência, sobre as oferendas, prefácio, antífona da comunhão, depois da comunhão, bênção).
- **Liturgia da Palavra**: posts separados com o **texto integral** das leituras/salmo/evangelho,
  por ciclo A/B/C quando aplicável.
- **Categorias**: ~225 páginas de santos, ~165 de Tempo Comum, ~30 de Páscoa, ~20 de Quaresma,
  ~13 de Advento, ~12 de Natal, ~94 posts mensais. Cobre vários anos (posts de 2015–2025).
- **IGMR completa em posts**: ~402 resultados na busca “IGMR”, com títulos por número/capítulo
  (ex.: `IGMR nº 313`, `IGMR nº 386 a 399 - Capítulo IX`).
- **Rito da Missa**: ~106 posts com partes fixas/orações do rito.
- **Não cobre todos os dias/anos** de forma uniforme; é um blog, não um dataset.

## 3. O que fornece bem

- **Antífonas** (entrada, comunhão; às vezes ofertório), **coleta**, **sobre as oferendas**,
  **depois da comunhão**, **bênção solene**, **prefácio**.
- **Leituras/salmo/evangelho** em posts separados (texto integral em português).
- **Referências bíblicas** e indicação de **ano A/B/C** nos domingos.
- **Rito da Missa** e orações eucarísticas (contexto, não conteúdo por dia).
- **IGMR completa em pt-BR**, artigo por artigo, útil para estudo/citação e para a camada
  explicativa da pastoral da música.
- Excelente para **conferência** de textos do Missal e para **preencher antífonas/orações** que o PT
  omitiu.

## 4. O que **não** fornece / limitações

- **Sem latim** (só vernáculo).
- **Sem antífonas do Gradual** separadas (traz a antífona do Missal; não a do Gradual).
- **Sem estrutura de API**; HTML de blog, com variação de layout e de conteúdo entre posts.
- **Cobertura irregular**: nem toda féria/santo tem página; alguns posts são antigos e podem refletir
  edições/revisões anteriores.
- **Data do post ≠ data litúrgica**: o post mensal é publicado antes (ex.: maio/2025 publicado em
  16/02/2025); a página de celebração pode ser de outro ano. A associação correta é pelo **título/
  celebração + texto**, não pela data do post.
- **Não é fonte oficial** (blog). Usar como secundária e registrar divergências.
- Série IGMR em posts individuais: navegação por busca, numeração/data do post ≠ ordem litúrgica;
  pode repetir/omitir; conferir a numeração no texto oficial.

## 5. Como usar na curadoria

1. Localizar a celebração pelo **slug/nome** (não pela data do post).
2. Abrir a página da celebração (Missal) e, se precisar de leituras, o post “Liturgia da Palavra”
   correspondente (com o ciclo).
3. Extrair antífonas/orações/leituras; comparar com PT e CDML.
4. Registrar `fonte: "hoje-e-dia-de-liturgia"`, a URL e a data da consulta.
5. Em caso de divergência, a fonte prioritária (Missal/CDML/PT) decide; registre a divergência.
6. Para **dois santos/combinação**, não espere um texto “combinado” aqui: use as regras dos Comuns
   (`regras/15-comuns-regras-missal.md`) e o Comum correspondente.

## 6. Amostras verificadas

- `.../2025/02/16/liturgia-maio-2025` — índice mensal com referências e links.
- `.../2015/04/07/liturgia-do-3o-domingo-da-pascoa/` — Missa completa (antífonas, coleta, sobre as
  oferendas, comunhão, pós-comunhão, bênção) + referências A/B/C.
- `.../2023/04/16/liturgia-da-palavra-do-3o-domingo-da-pascoa-ano-a/` — leituras/salmo/evangelho
  integrais do ano A.
- `.../2014/11/06/igmr-no-313` — IGMR n. 313 (instrumentos, órgão, Advento/Quaresma).

## 7. Decisão

**Usar** como fonte **secundária** de texto completo e conferência. **Não descartar.** Não usar como
fonte única nem para latim/Gradual. A cobertura e a confiabilidade exigem cruzamento.
