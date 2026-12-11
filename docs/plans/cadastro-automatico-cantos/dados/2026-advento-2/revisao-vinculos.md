# Revisão — 2ª Semana do Advento (2026-12-06 a 12)

> **Status:** ✅ liturgia e cantos importados/revisados (2026-12-04). Fonte primária:
> post do Instagram + playlist; complementos: gradualromano, Hinário Católico e Edições
> CNBB (Drive + YouTube). Ver [`../../fontes/FONTES-WEB.md`](../../fontes/FONTES-WEB.md).

## 1. Escopo litúrgico resolvido

| Data | Dia(s) litúrgico(s) | Situação |
|---|---|---|
| 2026-12-06 | `adv-s2-dom` + São Nicolau (facult.) | Domingo (Ano B); São Nicolau é suprimido |
| 2026-12-07 | Santo Ambrósio + `adv-s2-seg` | Memória (própria) |
| 2026-12-08 | Imaculada Conceição + `adv-s2-ter` | Solenidade |
| 2026-12-09 | `adv-s2-qua` + São João Diego | Memória facultativa |
| 2026-12-10 | `adv-s2-qui` + N. S. de Loreto | Memória facultativa |
| 2026-12-11 | `adv-s2-sex` + São Dâmaso I | Memória facultativa |
| 2026-12-12 | N. S. de Guadalupe + `adv-s2-sab` | Festa (padroeira da América) |

- **Ciclo/ferial:** 2026 = **Ano B** e **ferial par (II)**.
- **Liturgia:** os `adv-s2-*` foram conferidos/copiados do canônico para o work; faltavam
  antífonas/orações da **féria de sábado** (`adv-s2-sab`), completadas com o **Missal
  Romano (Brasil, 2023)** (p. 109) + antífonas do ofertório/comunhão do domingo (extensão).
- **Loreto** e **Dâmaso** não existiam como canônicos: criados com **Coleta própria** do
  Missal (p. 875) + `categorias` do Comum (BVM / Pastores) e **leituras da féria** (o Missal
  não traz leituras próprias; a memória facultativa usa as do dia). Registrado em
  `divergencias` de cada JSON.
- **Guadalupe** importada (própria + leituras) e `adv-s2-sab` completado.
- Reimportados e validados; `liturgia:validar` 0 erros, `test:liturgia-conteudo` passou.

## 2. Cantos — fonte primária (Instagram + YouTube)

- **Post:** `https://www.instagram.com/p/DgVDc4QFagS/?img_index=1` (18 slides; transcrição em
  [`extracao.md`](extracao.md)).
- **Playlist:** `https://youtube.com/playlist?list=PLVOCtzagiCr8` (canal **Leonardo Filgueira**,
  115 vídeos).
- **Itens:** 115; **109 com vídeo** e **6 sem vídeo**; 7 com cifra.
- **Casamento:** 100 automáticos + 19 ajustes manuais em `overrides.json` (salmos por
  compositor, aclamações, ofertórios e finais).
- **Flags finais:** `naoListar=false` em todos; `rascunho=false` nos 109 com vídeo;
  `rascunho=true` nos 6 sem vídeo; `sugestao` = “Sem cifra” (7 têm cifra).

### 2.1 Correções de vínculo/ano

- Os 18 salmos do post estavam com `CantoDia.anos=["A"]` (bug do importador, que assume A
  para Salmo/Aclamação). Corrigido para **`["B"]`** (o salmo do 2º Domingo B é o Sl 84).
- As 6 aclamações estavam com `anos=["A"]`; corrigidas para **`[]`** (aclamacão estável
  A/B/C).
- As 5 comunhões ligadas ao Evangelho (Mc 1) estavam com A; corrigidas para **B**.
- Adicionados `CantoConteudo`: salmos → `salmo_1` B; aclamações → `aclamacao`; comunhões do
  Evangelho → `evangelho` B.
- **Deduplicação** (mesmo canto em 1º e 2º Advento): `#606 → #408` (Eis que de longe),
  `#673 → #509` (Maria do sonho de Deus), `#675 → #9` (Ave Rainha do Céu),
  `#654 → #507` (Salmo 147 B). Links/vínculos foram movidos; duplicatas removidas.
- `#627` renomeado com “(A12)” para distinguir a versão A12 de `#626` (ambas de Paulo Neto).

## 3. Fontes complementares usadas

- **gradualromano:** `npm run cantos:gradual -- --dias=adv-s2-dom,adv-s2-seg,…,adv-s2-sab,
  imaculada-conceicao,nossa-senhora-de-guadalupe,santo-ambrosio` → **54 cantos/melodias** e
  **10 salmos** (antífonas e salmos dos dias que não estão no post).
