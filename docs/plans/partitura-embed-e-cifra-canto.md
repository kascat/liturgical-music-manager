# Plano: Modo partitura (embed) + largura da cifra na tela do canto

**Status:** ✅ concluído — item 2 (**largura da cifra**) e o **modo partitura (embed)**
(consolidado em [`concluidos/modo-partitura-e-midia.md`](concluidos/modo-partitura-e-midia.md):
abas, URLs do Drive, impressão, mídia embutida e script em massa).
**Área:** tela `/lista` (listas) + tela `/canto/[id]`.

---

## 1. Modo de visualização "Partitura"

### Objetivo
Poder visualizar a **partitura** de um canto no lugar da cifra, exibindo um *embed*
do arquivo da partitura (a partir dos links cadastrados no canto).

### Regras
- Considerar links do tipo **`Partitura`**.
- Cada link poderá ter uma marcação (ex.: `exibirPartitura: boolean`) indicando
  **qual** link será usado no embed — mesmo padrão do `exibirVisualizacao` atual
  (que já é usado para o player de áudio/vídeo, com máximo de 1).
- Formatos:
  - **PDF direto** (URL terminando em `.pdf` ou de um domínio que sirva o PDF):
    embutir via `<iframe>`/`<object>` (ex.: `<iframe src="...pdf">`).
  - **Link para site hospedeiro** (ex.: `scribd.com`, `docs.google.com`, `drive.google.com`):
    tentar embed quando houver URL de embed conhecida; caso contrário, **não embutir**
    e mostrar fallback (botão "Abrir partitura").
  - Se não for possível embutir, manter o link externo.
- Onde aplicar:
  - **`/lista`**: um botão/toggle "Modo partitura" (por canto ou global). No modo partitura,
    cada canto **com** partitura marcada exibe o embed; os que **não** têm continuam exibindo
    a **letra/cifra** (modo misto). Hoje o foco é imprimir letra/cifra — este modo é o
    complemento para quando houver partitura.
  - **`/canto/[id]`**: nova aba/modo "Partitura" ao lado de Letra/Cifra.
  - Impressão/`.docx`: por padrão continua cifra/letra; avaliar se o embed entra na impressão
    (hoje o `exportar-docx` **não** inclui partitura).

### Modelo de dados
- Novo campo no `Link` (Boolean, default `false`): `exibirPartitura` — análogo ao
  `exibirVisualizacao`.
- Ajustes: schema Prisma + migration + `LinksInput.vue` (checkbox "Exibir partitura"
  para links do tipo Partitura, permitindo no máximo 1) + `exportar-docx` não é afetado
  (partitura não entra no docx).

### Pendências/riscos
- Detectar se uma URL é PDF confiável (extensão `.pdf` + content-type via HEAD é custoso).
- Alguns sites (Scribd) bloqueiam iframe (`X-Frame-Options`/CSP) — precisa fallback.
- Google Drive já tem embed (`/preview`), pode ser reaproveitado do `MediaEmbed`.

---

## 2. Largura da cifra na tela do canto (`/canto/[id]`)

### Problema
Quando o texto da cifra é largo horizontalmente, ele fica **cortado** dentro do bloco
da cifra. A tela do canto **não** segue o mesmo padrão de largura da tela de
impressão/lista.

### Comportamento desejado
- Mesmo que o texto ultrapasse a largura do bloco, ele deve ser **exibido para fora**
  do bloco **sem quebra de linha** (mantendo `white-space: pre`).
- Avaliar abordagens:
  - Deixar o bloco **transparente** / sem `overflow: hidden`, permitindo o "vazamento"
    horizontal (com `overflow: visible`), possivelmente com um leve scroll no container
    da página.
  - Ou aplicar a **mesma largura fixa** usada na tela de impressão/lista (paridade com
    o `.docx`), garantindo que a cifra caiba como no arquivo.
- Não deve quebrar linha (isso afetaria a leitura da cifra).

---

## Observações
- Manter o padrão de largura da tela de impressão/lista como referência (paridade site ↔ `.docx`).
- Validar em desktop e mobile.
