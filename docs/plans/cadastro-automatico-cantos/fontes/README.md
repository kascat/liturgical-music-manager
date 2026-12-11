# fontes/ — insumos da ingestão de cantos

> **Catálogo de fontes web:** [`FONTES-WEB.md`](FONTES-WEB.md) — Instagram, playlist do
> YouTube (Leo Filgueira), gradualromano, Hinário Católico, Drive/YouTube das Edições CNBB,
> Delphimporto. Consulte antes de importar uma semana.

Pasta para guardar **os insumos reais** enviados pelo dono e quaisquer capturas
intermediárias do processo de cadastro automatizado (Instagram + YouTube).

## O que colocar aqui

- **Links** dos posts do Instagram (por semana/domingo litúrgico).
- **Links** das playlists/vídeos do YouTube correspondentes.
- **Prints/imagens** dos posts (fallback caso a leitura online não seja possível).
- **JSONs exportados** de playlists (título, URL, canal, descrição) e afins.
- Observações soltas do dono que ajudem a interpretar cada semana.

## Convenção sugerida de nomes

```
fontes/
├── instagram/
│   └── <ano>-<slug-semana>/          ex.: 2026-tempo-comum-33/
│       ├── links.md                  (URLs dos posts)
│       └── imagens/                  (prints, se necessários)
├── youtube/
│   └── <ano>-<slug-semana>/          ex.: 2026-tempo-comum-33/
│       ├── playlist.json             (metadados extraídos)
│       └── links.md                  (URL da playlist + vídeos)
└── observacoes.md                    (notas gerais do dono)
```

> A convenção pode mudar depois da Etapa 0 (validação de acesso). O importante é manter
> **um conjunto de insumos por semana** para rastreabilidade.

## Observações

- Esta pasta pode conter **conteúdo de terceiros** (imagens/prints). Não há segredo aqui,
  mas evite versionar arquivos grandes; prefira links quando possível.
- Nada aqui é fonte de verdade do sistema — é apenas matéria-prima. O resultado aprovado
  vai para o banco (via processo definido no README principal).
