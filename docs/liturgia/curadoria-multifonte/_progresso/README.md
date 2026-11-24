# Checkpoints por `slug` (opcional)

> **Caminhos:** todos os caminhos citados são relativos à raiz de `curadoria-multifonte/` (ver `MAPA-ARQUIVOS.md`).

> Markers de retomada em execução paralela. O ledger principal é [`../ESTADO.md`](../ESTADO.md).
>
> Um `slug` só é considerado concluído quando o JSON em `dados/dias/` (ou `dados/comuns/`)
> está completo e validado. O marker é só uma prova por arquivo:

```json
{
  "slug": "tc-s27-dom",
  "status": "concluido",
  "itens": 12,
  "faltantes": 0,
  "atualizadoEm": "AAAA-MM-DD"
}
```

- Use `_progresso/<slug>.json`.
- Subagentes gravam apenas os markers dos seus `slugs` (faixas disjuntas).
- O orquestrador agrega os markers e atualiza `ESTADO.md`/`PENDENCIAS.md`.
