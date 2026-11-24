# Análise pré-cadastro — descrições do YouTube e fontes de cifra

**Data:** 2026-11-21
**Amostra:** post do 33º Domingo do Tempo Comum, Ano A (`DfezJKTFbpX`) + playlist
`PLPryohuZkxLs` (102 vídeos).
**Objetivo:** fechar o que dá para enriquecer **antes** de iniciar os cadastros e decidir o
que fica para depois, sem travar a importação.

> **Atualização 2026-11-21:** a primeira importação já foi executada com estas conclusões
> (95 criados + 4 enriquecidos; ver `PROCESSO.md` §15).
>
> Resultado curto: **descrições do YouTube são viáveis e baratas** como fase separada;
> **cifra externa é parcial e mais custosa** — Cifra Club bloqueia automação e o
> Musicas para Missa cobre só parte do repertório. Recomendação: cadastro primeiro,
> enriquecimento depois.

---

## 1. Fase 4 — Descrições do YouTube

### 1.1 Como foi feito
- Para cada vídeo da playlist: `yt-dlp --skip-download --dump-json --no-warnings <url>`.
- Extração de URLs + rótulo adjacente + classificação por domínio/contexto.
- **100/102** descrições obtidas. Indisponíveis via `yt-dlp`:
  - `P9Qor7rpM3M` (“Entrada do 33º Domingo…”, Edições CNBB)
  - `5h94GWT815I` (“Comunhão do 33º Domingo…”, Edições CNBB)
- Tempo medido: **~2,7 s/vídeo** → **~4,6 min** para 102 vídeos (rede local/momento).
- Artefatos: [`dados/2026-tempo-comum-33/youtube-details.json`](dados/2026-tempo-comum-33/youtube-details.json)
  e [`analise-descricoes.md`](dados/2026-tempo-comum-33/analise-descricoes.md).

### 1.2 O que apareceu
- **47/100** vídeos têm pelo menos um link relevante (cifra, partitura ou playback).
- Classificação dos links:
  - `Partitura`: **40**
  - `Cifra`: **20**
  - `Partitura+Cifra` (mesmo Drive): **10**
  - `Audio/Playback`: **5**
  - `Drive (indefinido)`: **2**
- Ruído (não anexar ao canto):
  - `Social (ignorar)`: **69** (Instagram, Facebook, TikTok, X, apoia.se, Telegram…)
  - `Afiliado (ignorar)`: **13** (Amazon)
  - `Video`: **27** (outros vídeos/cantos/playlists)
  - `Outro (avaliar)`: **19**
- Domínios mais úteis: `drive.google.com` (40), `datacifra.com` (10), `musescore.com` (4),
  apostilas da Arquidiocese de Goiânia (3), `partituras.paulinas.com.br`, `mega.nz`.
- Além de links, as descrições trazem: compositor/arranjador, álbum, referência bíblica,
  domingo/ano litúrgico e o momento — úteis para `artistas`, `fonteBiblica` e `momentos`.

### 1.3 Riscos e regras
- Rótulo do link pode estar longe/ambíguo (ex.: “Partitura e cifra aqui” apontando para uma
  pasta do Drive). Quando houver dúvida: **`pendente` + observação**, não anexar.
- Link de Drive pode conter **partitura e cifra** no mesmo material → registrar como
  `Partitura` e anotar “também contém cifra”, ou dois links se forem arquivos distintos.
- Link pode ser de **outro canto** (playlist, “ouça também”) → não anexar.
- Conteúdo de terceiros: guardar **link**, não copiar arquivo/letra para o repositório.

### 1.4 Recomendação
- Rodar como **fase separada e cacheada** (`youtube-details.json`), somente para os vídeos
  casados. Não precisa bloquear o cadastro principal.
- Anexar automaticamente apenas links com rótulo claro; o resto vai para `observacoes`.

---

## 2. Fase 5 — Fontes de cifra

### 2.1 Musicas para Missa (`musicasparamissa.com.br`) — **viável, com cobertura parcial**
- `sitemap.xml` (1,7 MB) lista **5.065** páginas `/musica/<slug>/`.
- As páginas têm abas **Letra** e **Cifra**; a cifra fica em `<pre id="div-cifra">` com
  acordes em `<b>` e a letra. Exemplo testado: “Salmo 127 (128) – Felizes os que temem…”
  (Paulo Neto).
- **O slug inclui título + autor** (ex.: `...-paulo-neto`), o que ajuda muito no match.
- Cobertura na amostra: **parcial**. Várias músicas do post **não** aparecem no sitemap
  (ex.: “Confiemo-nos ao Senhor”, “Juntos como irmãos”, “Cinco talentos”, “Ide pelo mundo”);
  outras aparecem com autores diferentes.
- Custo: 1 download do sitemap (cacheável) + 1 requisição por candidato (~27 KB). Dá para
  fazer em lote, mas **não** no meio do cadastro.
- Regra: só aceitar com **título normalizado + autor compatível**; se só o título bater →
  `pendente`.

