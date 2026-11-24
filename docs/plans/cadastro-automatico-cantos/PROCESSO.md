# Processo de cadastro automatizado de cantos — runbook

**Status:** 📋 processo definido (v1) + análises pré-cadastro concluídas
([`ANALISE-PRE-CADASTRO.md`](ANALISE-PRE-CADASTRO.md)). Aguardando implementação do script
de cadastro e primeira execução real com revisão humana.
**Última revisão:** 2026-11-21.
**Pasta irmã:** [`README.md`](README.md) (ideia/contexto) · [`dados/`](dados/README.md)
(formato) · [`fontes/`](fontes/README.md) (insumos).

> Este é o documento que uma IA futura deve seguir para executar o processo de ponta a
> ponta. Ele separa **extração**, **decisão** e **cadastro**, e define **quando perguntar**
> em vez de assumir.

---

## 1. Entradas

Obrigatório:
- Link do post do Instagram (carrossel com as sugestões).
- Opcional: link da playlist do YouTube (se não vier, extrair da legenda do post).
- Opcional: data/semana/dia litúrgico desejado (se o post não deixar claro).

Saídas (artefatos):
- `dados/<ano>-<slug-semana>/post.json` — metadados do post + slides.
- `dados/<ano>-<slug-semana>/youtube.json` — playlist e vídeos.
- `dados/<ano>-<slug-semana>/extracao.md` — transcrição legível por seção/momento.
- `dados/<ano>-<slug-semana>/youtube-details.json` — descrições enriquecidas (Fase 4).
- `dados/<ano>-<slug-semana>/decisao.json` — decisão final pronta para cadastro.
- `dados/<ano>-<slug-semana>/relatorio.md` — criados/enriquecidos/pendentes/ignorados.

---

## 2. Fase 0 — Identificar dia/semana (bloqueante)

1. Extrair da legenda/título do post: expressão litúrgica (“33º Domingo do Tempo Comum,
   Ano A”), data ou semana.
2. Resolver no motor:
   - `obterQueryDiaLiturgico(data)` → `tempo`, `semanaNumero`, `diaSemana`, `slug`.
   - Se só houver a expressão, achar o ano/data correspondente (calendário do projeto).
3. Converter para os identificadores do sistema:
   - Dia: `DiasLiturgicos.slug` (ex.: `tc-s33-dom`).
   - Semana: `Canto.semanas` (ex.: `tempo-comum-33`, via `constants/liturgia.ts`).
   - Ano litúrgico: `A`/`B`/`C` (vai em `CantoDia.anos` quando aplicável).

### Regra de ouro: **não adivinhar**

**Perguntar ao dono antes de prosseguir** quando:
- O post não nomeia um dia/semana única (ex.: “cantos para a semana”, “Tempo Comum”).
- A data civil tem **mais de um** `DiasLiturgicos` (ex.: domingo + santo/festa) e o post
  não diz qual é.
- O ano litúrgico (`A`/`B`/`C`) não está claro e muda o vínculo.
- A data inferida parece divergir da data de publicação/uso do post.
- A playlist não é identificável na legenda.

Se não for possível perguntar na hora: **cadastrar com `naoListar = true`** e gravar em
`observacoes` exatamente o que deve ser confirmado antes de desmarcar.

### 2.1 Carregar as referências **do banco/constantes** (não hardcodar)

Sim: a decisão de vínculo deve sempre consultar as referências reais do sistema, nunca uma
lista fixa no script.

- **Dias litúrgicos (banco):**
  - `prisma.diasLiturgicos.findMany({ select: { id, slug, nome, semanaSlug, tempo, grau, ordemDestaque, diaSemana, dataFixa } })`.
  - Buscar por `slug` (preferencial) e/ou `nome` normalizado (sem acento/caixa).
  - Se o dia citado no post **não existir** no banco → **não criar dia automaticamente**:
    perguntar/registrar pendência.
- **Calendário do ano (lazy):** a tabela `Calendario` pode não ter o ano gerado.
  - `const n = await prisma.calendario.count({ where: { ano } })`
  - `if (n === 0) await gerarCalendarioAno(ano)` (`server/utils/liturgical-calendar.ts`)
  - `prisma.calendario.findMany({ where: { data }, include: { diaLiturgico: true }, orderBy: { diaLiturgico: { ordemDestaque: 'desc' } } })`
  - Se houver **mais de um** dia na data, listar candidatos (slug, nome, grau,
    `ordemDestaque`) e decidir conforme §9.4 (perguntar se o post não nomear).
- **Semanas (constantes, não tabela):** usar `SEMANAS`, `SEMANA_LABELS` e
  `semanaSlug(tempo, numero)` de `constants/liturgia.ts`; validar o slug em `SEMANAS` antes
  de gravar em `Canto.semanas`.
  - Atenção: no CSV canônico a coluna `regra` escreve `semana-tempo-comum-33`; o slug real
    usado no banco/`Canto.semanas` é `tempo-comum-33`.
- **`DiasLiturgicos.semanaSlug`**: usar para conferir se o dia pertence à semana escolhida.
- **Ano litúrgico (A/B/C):** vem do título/caption do post (ex.: “Ano A”). Se não vier,
  perguntar; não deduzir silenciosamente.

---

## 3. Fase 1 — Extrair o post (Instagram)

