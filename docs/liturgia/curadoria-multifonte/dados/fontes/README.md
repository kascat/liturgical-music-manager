# Fontes brutas (dados)

> Snapshot/coleta das fontes usadas na curadoria. O **mapeamento** de cada fonte fica em
> [`fontes/`](fontes/README.md); aqui ficam os **arquivos brutos** e manifestos.

## Convenção

```
dados/fontes/<id>/
├── README.md            # como coletar, cobertura, observações
├── manifesto.csv        # ../data, URL, arquivo, bytes, hash (quando houver)
├── amostras/            # páginas de amostra (se a licença permitir)
└── html/ | json/        # brutos (cópia física; ver .gitignore da pasta)
```

## Regras

- **Não editar** o bruto: ele é prova. Conserte no canônico, não na fonte.
- **Sempre** registrar a data da coleta e a URL.
- Brutos grandes (> alguns MB) ficam **fisicamente** aqui (para a pasta ser copiável a outra
  máquina), mas são ignorados pelo git local via `.gitignore` (ex.: `dados/fontes/*/html/`).
- Se a licença não permitir versionar, mantenha só o manifesto e a amostra mínima.
- Nomeie arquivos por data (`AAAA-MM-DD.ext`) ou pelo identificador estável da fonte.

## Fontes já presentes

| id | Pasta | Observação |
|---|---|---|
| `pocketterco` | [`pocketterco/`](pocketterco/README.md) | HTML do PT em cópia física + manifesto. |
| `cdml-musicaliturgica` | [`cdml-musicaliturgica/amostras/`](cdml-musicaliturgica/amostras/README.md) | Missal/Comuns (antífonas/orações, PT+LA). |
| `gradual-romano` | [`gradual-romano/amostras/`](gradual-romano/amostras/README.md) | Antífonas do Gradual, melodias/partituras. |
| `paulus` | [`paulus/amostras/`](paulus/amostras/README.md) | Leituras/evangelho e formulários de Natal. |
| `hoje-e-dia-de-liturgia` | [`hoje-e-dia-de-liturgia/amostras/`](hoje-e-dia-de-liturgia/amostras/README.md) | Texto completo da Missa/leituras (secundária). |
| `gcatholic` | [`gcatholic/amostras/`](gcatholic/amostras/README.md) | Calendário/precedência (já em `dados/referencia/`). |
| `hinario-catolico` | [`hinario-catolico/amostras/`](hinario-catolico/amostras/README.md) | Cantos/partituras/vozes (módulo `cantos/`). |
| `liturgia-pt-leccionarios` | [`liturgia-pt-leccionarios/amostras/`](liturgia-pt-leccionarios/amostras/README.md) | Lecionários PDF (pt-PT); 3 PDFs, extração validada, cobertura parcial. |
