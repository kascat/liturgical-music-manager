# Cadastro automatizado de cantos (Instagram + YouTube)

**Status:** ✅ **duas importações realizadas**:
- **33º Domingo do TC** (2026-11-15): 95 criados + 4 enriquecidos; **58 próprios** mantidos no
  dia (54 completos + 4 sem vídeo), **41 genéricos** desvinculados do dia e marcados como
  `genericoTempos=["tempo_comum"]`, **29 vínculos de semana**, **58 vínculos de conteúdo**.
  Ver [`revisao-genericos-2026-11-24.md`](dados/revisao-genericos-2026-11-24.md).
- **Cristo Rei** (2026-11-22): 107 criados + 11 enriquecidos; **80 próprios** (73 completos +
  7 sem vídeo), **26 genéricos** do TC, **66 vínculos de conteúdo** e **10 incertos**
  (`naoListar=true`); 1 mesclado; **1 canto da 34ª semana** em `tc-s34-dom`/`tempo-comum-34`.
  Ver [`revisao-genericos-2026-11-24.md`](dados/revisao-genericos-2026-11-24.md).

**Docs/scripts v1 completos** (extrair post/playlist, descrições, preparar, importar,
limpar links, auditar). Aguardando **revisão humana**. Próximo passo: definir a estrutura
de **liturgia/antífonas/Comuns** na **outra branch** (sem trocar agora — ver §10).
Processo: [`PROCESSO.md`](PROCESSO.md) · análise:
[`ANALISE-PRE-CADASTRO.md`](ANALISE-PRE-CADASTRO.md) · índice de dados:
[`dados/INDICE.md`](dados/INDICE.md).
**Área:** ingestão e cadastro de cantos (`Canto`, `CantoDia`, `Canto.semanas`, `Link`)
**Origem da ideia:** sessão de 2026-11-21

> Este documento é um **caderno vivo**. Ele registra a ideia, as fontes, o fluxo proposto,
> as dúvidas e as decisões já tomadas. O **processo executável** (fases, regras, schema)
> está em [`PROCESSO.md`](PROCESSO.md); este README permanece como contexto e histórico.
> Próximas fases antes dos cadastros reais: enriquecimento por descrições do YouTube e
> análise de fontes de cifra.

---

## 1. Objetivo

Automatizar ao máximo o cadastro de cantos sugeridos semanalmente por um **perfil/canal do
Instagram**, que publica **posts com várias imagens** (uma sugestão de canto por imagem)
organizados por semana/domingo litúrgico (ex.: **33º Domingo do Tempo Comum**).

Para cada canto do post, o sistema deve:

1. **Extrair** o texto exato da imagem: **título**, **referência bíblica** (quando houver)
   e **autor**.
2. **Cruzar** com a **playlist do YouTube** correspondente (do mesmo perfil/canal), casando
   cada canto com o **vídeo correto**.
3. **Decidir os vínculos litúrgicos** (dia específico e/ou semana inteira) e **cadastrar**
   no banco com as associações já feitas.
4. **Marcar tudo como pendente de revisão** (`rascunho`/Pendente, `sugestao`, `naoListar`),
   para que o humano **só revise os vínculos**, corrigindo o necessário — sem digitar canto
   por canto.
5. **Evitar duplicidades**: se o canto já existe, **enriquecer o cadastro** (mais dias,
   mais semanas) em vez de criar outro; se houver dúvida de título, sinalizar.

**Meta de esforço:** o trabalho manual deve ser o **mínimo possível** — idealmente, só uma
passada de revisão. Evitar abordagens que só troquem a digitação por outra tarefa manual
pesada (ex.: tirar prints e passar canto a canto em outra IA).

---

## 2. Fontes de dados

| Fonte | O que fornece | Observações |
|---|---|---|
| **Instagram** (perfil/canal) | Posts multi-imagem com sugestões de cantos por semana/domingo | Cada imagem = 1 canto (título, referência bíblica, autor). Posts recorrentes por semana litúrgica. |
| **YouTube** (playlist do perfil/canal) | Lista de vídeos dos cantos | Pode **não** ter exatamente os mesmos cantos do post (ver §9). Título/canal/descrição são pistas para o casamento. |
| **Descrição dos vídeos** | Possíveis links de **partitura** e outras informações | Fonte secundária de enriquecimento (futuro). |
| **Fallback local** | Prints/arquivos/links salvos em `fontes/` | Só se o acesso online falhar (ver §9). |