Procedimento validado (2026-11-21):
1. Requisitar a URL do post com **User-Agent de bot** (`Googlebot` ou
   `facebookexternalhit`). A página normal/`embed` cai em login.
2. No HTML, localizar o `<script type="application/json">` que contém o objeto com
   `"code": "<shortcode>"` e `carousel_media` (JSON do SSR).
3. Extrair: legenda, autor, data, lista de slides, URLs das imagens (maior resolução).
4. Baixar as imagens **na mesma execução** (URLs do CDN expiram).
5. Ler as imagens por visão e transcrever **texto exato**, seção por seção, em
   `extracao.md` (títulos, créditos, referências, textos de antífona).

Cuidados:
- UA de bot é frágil (pode bloquear/mudar). Ter fallback: `facebookexternalhit`, cookies de
  sessão ou prints locais em `fontes/`.
- Nunca “corrigir” o texto na extração; correções vão para a decisão/observações.

---

## 4. Fase 2 — Extrair a playlist (YouTube)

1. Obter a URL da playlist na legenda do post (ou do dono).
2. Listar vídeos:
   `yt-dlp --flat-playlist --dump-json "<playlist>"` → id, título, canal, duração.
3. Validar disponibilidade dos vídeos (oEmbed e/ou `yt-dlp`); registrar falhas.
4. Guardar em `youtube.json`.

Observações:
- A playlist pode ter **mais vídeos que o post** (sobras de outros domingos, versões em
  inglês, genéricos) e **múltiplas versões** do mesmo canto.
- A **ordem da playlist tende a acompanhar a ordem do post** — usar como sinal de match.

---

## 5. Fase 3 — Montar itens e casar post ↔ playlist

Para cada seção/imagem, gerar itens com:
- `momento` (mapeado para `MOMENTOS` — ver §6);
- `titulo`, `creditos` (como no post), `referenciaBiblica` (extraída de “Letra/Texto”);
- `textoOriginal` (linha completa, para auditoria).

Casamento com vídeos, em ordem de força:
1. **URL/vídeo já vinculado** a um canto existente → certo.
2. **Título normalizado + autor/crédito** compatível → alta confiança.
3. **Título normalizado + seção/momento + posição na playlist** → média confiança.
4. **Título aproximado** (similaridade alta) → baixa confiança → revisão.
5. Sem correspondência → `match = nao_encontrado` → revisão.

Regras:
- **Não** casar só por título quando houver versões com autores diferentes (são cantos
  distintos).
- Sobras da playlist que não têm item no post: **não cadastrar**; listar em relatório.
- Ambigüidade: escolher o candidato mais provável **somente** se a confiança for alta;
  caso contrário, deixar pendente e explicar em `observacoes`.

---

## 6. Mapeamento de seções → `Canto.momentos`

| Seção do post | Valor em `MOMENTOS` |
|---|---|
| Refrão orante (inicial) | `Refrão orante` |
| Abertura / Entrada | `Abertura` |
| Ato penitencial | `Perdão` |
| Glória | `Glória` |
| Salmo responsorial | `Salmo` |
| Sequência | `Sequência` |
| Aclamação ao Evangelho | `Aclam. ao Evangelho` |
| Creio | `Creio` |
| Oração dos Fiéis | `Oração dos Fiéis` |
| Apresentação das oferendas / Ofertório | `Ofertório` |
| Santo | `Santo` |
| Cordeiro de Deus | `Cordeiro` |
| Comunhão | `Comunhão` |
| Pós-Comunhão | `Pós-Comunhão` |
| Final | `Final` |
| Canto Mariano | `Canto Mariano` |

Se a seção não existir em `MOMENTOS`, **não inventar**: mapear para a mais próxima ou
deixar vazio com observação.

---

## 7. Fase 4 — Enriquecimento pelas descrições do YouTube

> Executar **antes dos primeiros cadastros reais**, como fase separada. Objetivo:
> complementar o canto e descobrir links úteis, sem anexar lixo.
>
> Script: `npm run cantos:descricoes -- --dir=<pasta> [--limit=N]` gera
> `youtube-details.json` com `descricao` (texto bruto, para auditoria/cruzamentos),
> `autores`, `referencias` e `links` classificados.
>
> **A descrição bruta é arquivada, mas NÃO é copiada automaticamente para `Canto.cifra`.**
> A captura de letra/cifra das descrições fica para uma fase própria (ver §15.1).
>
> **Checklist de interpretação da descrição (IA, não automático):**
> 1. O texto é a **letra/cifra deste canto** ou é crédito/link/letra de outro canto?
> 2. O canto é **genérico de um tempo litúrgico** (Advento, Quaresma, Tempo Comum…)?
> 3. É uma **versão diferente** (autor/refrão/vídeo) da mesma obra?
> 4. Em dúvida: **observação/pendente**, não copiar nem vincular automaticamente.

1. Para cada vídeo casado, obter a descrição (`yt-dlp --skip-download --dump-json`).
2. Extrair URLs e o texto ao redor (contexto).
3. Classificar cada link:
   - contém “cifra” → `Cifra`;
   - contém “partitura”/“score”/PDF de música → `Partitura`;
   - áudio/playback → `Audio`;
   - vídeo/YouTube/Spotify → `Video`/`Audio` (o vídeo principal já é o `Link` do canto);
   - redes sociais/canal/instagram → **não é link do canto** (ignorar ou observação);
   - apostila/página de salmos → `Partitura`/`Cifra` conforme o conteúdo.