### 2.2 Cifra Club (`cifraclub.com.br`) — **bloqueado para automação**
- Todas as tentativas retornaram **403** (página, busca, robots) com UA normal, Googlebot,
  Bingbot e `webfetch`.
- Conclusão: **não** é viável automatizar agora. Uso manual (link) ou, no futuro, browser
  com anti-bot — não vale o custo para esta entrega.

### 2.3 Outras fontes encontradas nas descrições
| Fonte | Situação | Uso |
|---|---|---|
| `datacifra.com` | **Acessível**; cifra em `<pre data-key>`; link curto por música | Anexar quando vier da descrição |
| `musescore.com` | 403/Cloudflare | Não automatizar; link manual |
| `a12.com/musica` | 403 “Acesso Bloqueado” | Não automatizar |
| `cantodiario.com.br` | Acessível, mas pesado (1,8 MB); portal de cifras | Avaliar depois; hoje só link |
| `williandamasceno.com.br` | Redireciona para Hotmart Club | Não é fonte de cifra |
| `hinariocatolico.com.br` | Acessível; foco em partituras | Útil para partitura, não cifra |
| `partituras.paulinas.com.br` | PDFs de partitura (links das descrições) | Anexar como `Partitura` |

### 2.4 Recomendação
- **Não** colocar busca de cifra no caminho crítico do cadastro.
- Primeiro aproveitar os **links já presentes nas descrições** (custo quase zero depois do
  cache).
- Busca externa (Musicas para Missa) só depois, em lote, para os cantos **sem** cifra e com
  match de título+autor. Se não houver certeza: **pendente** / o dono busca.
- Cifra Club: manual.
- Se for importar o texto da cifra: só com permissão/ToS e aplicando `sanitizarCifra`;
  caso contrário, anexar apenas o link (`Link` tipo `Cifra`).

---

## 3. Consulta ao banco para decidir o vínculo (confirmado)

Sim — o processo **não** hardcoda dias/semanas. Detalhado em
[`PROCESSO.md`](PROCESSO.md) §2.1:

- **Dias litúrgicos:** `prisma.diasLiturgicos.findMany(...)` (slug, nome, `semanaSlug`,
  `tempo`, `grau`, `ordemDestaque`, `diaSemana`, `dataFixa`).
- **Calendário do ano:** a tabela `Calendario` é **lazy**. O script deve:
  1. `count({ where: { ano } })`;
  2. se `0`, `await gerarCalendarioAno(ano)`;
  3. buscar `where: { data }` com `include: { diaLiturgico: true }`.
- **Múltiplos dias na mesma data:** listar candidatos (grau/prioridade) e decidir; se o
  post não nomear, **perguntar** (ou `naoListar=true` + observação).
- **Semanas:** não há tabela; usar `SEMANAS`/`semanaSlug()` de `constants/liturgia.ts` e
  validar o slug. Cuidado: o CSV escreve `semana-tempo-comum-33` na coluna `regra`, mas o
  slug real é `tempo-comum-33`.
- **Dia inexistente no banco:** não criar automaticamente; perguntar/registrar pendência.

---

## 4. Decisão para a primeira execução

**Ordem recomendada (sem travar a importação):**

1. **Núcleo do cadastro** (rápido): post → itens → match de vídeo → dia/semana (via banco)
   → criar/enriquecer com `rascunho`+`sugestao`+`naoListar` + `observacoes`.
2. **Enriquecimento por descrições** (separado, cacheado): anexar links claros de
   cifra/partitura; o resto vira pendência. ~4-5 min por playlist, pode rodar depois do
   núcleo.
3. **Cifra externa** (opcional, depois): Musicas para Missa só com alta confiança; Cifra
   Club manual; Demais fontes só via links das descrições.
4. **Revisão humana** e desmarcação de `naoListar` pelo checklist do `PROCESSO.md` §11.

**Por quê:** o cadastro principal não depende de cifra; separar reduz tempo, evita anexar
link errado e permite revisar em etapas.

---

## 5. Custos e limites (resumo)

| Etapa | Custo | Bloqueia o cadastro? |
|---|---|---|
| Instagram (post + imagens) | 1 request + 15 imagens; frágil (UA de bot) | Sim (é a fonte) |
| Playlist YouTube | 1 request (`yt-dlp`) | Sim (match) |
| Descrições YouTube | ~2,7 s/vídeo (~4,6 min/102) | **Não** (fase separada) |
| Musicas para Missa | sitemap 1,7 MB + 1 request/candidato | **Não** (fase posterior) |
| Cifra Club | 403 — automação inviável | **Não** (manual) |
| Datacifra/MuseScore/A12 | Acessível / bloqueado / bloqueado | **Não** (link apenas) |

---

## 6. Conclusões

- **Descrições:** valem a pena; alto valor (partituras/cifras) com custo moderado e
  cacheável. Anexar só o que for claro.
- **Cifra externa:** cobertura parcial e custo maior; **fica para depois** ou para o dono.
- **Cadastro:** roda primeiro e de forma enxuta; enriquecimento é aditivo.
- **Vínculos:** sempre consultando banco/constantes, nunca lista fixa.