> **Links recebidos em 2026-11-21** (ver §2.1): post
> `https://www.instagram.com/p/DfezJKTFbpX/` + playlist
> `https://www.youtube.com/playlist?list=PLPryohuZkxLs`. A **legenda do post já contém** o
> link da playlist — na prática, **basta o link do post** para chegar à playlist.

---

## 3. O que existe hoje no sistema (base para o mapeamento)

- `Canto`: `nome`, `artistas` (JSON-string array), `fonteBiblica`, `observacoes`,
  `rascunho` (Pendente), `sugestao`, `naoListar`, `semanas` (JSON-string array de slugs),
  `genericoTempos`, `momentos`, `ritmo`, `cifra`.
- `Link`: `url`, `tipo` (ex.: `Video`, `Audio`, `Partitura`), `exibirVisualizacao`,
  `exibirPartitura`.
- `CantoDia`: vínculo **canto ↔ dia litúrgico** (`diaId`) + `anos` (`A`/`B`/`C` — JSON) +
  `paridades` (`Par`/`Ímpar` — JSON).
- **Semana litúrgica** não é tabela: é o slug canônico de `constants/liturgia.ts`
  (`semanaSlug`), referenciado por `DiasLiturgicos.semanaSlug` e pelo array `Canto.semanas`.
  Ex.: **33ª semana do Tempo Comum** → `tempo-comum-33`.
- `DiasLiturgicos` + `Calendario` (lazy por ano) resolvem a **data → dia**: dá para achar o
  `diaId`/`slug` do domingo a partir da semana/ano, e assim criar o `CantoDia`.
- **Glória e Creio** já têm regra automática no dia (`regras-cantos-dia.ts`) — **não** é
  preciso marcar isso manualmente na ingestão.
- Flags de revisão já existem: `rascunho`, `sugestao`, `naoListar` (checkbox no admin).
- **Comuns litúrgicos** (Comum dos Santos, dos Mártires, dos Pastores, das Virgens etc.)
  **ainda não existem no modelo**. Serão necessários para alguns cantos deste processo —
  ver §6.

---

## 4. Fluxo proposto (em etapas)

> ⚠️ O **runbook vigente e detalhado** é o [`PROCESSO.md`](PROCESSO.md). As etapas abaixo
> são o resumo/histórico da concepção; em caso de divergência, vale o `PROCESSO.md`.

### Etapa 0 — Validar acesso às fontes (bloqueante) — ✅ validada em 2026-11-21

- [x] Conseguir **ler um post** do Instagram e **interpretar as imagens** (texto exato).
- [x] Conseguir **listar a playlist** do YouTube e os **metadados dos vídeos**
      (título, canal, duração, descrição).
- [x] Verificar se dá para **casar** o post com a playlist certa (por semana/data/título).
- [x] Não foi necessário acionar o fallback local (`fontes/`).

### Resultado da Etapa 0 (2026-11-21)

Amostra analisada: post do **33º Domingo do Tempo Comum, Ano A** (publicado 2026-11-08,
sugestões para 2026-11-15), com **15 slides** e playlist de **102 vídeos**.

**Instagram (funciona, com ressalvas):**
- A página normal e o `/embed` retornam **muro de login** para acesso anônimo.
- Funcionou usar **User-Agent de bot** (`Googlebot` ou `facebookexternalhit`) para obter o
  HTML com os dados em JSON no SSR. Desse JSON saem: legenda, autor, data, `carousel_media`
  (todos os slides) e as URLs das imagens em alta resolução.
- As **15 imagens foram baixadas e lidas por visão** com boa legibilidade; a transcrição
  está em [`dados/2026-tempo-comum-33/extracao.md`](dados/2026-tempo-comum-33/extracao.md).
- **A legenda contém a URL da playlist** → o link do post é suficiente.

**YouTube (funciona):**
- `yt-dlp --flat-playlist --dump-json <playlist>` lista os **102 vídeos** (id, título,
  canal, duração).
- `yt-dlp --skip-download --dump-json <vídeo>` traz a **descrição** (onde há links de
  partitura/cifra). Testado com sucesso em vídeos de fontes diferentes.
- Não foi necessária **API key** do YouTube nesta validação.

**Casamento post ↔ playlist:**
- O post lista **99 itens de canto**; a playlist tem **102** vídeos, com **múltiplas versões**
  do mesmo canto e algumas **sobras** (ex.: vídeo do 32º Domingo, versões em inglês).
- A **ordem da playlist acompanha a ordem do post** (refrão → abertura → salmo → aclamação →
  oferendas → comunhão → final), o que ajuda muito no match.