4. Anexar automaticamente **apenas** quando o contexto for claramente do mesmo canto.
   Caso contrário: `status = pendente` + `observacoes` (“Verificar link X da descrição”).
5. Aproveitar informações textuais (compositor, álbum, referência bíblica, dia litúrgico)
   para complementar `artistas`, `fonteBiblica` e `observacoes` — com a mesma regra de
   certeza.

Cuidados:
- Descrição pode ter links de outros cantos, playlists, redes e materiais gerais.
- **Não copiar arquivos** de terceiros para o repositório; guardar **links**.
- `LINK_TIPOS` atual: `Cifra | Partitura | Audio | Video`. Se aparecer um tipo recorrente
  que não encaixa (ex.: “Apostila”, “Playback”), avaliar adicionar ao enum em PR próprio.

---

## 8. Fase 5 — Busca de cifra em fontes externas

> Também **antes dos cadastros reais**, após a Fase 4. Fontes avaliadas: sites como
> `musicasparamissa.com.br` e `cifraclub.com.br` (e outras que se mostrarem viáveis).

Regras de segurança:
- Só considerar candidato com **alta certeza**: título normalizado equivalente **e**
  autor/crédito compatível **e** contexto litúrgico coerente. Título igual com autor
  diferente = **não é** o mesmo canto.
- Se houver mais de um candidato: **não escolher sozinho**; listar opções e marcar
  `pendente`.
- Respeitar `robots.txt`/termos de uso e limites de requisição. Não contornar bloqueios.
- Preferir **anexar o link** (`Link` tipo `Cifra`) e deixar a cifra para revisão humana.
- Se for importar o texto da cifra para `Canto.cifra`: fazer apenas quando a fonte permitir
  e o match for inequívoco; sanitizar com `sanitizarCifra` (só `<strong>`); caso contrário,
  deixar pendente.

Critérios de aceite:
- `status = anexar` somente com título+autor+contexto.
- `status = pendente` quando faltar autor ou houver homônimos.
- `status = ignorar` quando claramente for outro canto.

---

## 9. Fase 6 — Decisão de cadastro (deduplicação e vínculos)

### 9.1 Normalização para comparação
- Minúsculas, sem acentos (NFD), pontuação removida, espaços colapsados.
- Comparar `nome` + `artistas` (normalizados) + `fonteBiblica` + `momentos`.

### 9.2 Deduplicação (consulta obrigatória ao BD)

O importador **pré-carrega todos os cantos** (com links e dias) antes de criar qualquer um.
Ordem de decisão:

1. **Vídeo já vinculado** (mesmo `videoId` do YouTube em qualquer link) → **mesmo canto**
   (enriquecer). É a chave mais forte, inclusive se nome/artistas foram editados.
2. **Mesmo título normalizado**:
   - comparar o **crédito** do item com o crédito gravado em `observacoes` (`Créditos: ...`)
     e os **autores**;
   - crédito exato (ou similaridade ≥ 0.7) → **mesmo canto** (enriquecer);
   - mesmo título+autor, mas **crédito/versão diferente** → **versão separada** (criar novo
     e listar os candidatos em `observacoes`);
   - sem crédito para comparar → usar autor; se empatar, candidato em `observacoes`.
3. **Título parecido** (similaridade alta) + autor/crédito compatível → provável mesmo canto;
   enriquecer com observação “conferir”.
4. **Título igual, autores diferentes** → **versões** (criar separado, listar candidatos).
5. **Sem vídeo** (ex.: canto só no post): casar por **título + crédito exato**; se não houver,
   criar com observação.
6. Sem match → criar novo.

> **Importante:** o mesmo título+autor pode ter **várias gravações/versões** (ex.: salmo com
> 17 versões, “Para mim só há um bem” com Sl 72/33/118). O vídeo, o crédito e a referência
> bíblica distinguem a versão; **não fundir** só por título+autor.

### 9.2.1 Auditoria de similares (QA)

Depois de importar, rodar:

```bash
docker exec liturgical-music-dev npm run cantos:auditar -- --only-new=<primeiroIdNovo>
```

O script **não grava**; lista:
- duplicatas prováveis (mesmo vídeo+título, ou título+autor+crédito);
- vídeos compartilhados (mesmo vídeo com títulos diferentes — comum em cantos genéricos);
- possíveis duplicatas editadas;
- versões com mesmo título (normalmente intencionais).

Resultado da 1ª importação (33º Domingo): **0 duplicatas novas**; no BD inteiro há **1
duplicata antiga** (`#33/#34`, mesmo vídeo+título, fora deste lote) e **77 vídeos
compartilhados** pré-existentes (genéricos). As 218 “versões” de mesmo título são
intencionais (autores/refs/vídeos diferentes).

### 9.3 Vínculos (o que o post mostra)
- **Dia**: criar `CantoDia` para o `DiasLiturgicos.slug` identificado. Preencher `anos` com
  o ano litúrgico quando o post indicar; `paridades` só quando aplicável.
