# dados/ — formato do JSON intermediário

Rascunho do **formato intermediário** entre a extração (imagens do Instagram + playlist do
YouTube) e a decisão/cadastro. O objetivo é separar **extração** (texto exato) de
**decisão** (vínculos, deduplicação, cadastro), para poder revisar e reexecutar cada etapa.

> ⚠️ O **schema v1** do `decisao.json` (com todas as fases e regras) está em
> [`../PROCESSO.md`](../PROCESSO.md) §13. Este arquivo mantém o rascunho/contexto e a
> amostra; em caso de divergência, vale o `PROCESSO.md`.

## Índice de semanas processadas

Ver [`INDICE.md`](INDICE.md) para a lista de pastas, datas, dias/semanas, resultados e
relatórios (33º Domingo e Cristo Rei já importados).

## Amostra validada (2026-11-21)

A pasta [`2026-tempo-comum-33/`](2026-tempo-comum-33/) contém a primeira extração real:

| Arquivo | Conteúdo |
|---|---|
| `post.json` | Metadados do post + 15 slides (código, URL do CDN, dimensões, caption). |
| `youtube.json` | Playlist (102 vídeos) com `id`, título, canal, duração e URL. |
| `extracao.md` | Transcrição legível dos 15 slides (texto lido por visão), com os 99 itens de canto. |
| `youtube-details.json` | Descrições (100/102): autores/referências + links classificados por vídeo. |
| `analise-descricoes.md` | Relatório legível dos links úteis por vídeo + ruído. |
| `overrides.json` | Ajustes manuais do casamento post ↔ playlist (ordem → videoId ou `null`). |
| `matches.md` | Casamento final (com overrides) e itens/vídeos sem par. |
| `decisao.draft.json` | Rascunho da decisão (extração + vídeo + links). |
| `decisao.final.json` | Decisão pronta para importar (autores, refs, vínculos, flags, observações). |
| `relatorio.md` | Resumo da **última** execução (após a primeira, o teste de idempotência deu 0 criar / 99 enriquecer). |
| `relatorio-primeira-importacao.md` | Resultado histórico da **primeira** importação (95 criar / 4 enriquecer, sem vídeo, overrides, duplicatas). |
| `auditoria-similares.md` | QA de deduplicação (`cantos:auditar`): 0 duplicatas novas, versões intencionais e contexto histórico. |

> A avaliação geral (custos, cobertura das fontes de cifra, recomendações) está em
> [`../ANALISE-PRE-CADASTRO.md`](../ANALISE-PRE-CADASTRO.md).

Serve para calibrar o casamento post ↔ playlist e o schema definitivo. As URLs de imagem
do CDN **expiram**; o `post.json` deve ser regenerado a cada execução.

## Princípios

- **Texto exato** extraído da imagem (título/ref./autor) nunca é “corrigido” na extração.
  Correções/interpretações ficam em campos separados de decisão.
- Cada item carrega **confiança** e **observações** para alimentar `Canto.observacoes`.
- O arquivo é **por semana** e **idempotente** (reprocessar não duplica cadastros).
- Nada é cadastrado sem passar pela etapa de decisão.

## Exemplo (provisório)

```jsonc
{
  "semana": {
    "anoLiturgico": "C",              // se conhecido
    "diaTitulo": "33º Domingo do Tempo Comum",
    "diaSlug": null,                   // resolver via DiasLiturgicos/Calendario
    "semanaSlug": "tempo-comum-33",    // slug canônico de constants/liturgia.ts
    "tempo": "tempo_comum"
  },
  "fonte": {
    "instagram": {
      "postUrl": "https://www.instagram.com/p/...",
      "imagens": ["fontes/instagram/2026-tempo-comum-33/imagens/01.jpg"]
    },
    "youtube": {
      "playlistUrl": "https://www.youtube.com/playlist?list=...",
      "videos": [
        { "titulo": "...", "url": "https://youtu.be/...", "canal": "...", "descricao": "..." }
      ]
    }
  },
  "itens": [
    {
      "ordem": 1,
      "extraido": {
        "titulo": "Título exatamente como na imagem",
        "referenciaBiblica": "Cf. Sl 122",
        "autor": "Autor como na imagem",
        "imagem": "fontes/instagram/2026-tempo-comum-33/imagens/01.jpg"
      },
      "youtube": {
        "videoUrl": "https://youtu.be/...",
        "match": "titulo+autor",
        "confianca": 0.8,
        "observacao": "Título do vídeo diverge levemente do post"
      },
      "decisao": {
        "acao": "criar",              // criar | enriquecer | ignorar
        "cantoIdExistente": null,
        "vinculos": {
          "dias": ["<diaId ou slug>"],
          "semanas": ["tempo-comum-33"],
          "genericoTempos": [],
          "anos": [],
          "paridades": []
        },
        "flags": { "rascunho": true, "sugestao": true, "naoListar": true },
        "observacoes": "Revisar se o vídeo corresponde ao canto X"
      }
    }
  ],
  "relatorio": {
    "criados": 0,
    "enriquecidos": 0,
    "ignorados": 0,
    "incertos": 0
  }
}
```

## Campos a definir

- Formato/limiar de **similaridade de título** (deduplicação).
- Como registrar **match incerto** sem bloquear o cadastro.
- Como mapear **momento litúrgico** quando a imagem informar (Abertura, Ofertório, etc.).
- Versionamento/armazenamento dos JSONs (nesta pasta? por ano?).
- Tratamento de **itens só da playlist** (ex.: versões extras e vídeo de outro domingo) e de
  **itens só do post** (se ocorrer).
- Como representar **múltiplas versões** do mesmo canto (mesmo título, autores diferentes).
