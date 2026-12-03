# Fonte bruta — Pocket Terço (HTML)

## 1. O que tem aqui

| Item | Descrição |
|---|---|
| `html/` | **Cópia física** do HTML do PT (2.165 arquivos `AAAA-MM-DD.html`, 2021-01-01 → 2026-12-05, ~107 MB). Fica na pasta para copiar a outra máquina; é **ignorada pelo git local** via `.gitignore`. |
| `manifesto-html.csv` | Índice `data,arquivo,bytes` dos HTMLs disponíveis. |

> Não há dependência externa: os arquivos estão fisicamente em `html/` e acompanham a pasta
> quando ela é copiada. O `.gitignore` da raiz desta staging evita commitar os ~106 MB.

## 2. Por que cópia física

- A pasta precisa ser **autossuficiente**: o dono vai copiá-la para outra máquina.
- Por isso o HTML não é symlink: é uma cópia real dos 2.165 arquivos.
- Para não inflar o git, `dados/fontes/*/html/` está no `.gitignore` local. O `manifesto-html.csv`
  (pequeno) é versionado e serve de índice.

## 3. Como usar

```bash
# listar datas disponíveis
cut -d, -f1 dados/fontes/pocketterco/manifesto-html.csv | tail -n +2 | head

# ler um dia sem ruído de UI (processo antigo; não usa banco)
npx tsx sistema/scripts/liturgia-view.ts --data 2026-11-18

# abrir o HTML bruto (cópia física nesta pasta)
less dados/fontes/pocketterco/html/2026-11-18.html
```

## 4. Cobertura e limitações

Ver [`fontes/pocketterco.md`](fontes/pocketterco.md) (mapeamento completo:
acesso, blocos, o que falta, erros conhecidos, formulários, Comum, extensão).

## 5. Coleta de dias novos

> **Regra:** use o HTML local para datas cobertas. Para **datas atuais/novas que ainda não
> estão no `html/`**, busque atualizado no site e **salve localmente antes de extrair** (e
> atualize o manifesto). Nunca extraia sem ter a fonte salva.

O processo antigo usa `sistema/scripts/coletar-pocketterco.ts`. Se precisar atualizar a cobertura, registre a
data da coleta e atualize o manifesto:

```bash
# exemplo (verificar o script antes)
npx tsx sistema/scripts/coletar-pocketterco.ts
```

> Não sobrescreva HTML existente sem necessidade; se reprocessar, guarde a versão anterior ou
> registre no histórico.