- **Semana**: adicionar o slug em `Canto.semanas` quando o post/playlist indicar uso na
  semana (“e durante a semana”), ou quando a decisão humana confirmar.
- **Tempo (genérico)**: quando o canto for **do tempo inteiro** (ex.: Advento, Quaresma,
  Tempo Comum) e não de um dia/semana específico, usar `Canto.genericoTempos` (um ou mais
  slugs: `advento`, `quaresma`, `tempo_comum`, etc.). Ex.: canto fixo de missa / preces de
  ofertório que servem para todo o Tempo Comum.
  - **Genérico conhecido:** **remover** vínculos de dia/semana, adicionar `genericoTempos`
    e **listar** (`naoListar=false`). Não manter o canto “preso” a um domingo só porque veio
    num post.
  - **Incerto (genérico × específico):** **não** criar vínculo de dia/semana/tempo; manter
    `naoListar=true`, `rascunho=true`, `sugestao=true` e explicar em `observacoes`.
  - Se o canto for genérico **e** também aparecer em um dia específico por outra fonte,
    o vínculo de dia pode ser mantido (é o mesmo canto enriquecido).
- **Repetição entre posts**: o mesmo canto pode aparecer em semanas/domingos diferentes.
  **Enriquecer** o canto existente (mais dias/semana/tempo) e **não duplicar**. Se for
  genérico do tempo, adicionar o tempo em `genericoTempos`.
- **Não especular** outros vínculos. Se for evidente que serve para outro dia/tempo,
  registrar como **sugestão em `observacoes`**; o vínculo extra será feito quando o canto
  reaparecer em outro post (incremento) ou por decisão do dono.

### 9.4 Regra para dia civil com múltiplos dias litúrgicos
- Consultar `Calendario`/`DiasLiturgicos` da data.
- Se houver mais de um: associar **somente** ao que o post nomeia. Sem nome claro →
  **perguntar**; se não der, `naoListar = true` + observação com a lista de candidatos.

### 9.5 Campos do canto
- `nome`: título como no post (sem sufixos de seção).
- `artistas`: nomes extraídos dos créditos, um por item do array (sem “Letra:”/“Música:”
  no valor). Guardar a linha de crédito completa em `observacoes`.
- `fonteBiblica`: referências bíblicas extraídas (ex.: `Jr 29,11; Sl 33`); `null` se não
  houver.
- `momentos`: mapeado conforme §6.
- `links`: vídeo do YouTube (`tipo: Video`) + links de cifra/partitura aprovados.
- `observacoes`: bloco padronizado (ver §9.6).
- `cifra`: vazio nesta fase (Fase 5 decide).
- `artistas` — regra de divergência de créditos (ver §9.5.1).

#### 9.5.1 Divergência de créditos (post × vídeo × descrição)

O post pode simplificar/errar créditos; o título/descrição do vídeo costuma detalhar
letrista/compositor. Regra:

1. Comparar a linha do post com o **título do vídeo**, a **descrição** e o canto existente.
2. Se o vídeo/descrição trouxer um crédito **explícito e coerente** que o post não tem
   (ex.: “Letra: X | Música: Y”), **complementar** `artistas` e registrar a divergência em
   `observacoes`.
3. Se houver conflito sem fonte clara, **não alterar** `artistas`; apenas registrar em
   `observacoes` o que conferir.
4. Exemplo real (2026-11-21): “Anunciaremos teu Reino, Senhor!” — post: “Letra e Música:
   Cristobal Halffter”; título do vídeo: “Letra: Pe. José Weber | Música: C. Haffter”.
   Ajustado para `["Pe. José Weber", "Cristobal Halffter"]` e anotado (C. Haffter =
   Cristobal Halffter).

### 9.6 Flags e observações
- **Canto novo**: `rascunho = true`, `sugestao = true`, `naoListar = true`.
- **Canto existente enriquecido**: **não alterar** flags atuais; apenas acrescentar
  links/vínculos e observação.
- **Marcação final após revisão**:
  - próprio do dia ou **genérico conhecido** → `naoListar=false`; `rascunho/sugestao` podem
    ficar `true` se faltar vídeo/verificação;
  - **incerto** → `naoListar=true` + `rascunho=true` + `sugestao=true`, com o motivo na
    observação (é a lista filtrável no admin).
- `observacoes` (anexar, nunca sobrescrever):
  ```
  [auto <AAAA-MM-DD>] Fonte: <post URL>. Momento: <...>. Créditos: <linha original>.
  Pendências: <...>
  ```
  Pendências típicas: vídeo associado por aproximação; dia/semana a confirmar; link de
  cifra/partitura a validar; ano A/B/C a confirmar; canto possivelmente serve para a semana.

### 9.7 Vínculo domingo × semana e dependência da liturgia do dia

Regra **atual** (sem os textos da liturgia importados):

- Vincular **ao dia** identificado (`tc-s33-dom` etc.).
- Só adicionar `Canto.semanas` quando a fonte disser explicitamente “e durante a semana”
  (ou o dono confirmar).
- Nos demais, deixar a observação: “avaliar se vale para a semana (`tempo-comum-33`)”.

