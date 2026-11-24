# Fonte — CDML / Música Litúrgica (Google Sites)

> **id:** `cdml-musicaliturgica` · **tipo:** site pastoral (Google Sites) · **idioma:** pt-BR + latim
> **Status:** ✅ mapeada (2026-10-30) · **Decisão:** **usar como fonte principal de complemento**
> para **antífonas/orações e Comuns**; cobertura parcial; conferir com o Missal/PT.

## 1. Acesso

- Base: `https://sites.google.com/view/musicaliturgica/`
- Seções:
  - **Missal Romano** → **Próprio do Tempo**:
    Advento (1º–4º domingos, 1ª–3ª semanas, dias 17–24/12), Natal, Quaresma (Cinzas e dias
    seguintes), Semana Santa (Domingo de Ramos, Segunda-feira), Tempo Pascal, Tempo Comum
    (2º Domingo), Solenidades do Senhor no Tempo Comum.
  - **Missal Romano** → **Próprio dos Santos** (por mês: janeiro a dezembro).
  - **Missal Romano** → **Formulários Comuns**: Dedicação de uma igreja, Nossa Senhora, Mártires,
    Pastores, Doutores da Igreja, Virgens, Santos e Santas.
  - **Missas Rituais**, **Missas e Orações para Diversas Necessidades**, **Missas Votivas**,
    **Missas dos Fiéis Defuntos**, **Apêndice**.
  - **O Rito da Missa**: `.../missal-romano/o-rito-da-missa` — Ordinário da Missa com povo
    (ritos iniciais, palavra, eucaristia, ritos finais) e **muitas opções** (saudações, ato
    penitencial, prefácios, Orações Eucarísticas, comunhão etc.); link para PDF completo; também
    o rito sem povo.
  - **IGMR**, **Constituição Apostólica**, **Carta Apostólica**, **Normas Universais e o Calendário**.
  - **Estudo**: formação permanente, partitura, Salmos, Formulários, Liturgia das Horas.
- Cada página de Comum pode ter **PDF para download** (Google Drive) e o texto integral.

## 2. Cobertura observada

- **Formulários Comuns**: os 7 Comuns estão presentes; a página do **Comum dos Mártires** é
  especialmente rica (várias Missas para vários mártires/um mártir, fora e no Tempo Pascal).
- **Próprio do Tempo**: cobertura **parcial** — há páginas para Advento, Quaresma, alguns dias de
  Semana Santa, Tempo Pascal, 2º Domingo do TC e Solenidades; **não** há todos os domingos/férias.
- **Próprio dos Santos**: menu por mês; a página de **Outubro** extraída não mostrou conteúdo
  (possivelmente vazia, em imagem/JS ou não preenchida). Verificar mês a mês.
- **O Rito da Missa**: transcrição do Ordinário com opções (atos penitenciais, saudações,
  prefácios, Orações Eucarísticas I/II etc.); **não** cobre leituras próprias do dia.
- **IGMR/documentos**: seção com o texto da IGMR e documentos conexos (conferir a edição).
- **Sem leituras/evangelho** (é Missal, não Lecionário).

## 3. O que fornece bem

- **Antífonas** (entrada, ofertório, comunhão), **coleta**, **sobre as oferendas**,
  **depois da comunhão**, em português **e latim**.
- **Comuns completos**, com **várias opções** de antífonas/orações e regras de uso.
- **Regras do Missal para Comuns** (ver [`regras/15-comuns-regras-missal.md`](../regras/15-comuns-regras-missal.md)):
  - combinar antífonas/orações do mesmo Comum;
  - usar singular/plural para um/vários santos;
  - em memórias, sobre as oferendas/pós-comunhão podem vir do Comum ou da féria;
  - no Tempo Pascal, acrescentar “Aleluia” às antífonas de entrada/comunhão.
- **Latim** das antífonas/orações, útil para conferir texto e tradução.
- **Textos fixos do Ordinário da Missa** com opções, úteis como base para a página de
  instruções do músico (conferir com o Missal oficial).
- Sugestões de canto (“Para o canto”) — **não** são texto oficial.

## 4. O que **não** fornece / limitações

- **Sem leituras, salmo, aclamação ou evangelho**.
- **Cobertura parcial** do Próprio do Tempo/Santos; pode não ter o dia que você precisa.
- **Google Sites**: HTML pesado/JS; algumas páginas podem aparecer vazias na extração; PDFs em Drive.
- **Não é fonte oficial** (comissão diocesana), embora transcreva o Missal. Conferir com PT/Missal.
- Pode haver diferenças de revisão/tradução em relação ao PT.
- **Pode não refletir os ajustes mais recentes da CNBB** no Ordinário; não há metadados de edição
  visíveis na extração. Conferir cada texto contra o Missal oficial.
- Google Sites: extração perde links/estrutura; o PDF completo pode ser mais fiel.

## 5. Como usar na curadoria

1. Para **antífonas/orações** de um dia: procurar no Próprio do Tempo/Santos pelo nome da celebração.
2. Para **Comuns**: usar a página do Comum correspondente; escolher as opções e registrar
   `variante`/`opcao`/`uso`.
3. Para **dois santos/combinação**: usar as regras de `regras/15-comuns-regras-missal.md` — mesmo Comum uma vez, plural;
   Comuns diferentes: maior grau/próprio; se houver formulário combinado, registrar.
4. Comparar com PT; se divergir, registrar em `divergencias`.
5. Registrar `fonte: "cdml-musicaliturgica"`, URL e data.

## 6. Amostras verificadas

- `.../missal-romano/próprio-do-tempo/advento/1º-domingo` — antífonas/orações em PT+LA, com links
  para o Gradual e sugestões de canto.
- `.../missal-romano/formulários-comuns/comum-dos-mártires` — várias Missas, texto integral e regras
  dos Comuns (singular/plural, combinação, Aleluia pascal).
- `.../missal-romano/formulários-comuns` — índice dos 7 Comuns.
- `.../missal-romano/o-rito-da-missa` — Ordinário da Missa com opções; base para a página de
  instruções do músico (conferir edição/atualização).

## 7. Decisão

**Usar** como **principal complemento de antífonas/orações e Comuns** (incluindo latim e regras de
combinação). **Não descartar.** Cobertura parcial: inventariar páginas antes de depender dela.
