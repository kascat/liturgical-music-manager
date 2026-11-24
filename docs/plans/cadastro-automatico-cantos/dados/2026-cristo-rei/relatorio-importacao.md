# Importação — Solenidade de Cristo Rei (2026-11-22)

**Post:** https://www.instagram.com/p/Dfw87bslTSD/
**Playlist:** https://www.youtube.com/playlist?list=PLO0p1T7s_kks
**Dia principal:** `cristo-rei` (ordem 70) · **Data:** 2026-11-22
**Semana:** `tempo-comum-34` (usada só no canto de antífona da semana)
**Ano litúrgico:** A

## Resultado

| Métrica | Valor |
|---|---|
| Itens do post | 118 |
| Cantos criados | **107** (todos `rascunho`+`sugestao`+`naoListar`) |
| Cantos enriquecidos | **11** (`#195, #196, #197, #250, #251, #254, #106, #139, #286, #288, #211`) |
| Mesclados | **1** (`#389` “Jesus Cristo ontem, hoje e sempre” → `#319`) |
| Sem vídeo (pendente) | **7** |
| Com alguma pendência | 29 |
| Vínculo especial de semana | **1** (`#32` “O Senhor vai falar-nos de paz”) |
| Duplicatas de link | 0 |

## Vínculo especial (o caso da liturgia)

- **`#32` “O Senhor vai falar-nos de paz”** (Pe. Jocy Rodrigues) é **antífona da 34ª semana
  do Tempo Comum**.
- Foi vinculado a **`tc-s34-dom` + `tempo-comum-34`**, **não** a `cristo-rei`
  (`vinculos.json`).
- A data 2026-11-22 tem três dias: Cristo Rei (70), 34º Domingo do TC (60) e Santa Cecília
  (40). O canto foi para o 34º Domingo/semana intencionalmente.
- Os demais 117 itens ficaram em `cristo-rei` com a observação “avaliar se vale para a
  semana (`tempo-comum-34`)”. Sem os textos/antífonas da liturgia, não é possível decidir
  com certeza os casos genéricos.

## Enriquecimentos cruzados (posts diferentes)

Cantos do post do 33º Domingo que reapareceram e ganharam também o dia de Cristo Rei:

- `#250` “Bendito sejas, Senhor Deus!”
- `#106` “Bendito sejais, Senhor” (Prece das Ofertas)
- `#197` “O Reino de Deus é paz e justiça”
- `#211` “Jesus Cristo, esperança do mundo”
- `#288` “Anunciaremos teu Reino, Senhor!” (mantida a correção manual de Pe. José Weber)

## Ajuste de duplicata (mesmo canto em dois momentos)

- `#389` “Jesus Cristo ontem, hoje e sempre” (Final, vídeo `F7Qk26IF9rg`) foi **mesclado**
  em `#319` (Abertura, vídeo `xV8vU14qRiw`).
- `#319` ficou com **momentos Abertura + Final**, os **dois vídeos** e uma observação do
  ajuste. O `#389` foi removido.
- Regra para as próximas importações: **mesmo título+crédito repetido no mesmo post =
  mesmo canto** (mesclar momentos/vídeos), salvo versões com crédito/ref diferente.

## Auditoria (`cantos:auditar --only-new=290`)

- **0 duplicatas** no lote novo.
- **0 vídeos compartilhados**.
- **1 “possível duplicata editada”** que na verdade são **versões intencionais**:
  `#375` “O Senhor em seu trono (Sl 28)” × `#376` “O Senhor em seu trono (Sl. 71)”
  (mesmo autor, referências diferentes).
- **138 versões** de mesmo título (autores/refs/vídeos diferentes) — esperado.

## Pendências para revisão

- **7 sem vídeo**: `#17` (Marcela Buback), `#39` (Fortunata/Weber), `#42` (Paulo Neto),
  `#45` (Vanessa Piaz), `#53` (Frei Fabreti), `#81` (Frei Joel Postma), `#82` (Frei Luiz
  Turra).
- 29 itens com observação de conferência (match por aproximação/manual, semana, etc.).
- Genéricos (refrão orante, finais marianos, “Viva Cristo Rei”, etc.) ficaram em Cristo Rei
  com “avaliar se vale para a semana”; revisar quando houver liturgia/antífonas.

## Notas de processo

- **Letra/cifra das descrições**: ainda **não** são gravadas em `Canto.cifra`. O processo
  usa descrição para autores/referências/links e casamento; a captura de letra/cifra fica
  para a fase seguinte (junto com cifras/partituras).
- **Backup**: `data/liturgy.db.bak-pre-import-cristo-rei-20261124-145431`.
- BD ao final: **395 cantos / 848 links**; `cristo-rei` com 116 vínculos e `tc-s34-dom`
  com 1.
