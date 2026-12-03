# 1ª semana do Advento — liturgia completa (domingo/férias, A/B/C, par/ímpar e santos)

> **Status:** implementado e importado localmente em **2026-11-27** (banco local).
> Leituras próprias dos santos em **pt-PT provisório** (pendências #27/#28).
> Nada foi commitado nesta sessão.

## 1. Escopo resolvido

A 1ª semana do Advento começa no domingo entre **27/11 e 03/12** e termina no sábado
seguinte. Foram cobertos os **7 dias** e **todos os dias litúrgicos que caem neles** nas
ocorrências 2021–2025 (A/B/C e Par/Ímpar).

| Dia | Slug | Dimensões | Conteúdo |
|---|---|---|---|
| Domingo | `adv-s1-dom` | ciclo A/B/C | próprio (leituras/salmo/2ª leitura/aclamação/evangelho por ciclo) |
| Segunda | `adv-s1-seg` | **A × B/C** | 1ª leitura varia: A = Is 4,2-6; B/C = Is 2,1-5 |
| Terça | `adv-s1-ter` | `*` (Par/Ímpar) | próprio da féria (fixo no Advento) |
| Quarta | `adv-s1-qua` | `*` | próprio da féria |
| Quinta | `adv-s1-qui` | `*` | próprio da féria |
| Sexta | `adv-s1-sex` | `*` | próprio da féria |
| Sábado | `adv-s1-sab` | `*` | próprio da féria |

As **férias do Advento** têm um único conjunto de leituras (o Lecionário ferial do Advento
não é I/II). Portanto, o mesmo conteúdo serve a **Par e Ímpar**; `ferial="*"` é correto.

**Variação de ciclo descoberta:** a segunda-feira usa **Is 4,2-6 no Ano A** (porque o domingo A
já leu Is 2,1-5) e **Is 2,1-5 em B/C**. O arquivo foi corrigido para ter as três variantes
(`ciclo` A/B/C) com evidências do PT (2022/2025 × 2021/2023/2024).

## 2. Santos/dias paralelos que caem na 1ª semana

| Dia | Slug | Grau | Antífonas/orações | Leituras/salmo/aclamação/evangelho | Comum |
|---|---|---|---|---|---|
| 30/11 | `santo-andre-apostolo` | Festa | próprias (PT-BR) | próprias (PT-BR: Rm 10; Sl 18; Mt 4) | `comum-martires`, `comum-pastores` |
| 03/12 | `sao-francisco-xavier-presbitero` | Memória | próprias (PT-BR) | próprias **pt-PT** (1Cor 9; Sl 95; Mc 16) | `comum-pastores`, `comum-santos-santas` |
| 04/12 | `sao-joao-damasceno-presbitero-e-doutor-da-igreja` | Memória facultativa | **Comum** | próprias **pt-PT** (2Tm 1; Sl 18B; Mt 25) | `comum-pastores`, `comum-doutores` |
| 06/12 | `sao-nicolau-bispo` | Memória facultativa | **Comum** | próprias **pt-PT** (Is 6; Sl 39; Lc 10) | `comum-pastores` |
| 07/12 | `santo-ambrosio-bispo-e-doutor-da-igreja` | Memória | próprias (PT-BR) | próprias **pt-PT** (Ef 3; Sl 88; Jo 10) | `comum-pastores`, `comum-doutores` |
| 08/12 | `imaculada-conceicao` | Solenidade | próprias (PT-BR) | próprias (PT-BR: Gn 3; Sl 97; Ef 1; Lc 1) | `comum-nossa-senhora` |
| 09/12 | `sao-joao-diego` | Memória facultativa | **Comum** | próprias **pt-PT** (1Cor 1; Sl 130; Mt 11) | `comum-santos-santas` |

- **Santo André** (festa) é suprimido quando 30/11 cai no 1º Domingo (2025); o conteúdo fica
  para os anos em que cai em dia de semana.
- **São Francisco Xavier** também é suprimido quando 03/12 é o 1º Domingo (2023).
- Nas **memórias facultativas**, o principal do dia é a féria; o santo é selecionável e usa
  **Comum + leituras próprias**. Não há próprios de antífonas/orações no PT local.
- Em **memórias obrigatórias** (Francisco Xavier, Ambrósio), o modo “Liturgia do dia (Missa)”
  usa antífonas/orações do santo + **leituras da féria** (como no PT); selecionando o santo,
  aparecem as leituras próprias.

## 3. Fontes

- **Antífonas/orações e leituras dos dias (PT-BR):** Pocket Terço HTML local
  (`data/liturgia/conteudo/pocketterco-html/`).
- **Leituras próprias dos santos:** Lecionário pt-PT local
  (`docs/liturgia/curadoria-multifonte/dados/fontes/liturgia-pt-leccionarios/bruto/`):
  `7_12_Dez.pdf` (Francisco Xavier, João Damasceno, Nicolau, Ambrósio, Imaculada),
  `7_16_Pastores.pdf` (Is 6; Sl 39; Sl 88; Lc 10; Jo 10), `7_17_Doutores.pdf` (Ef 3; acl.),
  `7_19_Santos.pdf` (1Cor 1; Sl 130; Mt 11; Mt 25).
- Texto pt-PT marcado com `fonte="liturgia.pt"` e `observacao` provisória (pendência #27).

## 4. Import e validação

- `liturgia:validar -- --dir=data/liturgia/conteudo`: **42 dias + 7 Comuns**, 0 erros/avisos.
- `liturgia:importar --apply --only=<14 slugs>`: **157 itens criados**; `DiaConteudo` =
  **558 itens / 42 dias+Comuns**. Backup automático do `.db` feito pelo importador.
- `test:liturgia-conteudo`: **todos passaram**.
- **API validada** (modo `dia` e modo próprio/`&dia=`):
  - Domingo A/B/C (2022/2025 A, 2023 B, 2021/2024 C) com as leituras do ciclo.
  - Segunda: A = Is 4; B/C = Is 2 (após a correção).
  - 2021-11-30 (André, festa) e 2024-12-07 (Ambrósio, memória): modo `dia` mistura
    antífonas/orações do santo + leituras da féria; `&dia=` mostra o próprio.
  - Memórias facultativas (João Damasceno, Nicolau, João Diego): Comum + leituras próprias.
  - 2025-11-30 e 2023-12-03: o **domingo vence** a festa/memória (André, Francisco Xavier).
- **Auditoria:** `liturgia:auditar-semana` agora também procura os JSONs em
  `data/liturgia/conteudo/dias` (antes só em `docs/`).

## 5. Ajustes com o Missal Romano (Brasil, 2023) — 2026-11-28

O dono forneceu o **Missal Romano (Brasil, 2023, pt-BR)**, adotado como **fonte de verdade**
para o que ele contém. Ele foi movido para
`docs/liturgia/curadoria-multifonte/dados/fontes/missal-romano/` (PDF + texto extraído, ambos
**ignorados no git**) e mapeado em `docs/liturgia/curadoria-multifonte/fontes/missal-romano.md`.

O que foi conferido/ajustado nas 3 semanas importadas:

1. **Comuns (7) refeitos.** Os JSONs anteriores eram **paráfrases** e não batiam com o Missal.
   Foram substituídos pelo texto do Missal (com a Missa escolhida anotada):
   - Pastores → III.B.1 “Para um pastor” (p. 927)
   - Doutores → I.1 “Para um doutor da Igreja” (p. 936)
   - Mártires → B.1 “Para um mártir” (p. 911)
   - Virgens → II.1 “Para uma virgem” (p. 939)
   - Santos e Santas → I.B.1 “Para um santo” (p. 947)
   - Nossa Senhora → 1.1 “No Tempo Comum” (p. 892)
   - Antífonas do Missal entram como `variante=missal`; as do Gradual foram mantidas.
2. **Coletas próprias confirmadas/adicionadas:**
   - **João Damasceno** (p. 868), **Nicolau** (p. 869) e **João Diego** (p. 874): Coleta
     própria; restante do Comum (como o Missal indica).
   - **Clemente** (p. 862), **Columbano** (p. 863) e **Catarina** (p. 865) — 34ª semana:
     Coleta própria; restante do Comum.
3. **Conferidos e sem alteração** (já batiam com o Missal): Santo André, São Francisco Xavier,
   Santo Ambrósio, Imaculada, Santa Cecília (Coleta), Santo André Dũng Lạc, Santa Isabel,
   Santos Roque González, Apresentação de Nossa Senhora; 33º Domingo e Cristo Rei.
4. **Registrado em PENDENCIAS:** #29 (Comuns revisados — resolvida), #30 (Cecília: antífonas/
   orações não constantes do Missal), #31 (Imaculada vence o domingo em 8/12) e #32 (flexão de
   gênero/número nos Comuns).

## 6. Pendências

1. **#27** — ⬜ **bloqueada**: o Missal não contém leituras e não há Lecionário **pt-BR** local;
   os textos dos santos seguem em **pt-PT provisório** (artefatos de OCR normalizados).
2. **#30** — ✅ resolvida: o conteúdo de Cecília já corresponde ao Missal (Coleta própria +
   Comum dos Mártires IV); as leituras são do Lecionário.
3. **#31** — ✅ resolvida: `ordemDestaque` da Imaculada = 90; em 2024-12-08 ela é o principal.
4. **#32** — ✅ resolvida para os casos em uso: Comuns com `(Nome)`; Catarina e Margarida com
   textos flexionados no próprio dia.
5. **#33** — ✅ resolvida (33ª semana completada); resta obter leituras próprias pt-BR de
   Roque González (hoje usa as da féria).
6. Não foram importados **cantos** nesta sessão (o dono passará os links depois).
