# Snapshot do código do sistema (consulta)

> **Caminhos:** todos os caminhos citados são relativos à raiz de `curadoria-multifonte/` (ver `MAPA-ARQUIVOS.md`).

> Cópia dos arquivos do projeto relevantes para **entender e conferir** as regras de conteúdo,
> exibição, importação e calendário. **Não é um projeto executável**: não há `node_modules` aqui.
>
> A IA da curadoria **não precisa rodar** estes arquivos. Eles estão aqui para **consulta** (regras de
> runtime, schema do banco, scripts de apoio) e servem à **Fase 8** (verificação no sistema) e à
> importação. Alguns scripts/imports podem citar o layout original do projeto **dentro do código**;
> isso é esperado e **não significa que a curadoria dependa de algo externo**. **Não abra nem rode
> nada fora desta pasta.**
>
> Para a análise do dia a dia, use: `dados/`, `dados/inventario/ocorrencias-por-slug.csv`, `regras/`,
> `fontes/` e os templates.

## Mapa

| Caminho | Papel |
|---|---|
| `sistema/constants/liturgia.ts` | Tempos, momentos, prioridades, graus, cores, semanas, slugs móveis. |
| `sistema/utils/liturgia.ts` | `anoLiturgico` (A/B/C) e `anoParImpar` (I/II). |
| `sistema/server/utils/liturgical-calendar.ts` | Motor único do calendário (computus, slugs móveis, gerador). |
| `sistema/server/utils/liturgia-motor.ts` | Merge/heranças, `ORDEM_SLOT`, `comumPadrao`, nome curto. |
| `sistema/server/utils/regras-cantos-dia.ts` | Glória/Creio por grau. |
| `sistema/server/utils/prisma.ts` | Singleton do Prisma (referência). |
| `sistema/server/api/dia/conteudo.get.ts` | API que resolve a liturgia da data (Regras I–VI). |
| `sistema/server/api/dia/cantos.get.ts` | API de cantos do dia (usa Glória/Creio). |
| `sistema/pages/dia/[data].vue` | UI da liturgia (seletores, badges, ordem). |
| `sistema/prisma/schema.prisma` | Schema do banco (import). |
| `sistema/prisma/referencia-dias-liturgicos.ts` | Dataset gerado (fonte do seed/sync). |
| `sistema/prisma/seed.ts`, `sistema/prisma/upsert-dias-referencia.ts` | Seed/upsert de dias. |
| `sistema/scripts/` | Scripts de apoio (coleta, view, validação, import, normalização). |
| `sistema/components/`, `sistema/composables/`, `sistema/layouts/`, `sistema/types/`, `sistema/assets/`, `sistema/public/` | Demais arquivos do app (UI) para consulta. |
| `sistema/api-docs/`, `sistema/arquitetura.md`, `sistema/package.json`, `sistema/nuxt.config.ts` | Contexto do projeto. |

## Caminhos nos scripts

Os scripts foram copiados preservando a estrutura do projeto (`sistema/scripts`, `sistema/server`,
`sistema/prisma`, `sistema/utils`). Alguns usam caminhos/aliases do projeto original e/ou Prisma;
**não rode-os aqui**. Para a curadoria, use preferencialmente:

- `dados/inventario/ocorrencias-por-slug.csv` (todas as ocorrências 2018–2030, com ciclo/ferial e
  dia-título) no lugar de consultas ao banco;
- `dados/fontes/pocketterco/html/` (HTML local) para ler o PT;
- `regras/` e `dados/` para as decisões.