**Por que não decidir sozinho agora:** a extensão da antífona do domingo do Tempo Comum
para os dias da semana (quando o dia não tem antífona própria, ou quando há outro dia
litúrgico de maior prioridade na data civil) é uma **regra litúrgica** que depende dos
textos/antífonas por dia (`DiaConteudo`) e dos Comuns. O sistema já resolve **qual dia
exibir**; o que falta é a **fonte** para saber se o canto deve aparecer também na semana.

**Quando a estrutura da liturgia existir (outra branch):**
- usar a antífona própria do dia e a regra “domingo → semana” para decidir
  `Canto.semanas`/`CantoDia`;
- cantos de **Comum** (santos/mártires/pastores/virgens) vinculam-se ao **Comum**, não ao
  santo específico; quando o dia com aquele Comum cair no calendário, o canto aparece
  automaticamente (ver README §6);
- enquanto isso não existe, a decisão manual/observação é o caminho seguro.

---

## 10. Fase 7 — Execução do cadastro

Mecanismo implementado (**v1**):

- `scripts/preparar-cantos-instagram.ts` — lê `extracao.md` + `youtube.json` (ou
  `youtube.jsonl`) + `youtube-details.json`, casa os itens (alinhamento + autores da
  descrição), aplica `overrides.json` e gera `decisao.draft.json` + `matches.md`. Não usa
  banco. `npm run cantos:preparar -- --dir=<pasta>`.
- `scripts/extrair-descricoes-youtube.ts` — lê `youtube.json`/`youtube.jsonl` e gera
  `youtube-details.json` (autores, referências e links classificados) via `yt-dlp`.
  `npm run cantos:descricoes -- --dir=<pasta> [--limit=N]`.
- `scripts/importar-cantos-instagram.ts` — lê `decisao.draft.json` + `overrides.json`,
  consulta o banco, deduplica, monta `decisao.final.json` + `relatorio.md` e grava
  (dry-run por padrão; `--apply`). `npm run cantos:importar -- --dir=<pasta> [--apply]`.
- `scripts/limpar-links-duplicados.ts` — remove links duplicados por URL normalizada
  (YouTube por videoId, Drive por fileId, demais por host+path), preservando flags.
  `npm run cantos:limpar-links [-- --apply]`.

> Os scripts que usam Prisma (`importar`, `limpar-links`) devem rodar **dentro do
> container** (`docker exec liturgical-music-dev npm run ...`), pois o client é gerado para
> o binário do Docker. O `preparar` roda local.

Requisitos:
- **Dry-run por padrão**; `--apply` para gravar.
- **Idempotente**:
  - não duplicar canto (dedup §9.2);
  - `Link` não tem unique → checar por `url` + `tipo` antes de inserir;
  - `CantoDia` tem **PK composta `(cantoId, diaId)`** → fazer **upsert** e **mesclar**
    `anos`/`paridades` (não criar segunda linha para o mesmo par);
  - em `Canto.semanas`, só adicionar o token se ele ainda não existir.
- **Nunca deletar**: enriquecimento é aditivo (diferente do `PUT` da API, que substitui
  links/dias).
- Transação por item; relatório final `relatorio.md` + JSON.
- Reutilizar `sanitizarCifra` se houver cifra; `JSON.stringify` nos arrays.
- Se o script importar de pastas fora de `prisma/`/`scripts/`/`utils/`/`constants/`,
  lembrar de ajustar o `COPY` do estágio `production` do Dockerfile.

Alternativa manual: usar a API admin (`POST /api/admin/cantos`) para criação, mas **não**
usar o `PUT` para enriquecer (ele apaga e recria vínculos/links).

---

## 11. Fase 8 — Revisão humana

O dono revisa no admin:
1. Filtrar por `rascunho`/`sugestao`.
2. Conferir título, artistas, referência, momento e vídeo.
3. Conferir dia/semana (e ano/paridade) — principal ponto de erro.
4. Validar links pendentes e cifra.
5. **Desmarcar `naoListar`** somente após confirmar dia/vínculo e link.

Checklist antes de desmarcar `naoListar`:
- [ ] O vídeo é mesmo desse canto?
- [ ] O dia litúrgico é o correto (não é outro dia da mesma data civil)?
- [ ] A semana/ano/paridade estão corretos?
- [ ] O canto realmente deve aparecer na listagem pública?
- [ ] Links/cifra anexados são do canto certo?

---

## 12. Perguntas que a IA deve fazer ao dono (quando aplicável)

- “O post é para qual data/domingo? Não consegui identificar uma única semana.”
- “Nesta data há mais de um dia litúrgico: X (grau, prioridade) e Y. Qual devo usar?”
- “O post não informa o ano litúrgico (A/B/C). Assumo A?”
- “Este canto parece próprio do domingo, mas a playlist diz ‘e durante a semana’. Associo
  também à semana?”
- “Há dois cantos com o mesmo título e autores diferentes; são versões distintas?”
- “O vídeo X tem título parecido, mas não tenho certeza. Confirmo o vínculo?”
- “Encontrei cifra em <fonte> com título igual, mas autor diferente. É o mesmo canto?”

Se não houver resposta: cadastrar como pendente (`naoListar = true`) e listar a pergunta
em `observacoes`.

---

## 13. Formato do `decisao.json` (v1)