- Estratégia indicada: casar por **título + crédito/autor + seção/momento**, tolerando
  variações; sobras/ambigüidades → `observacoes`.

**Vínculo litúrgico confirmado (motor):**
- 2026-11-15 = **semana 33 do Tempo Comum**, domingo → `DiasLiturgicos.slug = tc-s33-dom`.
- Slug da semana em `Canto.semanas` = **`tempo-comum-33`** (via `constants/liturgia.ts`).
  Atenção: na coluna `regra` do CSV o texto é `semana-tempo-comum-33` (documentação), mas o
  slug real usado pelo banco é `tempo-comum-33`.

**Riscos/limitações a considerar:**
- O acesso via UA de bot é **frágil** (Instagram pode mudar/bloquear); prever retry,
  `facebookexternalhit`, cookies de sessão ou fallback manual.
- URLs de imagem do CDN **expiram** → baixar/processar na mesma execução.
- `yt-dlp` precisa estar disponível e atualizado; playlists grandes exigem rate-limit gentil.
- Conteúdo de descrições (partituras/cifras) é de terceiros: usar como **link**, não copiar
  o arquivo para o repositório sem autorização.

### Etapa 1 — Extração bruta (texto exato)

- Extrair, **por imagem do post**: título, referência bíblica, autor e a própria imagem
  (para conferência).
- Extrair, **por vídeo da playlist**: título, canal/autor, URL, descrição.
- Guardar tudo num **JSON intermediário** (formato em [`dados/README.md`](dados/README.md))
  **antes** de qualquer decisão. O texto exato é a fonte para não cadastrar errado.

### Etapa 2 — Estrutura canônica de ingestão

- Definir o schema do JSON intermediário + o mapeamento para `Canto`, `Link`, `CantoDia`
  e `Canto.semanas`.
- Incluir campos de **confiança** e **observação** por item (para alimentar `observacoes`).

### Etapa 3 — Decisão de vínculos litúrgicos

- **Domingo:** associar ao `DiasLiturgicos` do domingo citado (ex.: 33º Domingo do Tempo
  Comum) via `CantoDia`.
- **Semana inteira:** muitos cantos são de **antífonas** e valem para a semana toda →
  associar ao slug da semana (ex.: `tempo-comum-33`).
- **Tempo litúrgico:** avaliar quando o canto é mais amplo (usar `genericoTempos`).
- Respeitar **ano A/B/C** e **Par/Ímpar** quando a fonte indicar (ou deixar vazio = passa).
- **Atenção:** validar a correspondência “Nº Domingo do TC” ↔ `tempo-comum-N`
  (o sistema conta a semana a partir do domingo; confirmar a numeração por ano).

### Etapa 4 — Deduplicação / enriquecimento

- Comparar com cantos existentes por **título normalizado** (acento/caixa/pontuação),
  **artistas** e **fonte bíblica**, com **pequena tolerância** de variação de texto.
- **Mesmo canto (alta certeza):** **não duplicar** — adicionar vínculos extras (dias/semanas)
  e o link do vídeo se faltar.
- **Variação suspeita:** cadastrar novo **com sinalização em `observacoes`** e/ou flag,
  para revisão.
- O processo deve ser **idempotente** (rodar de novo não cria duplicatas).

### Etapa 5 — Cadastro

- Cadastrar via **API admin existente** (`/api/admin/cantos`, exige `requireAuth`) ou via
  **script** Prisma dedicado — decisão na segunda etapa.
- Aplicar as flags já na criação: **`rascunho` (Pendente) + `sugestao` + `naoListar` = true**.
- Criar o `Link` do YouTube (`tipo: Video`, `exibirVisualizacao` conforme padrão).
- Preencher `observacoes` com as incertezas (ex.: “vídeo associado por aproximação de título”).

### Etapa 6 — Revisão humana

- O dono revê **apenas os vínculos** pela tela do admin (filtrando `rascunho`/`sugestao`),
  ajustando o que estiver errado e **desmarcando as flags** ao aprovar.
- Itens com certeza 100% podem ser aprovados sem edição; os duvidosos ficam destacados.

### Futuro (fora do escopo desta primeira fase)

- Captura de **cifras** (varredura em sites de cifra).
- Captura/validação de **partituras** (inclusive a partir das descrições do YouTube).
- Enriquecer links (Spotify, Drive, etc.).

---

## 5. Decisões e regras já anotadas

- **Checkboxes iniciais de todo cadastro automatizado:** `rascunho` (Pendente), `sugestao`,
  `naoListar` — todos marcados; o humano vai “limpando” na revisão.