- **Hinário Católico:** partituras anexadas a “Senhor, vem salvar teu povo” (#433),
  “É dom de amor” (#470), “Virá alguém depois de mim” (#653), “Ó, Mãe do Redentor” (#510),
  “Ó povo eleito…” (#607, Oficina) e caderno do domingo ao salmo (#597).
- **Edições CNBB — Drive:** áudios anexados a “Eis que de longe” (#408), salmo (#597),
  “Aleluia. Voz que clama” (#641), “Maranatá” (#469), “Ouço uma voz” (#652),
  “Maria do sonho de Deus” (#509); caderno PDF ao salmo (#597). Na Imaculada, áudio/caderno
  ao salmo (#604).
- **Edições CNBB — YouTube (2º Domingo):** `PLA3udg3vLd08` — vídeos anexados aos mesmos
  cantos (alguns em inglês; anotado na descrição).
- **Cantos criados a partir da CNBB:** “Por ele esperem” (#679, Refrão orante) e
  “Vem, Espírito Santo, Vem” (#680, Hino), `genericoTempos=["advento"]`.

## 4. Pendências assumidas

1. **6 cantos do post sem vídeo:** #10 Eis que de longe; #42 e #51 (salmos Paulo Neto/
   Pe. Agnaldo); #56 (salmo Ir. Miria); #103 As colinas vão ser abaixadas; #105 Visitai,
   Senhor, a vossa vinha. Ficaram listados com `rascunho`.
2. **Antífonas do gradualromano** (`entrada/ofertorio/comunhao — <celebração>`) têm nomes
   genéricos e seguem `rascunho` (conferência de correspondência). O salmo e a Imaculada
   foram enriquecidos com CNBB.
3. **Vídeos da CNBB em inglês** (Eis que de longe / salmo): são a mesma antífona em inglês;
   anotado na descrição do link.
4. **`adv-s2-sab`**: féria suprimida por Guadalupe em 2026; recebeu formulário do Missal +
   extensão do domingo. O ofertório não tem formulário próprio no Missal (usada a extensão).
5. **Loreto/Dâmaso**: leituras da féria (memória facultativa); conferir no Lecionário.

## 5. Validação

- `liturgia:validar` (0 erros), `test:liturgia-conteudo`, `test:liturgical`,
  `test:regras-cantos` e `npm run build` — OK.
- `/api/dia/cantos?data=2026-12-06` → 152 cantos em 17 grupos (Salmo com 19 versões).
- Salmo do 2º Domingo B aparece em 2026 e **não** vaza para 2025-A nem 2024-C.
- `/api/dia/conteudo` de 2026-12-06…12 responde com todos os dias/alternativos.

## 6. Handoff / contexto para a próxima sessão

- **Artefatos desta importação:** `post.json`, `extracao.md`, `youtube.json`/`youtube.jsonl`,
  `youtube-details.json`, `matches.md`, `overrides.json`, `decisao.draft.json`,
  `decisao.final.json`, `relatorio.md` e este arquivo.
- **Fontes usadas:** Instagram `https://www.instagram.com/p/DgVDc4QFagS/?img_index=1`;
  playlist `PLVOCtzagiCr8` (Leonardo Filgueira); gradualromano; Hinário Católico
  `https://hinariocatolico.com.br/domingos/2o-domingo-do-advento-ano-b.html`; Edições CNBB
  (Drive e playlist `PLA3udg3vLd08`). Detalhes/IDs em
  [`../../fontes/FONTES-WEB.md`](../../fontes/FONTES-WEB.md).
- **Base após a importação (2026-12-11):** `DiasLiturgicos` 653 · `Canto` 671 ·
  `CantoDia` 623 · `CantoConteudo` 283 · `DiaConteudo` 768 · `Calendario` 6068 ·
  `Configuracao` 1. Na 2ª semana: `adv-s2-dom` 21 itens/126 cantos; férias 12/1;
  Guadalupe 12/12; Loreto/Dâmaso 5/0.
- **HTML local do PT:** 2.172 arquivos (até **2026-12-12**), nos dois espelhos; manifesto
  atualizado. Para datas além disso, buscar no site e salvar antes de extrair.
- **Validação:** `liturgia:validar`, `test:liturgia-conteudo`, `test:liturgical`,
  `test:regras-cantos` e `npm run build`.
- **Pendências:** as da §4 + `PENDENCIAS.md` #26/#27/#36. O `tc-s34-dom` estrutural está
  vazio (o 34º Domingo é sempre Cristo Rei); decidir supressão no calendário.