```jsonc
{
  "meta": {
    "postUrl": "https://www.instagram.com/p/...",
    "playlistUrl": "https://www.youtube.com/playlist?list=...",
    "extraidoEm": "2026-11-21",
    "diaTitulo": "33º Domingo do Tempo Comum",
    "data": "2026-11-15",
    "diaSlug": "tc-s33-dom",
    "semanaSlug": "tempo-comum-33",
    "tempo": "tempo_comum",
    "anoLiturgico": "A",
    "confiancaDia": "alta"
  },
  "perguntas": [],
  "itens": [
    {
      "ordem": 1,
      "momento": "Abertura",
      "extraido": {
        "titulo": "Meus pensamentos são de paz",
        "creditos": "Texto: Missal Romano e Liturgia das Horas; Música: Frei Wanderson Luiz Freitas, O. Carm.",
        "referenciaBiblica": null,
        "textoOriginal": "Meus pensamentos são de paz (Antífona da Entrada)",
        "slide": 3
      },
      "youtube": {
        "videoId": "WOnO2W9y_uw",
        "titulo": "Meus pensamentos são de paz (Entrada, 33º Domingo do Tempo Comum)",
        "canal": "Frei Wanderson, O. Carm. - Música Litúrgica",
        "url": "https://www.youtube.com/watch?v=WOnO2W9y_uw",
        "match": "titulo+autor",
        "confianca": 0.95,
        "observacao": null
      },
      "enriquecimento": {
        "descricaoLida": true,
        "links": [
          { "url": "https://...", "tipoSugerido": "Partitura", "motivo": "texto 'Partitura (PDF)'", "confianca": 0.9, "status": "anexar" }
        ],
        "observacao": null
      },
      "cifra": { "status": "pendente", "fonte": null, "url": null, "confianca": 0, "observacao": null },
      "decisao": {
        "acao": "criar",
        "cantoId": null,
        "nome": "Meus pensamentos são de paz",
        "artistas": ["Frei Wanderson Luiz Freitas, O. Carm."],
        "fonteBiblica": null,
        "momentos": ["Abertura"],
        "vinculos": {
          "dias": [{ "slug": "tc-s33-dom", "anos": ["A"], "paridades": [] }],
          "semanas": ["tempo-comum-33"],
          "genericoTempos": []
        },
        "flags": { "rascunho": true, "sugestao": true, "naoListar": true },
        "observacoes": "[auto 2026-11-21] Fonte: ...; Créditos: ...; Pendências: ..."
      }
    }
  ],
  "relatorio": { "criados": 0, "enriquecidos": 0, "ignorados": 0, "pendentes": 0 }
}
```

---

## 14. Critérios de aceite da primeira execução real

- [ ] Dia/semana identificados e conferidos no motor (sem dúvida ou com resposta do dono).
- [ ] Todos os itens do post têm `youtube.match` definido (inclusive `nao_encontrado`).
- [ ] Nenhum canto duplicado criado (checagem por link + título/autor).
- [ ] Todo canto novo com `rascunho` + `sugestao` + `naoListar` = true.
- [ ] Canto existente enriquecido sem perder vínculos/links/flags anteriores.
- [ ] `observacoes` preenchidas para toda incerteza.
- [ ] Relatório com criados/enriquecidos/pendentes/ignorados.
- [ ] Nenhuma cifra/partitura anexada sem certeza.

---

## 15. Execução real — 33º Domingo do Tempo Comum (2026-11-15)

**Fonte:** post `DfezJKTFbpX` + playlist `PLPryohuZkxLs` (Ano A).
**Dia/semana:** `tc-s33-dom` / `tempo-comum-33`.
**Data civil:** 2026-11-15 também tem **Santo Alberto Magno** (ordem 8); o vínculo foi no
**domingo** (ordem 60), como o post indica.

### Resultado
- **99 itens** do post processados.
- **95 cantos criados** (todos `rascunho` + `sugestao` + `naoListar` = true).
- **4 cantos enriquecidos** (flags preservadas): `#192`, `#191`, `#106`, `#130`.
- **6 sem vídeo** (criados com observação para conferência): Fortunata/Weber, Paulo Neto
  (simples), J. J. Roux, Frei Fabreti, “Bendito sejas, Senhor Deus!” e “Com Maria!”.
- **3 associações explícitas à semana** (playlist diz “e durante a semana”): Willian
  Damasceno em Entrada, Comunhão (“Para mim só há um bem”) e Comunhão (“Tudo quanto pedir”).
- Os demais ficaram **apenas no domingo**, com observação “avaliar se vale para a semana”.

### Ajustes feitos durante a execução (e lições para as próximas)
1. **Autores da descrição são essenciais** para desempatar títulos repetidos (salmo com 17
   versões, “Meus pensamentos…” com 11, “Para mim…” com 9). O casamento usa
   `youtube-details.json` (`autores`/`referencias`), não só título.
2. **Overrides manuais** (`overrides.json`) para os casos em que o algoritmo não decidiu:
   - `38 → nKF9FGaSmLU` (A12/Paulo Neto; a versão simples ficou sem vídeo);
   - `42 → 24jgoAh7YXM` (Leandro Evaristo);
   - `55 → XhiFHpwjEx8` (adaptação de Marcelo Koychi para Waldeci Farias — **conferir**);
   - `66 → nZPgUQRPGVw` (“Quem se propõe”, confirmado pela letra na descrição);
   - `37/56/96 → null` (Paulo Neto simples, Frei Fabreti e “Com Maria!” sem vídeo seguro).
