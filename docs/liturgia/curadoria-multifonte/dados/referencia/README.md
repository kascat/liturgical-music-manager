# Referência — dataset de dias litúrgicos

> Fonte canônica dos `slugs` e da estrutura do calendário. Copiado de `dados/referencia/` em
> 2026-10-29.

| Arquivo | O que é |
|---|---|
| `dias-liturgicos.csv` | Dataset canônico (629 dias): `slug`, `tipo`, `nome`, `grau`, `cor`, `tempo`, `regra`, datas. **Fonte de verdade** de `DiasLiturgicos` (via `sistema/prisma/referencia-dias-liturgicos.ts`). |
| `dias-fixos.csv` | Celebrações de data fixa (referência). |
| `dias-moveis.csv` | Celebrações móveis com regra/fórmula (referência). |

## Regras

- Todo `slug` de `dados/dias/` deve existir aqui (ou ser criado no dataset antes do import).
- **Não** renomeie `slug` sem migrar vínculos (o `slug` é estável).
- Comuns são dias sintéticos (`tipo = "comum"`) e **não** entram no `Calendario`.
- Se o dataset original mudar, atualize esta cópia e registre em `ESTADO.md`.

> O calendário (quando cada `slug` ocorre) pode ser obtido pelo motor do sistema; use o banco só para
> **datas/dimensões**, nunca como fonte de texto.