- **Não duplicar** quando houver 100% de certeza de que é o mesmo canto: apenas associar.
- **Incerteza de vídeo** → registrar no campo `observacoes` do canto.
- **Título com pequena variação** → tratar com tolerância; se não resolver, cadastrar e
  sinalizar.
- **Não** marcar Glória/Creio manualmente (regra automática do dia).
- Manter o **texto exato** da imagem como referência (auditoria) no JSON intermediário.

---

## 6. Vinculação a Comuns (necessidade futura próxima)

Alguns cantos sugeridos não são de um dia específico, mas de uma **categoria** litúrgica
(ex.: **Comum dos Santos**, **Comum dos Mártires**, **Comum dos Pastores**, **Comum das
Virgens**). Para vinculá-los corretamente, o sistema precisará de **“Comuns”**.

### Regra de negócio pretendida

1. Um **dia litúrgico** pode estar ligado a um ou mais **Comuns** (ex.: um santo mártir →
   Comum dos Mártires).
2. Um **canto** pode ser vinculado a um ou mais **Comuns**.
3. Quando um dia com aquele Comum cair no calendário, os cantos com o **mesmo Comum**
   devem ser **listados** (análogo a `Canto.semanas` e `genericoTempos` na rota
   `GET /api/dia/cantos`).

### Modelagem provisória (a decidir)

- `Comum`: `slug` estável + `nome` (lista finita, como `SEMANAS` em `constants/liturgia.ts`).
- Vínculo **dia ↔ comum**: campo JSON-string no dia (ex.: `DiasLiturgicos.comuns`) ou
  relação N:N — seguir o padrão de arrays JSON do projeto se possível.
- Vínculo **canto ↔ comum**: campo JSON-string no canto (ex.: `Canto.comuns`, no padrão de
  `semanas`/`genericoTempos`) ou tabela N:N.
- A listagem do dia soma: cantos do dia (`CantoDia`) + da semana + do tempo + dos
  **Comuns** do dia.

### Conflito com a branch de liturgia diária (atenção)

A branch que traz os **textos da liturgia diária** mexe em muitos arquivos de
`docs/liturgia/` e provavelmente em `prisma/schema.prisma` (ex.: `DiaConteudo`). Para não
gerar conflito:

- **Não** documentar Comuns em `docs/liturgia/`; manter neste plano (fora daquela pasta).
- Implementar depois que a branch de liturgia diária for integrada, em **PR próprio e
  aditivo** (novos campos/modelo + migration separada).
- Evitar renomear/remover campos existentes de `DiasLiturgicos`/`Canto`; só **adicionar**.
- Migrations são arquivos novos (baixo risco); o ponto de atenção real é o
  `schema.prisma` e a tela/rota do dia, que ambas as frentes podem tocar.

> **Recomendação:** por ora, apenas **registrar a necessidade** (feito aqui). Não
> implementar Comuns antes de integrar a branch de liturgia diária, para reduzir o risco de
> conflito e retrabalho.

---

## 7. Perguntas em aberto / pontos a avaliar (2ª etapa)

**Respondidas na Etapa 0 (2026-11-21):**

1. **Acesso ao Instagram:** ➜ funciona via **User-Agent de bot** (HTML com JSON do SSR);
   página normal/`embed` cai em login. Risco de fragilidade/bloqueio (ver §2.1).
2. **Leitura das imagens:** ➜ a **leitura visual por IA** foi suficiente; OCR dedicado não
   foi necessário nesta amostra.
3. **YouTube:** ➜ `yt-dlp` lista playlist e descrições **sem API key**.
4. **Casamento post ↔ playlist:** ➜ a **ordem acompanha** o post; o match por
   **título + autor + seção** é viável.
5. **Diferenças entre post e playlist:** ➜ a playlist tem **sobras** (ex.: outro domingo,
   versões em inglês) e **múltiplas versões**; decidir caso a caso (flag/observação).

**Ainda em aberto:**

6. **Formato de armazenamento:** JSON por post? Um arquivo por semana? Onde versionar?
7. **Execução:** script CLI (`npm run ...`)? Rota admin? Skill/instruções para IA futura?
8. **Idempotência e deduplicação:** qual o limiar de similaridade de título?
9. **Vínculo de semana:** como identificar com segurança o slug da semana a partir do texto
   do post (ex.: “33º Domingo do TC” → `tempo-comum-33`)?