3. **Normalização de links**: o mesmo vídeo/Drive pode aparecer como `youtu.be` ×
   `youtube.com/watch` ou com `?usp=sharing`. O importador agora compara por **videoId**
   (YouTube) e **fileId** (Drive). Rodamos `limpar-links-duplicados` e removemos 5
   duplicatas criadas na primeira gravação.
4. **Filtro de artistas**: remover fontes (Missal Romano, Liturgia das Horas, Gradual,
   Lecionário), referências bíblicas e localidades (Vinhedo/SP); manter compositores,
   letristas, adaptadores e grupos.
5. **Ano litúrgico**: `anos: ["A"]` só em Salmo, Aclamação e comunhão baseada no Evangelho
   (Mt 25); nos demais, `[]` (sem restrição de ano) + observação. O post é do Ano A.
6. **Canto existente**: não alterar flags; apenas acrescentar vínculos/links/observação.
   Canto novo: flags de revisão todas ligadas.
7. **Duplicata de título com autor diferente**: cadastrar como **versão separada** e listar
   os IDs existentes na observação (ex.: mesmos títulos de `#192`/`#191`).

### Revisão recomendada (no admin)
1. Filtrar por `rascunho`/`sugestao` (e `naoListar`).
2. Conferir os **6 sem vídeo** e os **matches manuais/baixos** (observações com “conferir”).
3. Conferir os **3 vínculos de semana** e decidir os demais (a observação já aponta).
4. Validar as versões repetidas (salmo, “Meus pensamentos…”, “Para mim…”) e remover
   duplicatas indesejadas.
5. Só então desmarcar `naoListar` dos aprovados.

### 15.1 Cristo Rei (2026-11-22) — primeiro caso de vínculo dia × semana

**Fonte:** post `Dfw87bslTSD` + playlist `PLO0p1T7s_kks` (Ano A).
**Dia principal:** `cristo-rei` (ordem 70). **Data:** 2026-11-22.
**Semana:** `tempo-comum-34` (apenas no canto de antífona da semana).

- **118 itens**: **107 criados** (`rascunho`+`sugestao`+`naoListar`), **11 enriquecidos**
  (inclusive cantos do post do 33º Domingo, como “Bendito sejas, Senhor Deus!”), **7 sem
  vídeo**.
- **1 canto da 34ª semana**: “O Senhor vai falar-nos de paz” (Pe. Jocy Rodrigues) →
  `tc-s34-dom` + `tempo-comum-34`, **não** `cristo-rei`, via `vinculos.json`.
- **1 mesclagem**: “Jesus Cristo ontem, hoje e sempre” (Frei Luiz Turra) apareceu na
  Abertura e no Final; os dois itens foram unidos em um canto (`#319`), com os dois vídeos
  e momentos Abertura+Final (`#389` removido).
- **11 enriquecimentos**, incluindo `#250/#106/#211/#197/#288` que agora têm
  `tc-s33-dom` + `cristo-rei` (incremento entre posts).
- **Auditoria** (`--only-new=290`): **0 duplicatas** no lote; 1 par de “possível
  duplicata editada” que são versões intencionais (Sl 28 × Sl 71); 138 versões.

#### Mecanismo `vinculos.json` (interino)

Para posts que **não são todos do mesmo dia**, criar `vinculos.json` na pasta da semana:

```jsonc
{
  "32": {
    "dias": ["tc-s34-dom"],
    "semanas": ["tempo-comum-34"],
    "genericoTempos": [],
    "nota": "Antífona da 34ª semana; não é própria de Cristo Rei."
  }
}
```

- A chave é a **ordem do item** em `decisao.draft.json`.
- Sem override, o item usa o `--dia` e a heurística de “e durante a semana”.
- `genericoTempos` (opcional) marca o canto como genérico de um tempo inteiro (ex.:
  `["tempo_comum"]`), sem depender de dia/semana.
- Exemplo de canto repetido que pode ser genérico: “Bendito sejas, Senhor Deus!” (aparece
  no 33º Domingo e em Cristo Rei) — avaliar `genericoTempos = ["tempo_comum"]` na revisão.
- O importador resolve os dias no banco (`DiasLiturgicos`), cria `CantoDia` para cada um e
  grava a nota em `observacoes`.
- Isso é **interino**: quando houver `DiaConteudo`/antífonas, o vínculo deve ser decidido
  pela liturgia (comparar o canto com a antífona do dia/semana), não por override manual.

#### Regra de mesclagem (mesmo canto em momentos diferentes)

- Mesmo **título + crédito** repetido no **mesmo post** = **mesmo canto**: unir
  `momentos`, vídeos e observação; não criar duplicata.
- Se o crédito/refrão for diferente, são **versões** (cantos separados).
- A auditoria de similares pega o caso; o importador ainda **não** mescla automaticamente
  dentro da mesma execução (foi feito manualmente no Cristo Rei). Melhoria futura:
  rastrear os itens criados na execução e mesclar.

#### Letra/cifra das descrições

- **Na revisão de um lote, ler a descrição de todos os cantos com vídeo** (não só os que o
  dono citar). Se a descrição tiver a **letra/cifra completa e inequívoca do canto**,
  preencher `Canto.cifra` (limpando título/créditos/links ao redor) e registrar em
  `observacoes` (“extraída da descrição do vídeo; conferir formatação/tonalidade”).
