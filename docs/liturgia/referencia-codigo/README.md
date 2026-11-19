# Referência de código — experimento “liturgia vinculada ao dia”

> **Isto não é código ativo.** São cópias de referência do experimento que estava
> não commitado na branch `liturgia-vinculada-ao-dia`. Os arquivos foram salvos
> com sufixo `.txt` de propósito, para **não** serem compilados/type-checked pelo
> Nuxt/TypeScript.
>
> A implementação limpa deve ser refeita a partir de
> [`../NOTAS-REFAZER-CODIGO.md`](../NOTAS-REFAZER-CODIGO.md), usando estes
> arquivos apenas como consulta. **Não** reaproveitar as migrations como estão.

## 1. O que tem aqui

| Caminho | Conteúdo |
|---|---|
| `diff-tracked.patch` | Diff dos arquivos rastreados modificados (`schema.prisma`, pages, package.json). |
| `prisma/schema.prisma.txt` | Schema com o experimento (referência; falta o schema final). |
| `prisma/migrations/*/migration.sql.txt` | As 5 migrations incrementais do experimento. **Não reutilizar.** |
| `server/api/dia/conteudo.get.ts.txt` | API de conteúdo do dia (merge/herança). |
| `server/api/admin/dia-conteudo/index.ts.txt` | API administrativa de conteúdo. |
| `server/utils/liturgia-motor.ts.txt` | Motor puro (slots, fallback, ordem). |
| `pages/dia/[data].vue.txt` | UI de exibição do dia. |
| `pages/admin/dias/index.vue.txt` | UI administrativa. |
| `components/AutoTextarea.vue.txt` | Componente usado no experimento. |
| `scripts/*.ts.txt` | Scripts de coleta, import, validação, inspeção e normalização. |
| `package.json.txt` | Scripts npm adicionados no experimento. |
| `opencode/commands/*.md` | Comandos `.opencode` do experimento (liturgia, iniciar/continuar, faltantes). |
| `opencode/skills/extrair-liturgia-pt/SKILL.md` | Skill de extração do PT usada no experimento. |

## 2. Como restaurar um arquivo (se necessário)

Os arquivos `.txt` são cópias. Para voltar a usar um deles no lugar original:

```bash
# exemplo
cp docs/liturgia/referencia-codigo/server/utils/liturgia-motor.ts.txt \
   server/utils/liturgia-motor.ts
```

Para o diff dos arquivos rastreados:

```bash
git apply docs/liturgia/referencia-codigo/diff-tracked.patch
```

> Aplique o patch apenas em uma branch de experimento, nunca direto na PROD.

## 3. O que **não** copiar

- As migrations: refazer uma migration única/coerente com o schema final.
- Qualquer `DELETE FROM` de migration: importação/limpeza deve ser script
  controlado, não migration de schema.
- Código com suposições temporárias do experimento (ver
  [`../NOTAS-REFAZER-CODIGO.md`](../NOTAS-REFAZER-CODIGO.md)).

## 4. Onde está a decisão

- [`../NOTAS-REFAZER-CODIGO.md`](../NOTAS-REFAZER-CODIGO.md) — o que descartar,
  o que reutilizar como referência e o schema final.
- [`../../curadoria-multifonte/MODELO-DADOS.md`](../../curadoria-multifonte/MODELO-DADOS.md)
  — JSON diário.
- [`../../curadoria-multifonte/MAPA-IMPORTACAO.md`](../../curadoria-multifonte/MAPA-IMPORTACAO.md)
  — contrato JSON → banco.
- [`../../curadoria-multifonte/MODELO-INSTRUCOES.md`](../../curadoria-multifonte/MODELO-INSTRUCOES.md)
  — instruções para músicos.