10. **Observabilidade:** gerar um relatório da execução (criados, atualizados, ignorados,
    incertezas) para facilitar a revisão.
11. **Comuns:** um dia pode ter **vários** Comuns? Um canto pode ter vários? O vínculo é por
    dia/categoria/grau? E qual a precedência de exibição em relação a dia/semana/tempo?

---

## 8. Estrutura desta pasta

| Arquivo/pasta | Conteúdo |
|---|---|
| `README.md` | Este documento (ideia, fluxo, decisões, dúvidas). |
| [`PROCESSO.md`](PROCESSO.md) | **Runbook v1**: fases, regras de decisão, dedup, flags, formato do `decisao.json` e quando perguntar. |
| [`ANALISE-PRE-CADASTRO.md`](ANALISE-PRE-CADASTRO.md) | Análise das descrições do YouTube e das fontes de cifra (custos, cobertura, recomendações). |
| [`fontes/`](fontes/README.md) | Links, prints, JSONs de playlist e demais insumos enviados pelo dono. |
| [`dados/`](dados/README.md) | Formato e exemplos do JSON intermediário (extração → decisão). |

---

## 9. Próximos passos combinados

1. ~~Dono envia links~~ / ~~validar acesso e leitura~~ (Etapa 0 concluída — ver §2.1).
2. ~~Fechar o processo/schema de decisão~~ (v1 em [`PROCESSO.md`](PROCESSO.md)).
3. ~~Analisar enriquecimento pelas descrições do YouTube~~ — concluído em
   [`ANALISE-PRE-CADASTRO.md`](ANALISE-PRE-CADASTRO.md) §1.
4. ~~Avaliar fontes de cifra~~ — concluído em
   [`ANALISE-PRE-CADASTRO.md`](ANALISE-PRE-CADASTRO.md) §2 (Musicas para Missa parcial;
   Cifra Club bloqueado; cifra fica para depois).
5. ~~Implementar o script de cadastro e fazer a primeira execução~~ — concluído
   (95 criados + 4 enriquecidos; runbook §15).
6. **Revisão humana** no admin (rascunho/sugestao; conferir as observações; desmarcar
   `naoListar` após validar).
7. ~~Segunda importação (Cristo Rei)~~ — concluída; primeiro caso de `vinculos.json`
   (canto da 34ª semana em post de Cristo Rei).
8. **Próxima discussão (outra branch):** preparar a estrutura da liturgia (`DiaConteudo`,
   antífonas, Comuns) para os vínculos ficarem 100% — ver §10.

---

## 10. Próxima fase (outra branch): estrutura da liturgia para vínculos

> **Não implementar agora** e **não trocar de branch** sem decisão do dono. A branch da
> liturgia diária tem mais regras e arquivos em `docs/liturgia/`; qualquer estrutura deve
> ser discutida lá, de forma **aditiva** (novos modelos/campos + migration própria).

**Objetivo:** ter a estrutura dos textos/antífonas e dos Comuns **antes** de importar o
conteúdo, para o cadastro de cantos saber vincular corretamente:

- **Antífona própria do dia** (entrada/comunhão) e a regra de uso na semana: no Tempo Comum,
  a antífona do domingo pode valer para os dias da semana quando não há antífona própria
  (ou quando a data civil tem outro dia litúrgico de maior prioridade — a exibição do dia já
  resolve isso; o que falta é a **fonte** para decidir o vínculo).
- **Comuns** (santos/mártires/pastores/virgens): o canto se vincula ao **Comum**, não ao
  santo específico; quando o dia com aquele Comum cair no calendário, o canto aparece
  automaticamente.
- **Campos de vínculo do canto** (proposta): `CantoDia` para o dia próprio; `Canto.semanas`
  para a semana; `Canto.comuns` (JSON de slugs ou N:N) para o Comum; `genericoTempos` para
  o tempo.

**Pré-requisitos:** integrar a branch da liturgia diária (modelo `DiaConteudo`), definir a
lista canônica de Comuns (como `SEMANAS`), e só então implementar em PR aditivo. Até lá, o
processo atual (dia apenas + observação para a semana/Comum) é o caminho seguro.

**Primeiro caso concreto (Cristo Rei, 2026-11-22):** “O Senhor vai falar-nos de paz” é
antífona da 34ª semana; foi vinculado a `tc-s34-dom` + `tempo-comum-34` (não a
`cristo-rei`) via `vinculos.json` manual. É exatamente o tipo de decisão que a estrutura
de liturgia/antífonas deverá automatizar (comparar o canto com a antífona do dia/semana).