- Antes de preencher, confira se **título/créditos da descrição batem** com o canto; em
  matches de baixa confiança, não preencher sem essa checagem.
- Se for trecho, crédito, letra de outro canto ou ambíguo: **não** preencher; deixar
  pendente/observação.
- Exemplos validados: “Salmo 127 — Felizes os que temem o Senhor” (Reginaldo Veloso, `#227`)
  e “Ó Senhor nosso Deus — Salmo 8” (Maria de Fátima/Pe. José Weber, `#360`) — letra/cifra
  extraída da descrição; `#227` vinculado ao salmo do 33º (Ano A).
- Ao revisar cantos já cadastrados, reconsiderar a descrição local e **ajustar a
  observação** se necessário.

---

### 15.2 Revisão de genéricos × específicos (2026-11-24)

- **33º Domingo:** **58 próprios** mantidos no dia (54 completos + 4 sem vídeo), **41 genéricos
  do TC** tiveram os vínculos de dia/semana removidos e receberam
  `genericoTempos=["tempo_comum"]`; **29 vínculos de semana** e **58 de conteúdo** nos próprios.
- **Cristo Rei:** **80 próprios** (73 completos + 7 sem vídeo), **26 genéricos do TC**, **66
  vínculos de conteúdo** e **10 incertos** com `naoListar=true`/`rascunho`/`sugestao` para o
  dono revisar (lista no relatório).
- **`#227`** salmo de Reginaldo Veloso: cifra/letra extraída da descrição do vídeo.
- **`#318`** “O Senhor vai falar-nos de paz”: mantido em `tc-s34-dom`/`tempo-comum-34` e
  listado (vínculo confirmado pelo dono).
- Relatório: [`dados/revisao-genericos-2026-11-24.md`](dados/revisao-genericos-2026-11-24.md).

---

## 16. Passo a passo — nova importação (runbook curto)

> Sempre passe `--dir` (e, no importar, `--data/--dia/--semana`).
> Os defaults do importador apontam para a amostra do 33º Domingo; **não** use sem args em
> outro post.

1. **Criar a pasta** `docs/plans/cadastro-automatico-cantos/dados/<ano>-<slug-semana>/`.
2. **Extrair o post** (Instagram):
   - `curl -sL -A "Googlebot/2.1 (+http://www.google.com/bot.html)" "https://www.instagram.com/p/<shortcode>/" -o post.html`
   - Localizar no HTML o `<script type="application/json">` com `"code":"<shortcode>"` e
     `carousel_media`; salvar `post.json` (caption, owner, slides) e **baixar as imagens**
     (URLs do CDN expiram).
   - Ler as imagens (visão/IA) e escrever `extracao.md` no formato da amostra
     (seções/momentos/títulos/créditos).
3. **Playlist** (YouTube):
   - `yt-dlp --flat-playlist --dump-json "<playlist>" > youtube.jsonl`
   - O `preparar` aceita `youtube.jsonl` direto (não precisa converter).
4. **Descrições**:
   - `npm run cantos:descricoes -- --dir=<pasta> [--limit=N]` (gera
     `youtube-details.json` com autores/referências/links).
5. **Preparar/casar**:
   - `npm run cantos:preparar -- --dir=<pasta>`
   - Revisar `matches.md`; se necessário, editar `overrides.json` (`"ordem": "videoId"` ou
     `"ordem": null`) e rodar de novo.
6. **Definir dia/semana** (com o banco):
   - Conferir/definir `--data=AAAA-MM-DD`, `--dia=<slug>` e `--semana=<slug>`.
   - Em dúvida (post ambíguo, data com mais de um dia litúrgico), **perguntar** (§2/§12).
   - Se o post tiver cantos de **outro dia/semana** (ex.: antífona da semana num post de
     solenidade), criar `vinculos.json` por item (ver §15.1).
7. **Dry-run** (no container):
   - `docker exec liturgical-music-dev npm run cantos:importar -- --dir=<pasta> --data=... --dia=... --semana=...`
   - Revisar `relatorio.md` e `decisao.final.json` (autores, refs, links, flags,
     observações; itens sem vídeo/manuais).
8. **Gravar**:
   - `docker exec liturgical-music-dev npm run cantos:importar -- --dir=<pasta> --data=... --dia=... --semana=... --apply`
   - O script faz backup automático do `.db` antes de gravar.
9. **Dedup de links**:
   - `docker exec liturgical-music-dev npm run cantos:limpar-links` (dry-run) e depois
     `-- --apply`.
10. **Auditar similares** (QA de deduplicação):
    - `docker exec liturgical-music-dev npm run cantos:auditar -- --only-new=<primeiroIdNovo>`
    - O `primeiroIdNovo` é o menor ID criado nesta execução (veja no admin/relatório).
      Sem o filtro, a auditoria mostra também os pares antigos do BD.
11. **Revisar no admin**: filtrar `rascunho`/`sugestao`; conferir as observações; só então
    desmarcar `naoListar`.
12. **Registrar** o resultado/overrides em um `relatorio-primeira-importacao.md` (ou
    equivalente) na pasta da semana, para as próximas importações aprenderem.
