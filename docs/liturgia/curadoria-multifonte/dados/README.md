# Dados de trabalho da curadoria multifonte

> **Caminhos:** todos os caminhos citados são relativos à raiz de `curadoria-multifonte/` (ver
> `MAPA-ARQUIVOS.md`).
>
> **Cópia de trabalho**, não o banco do sistema. O canônico de trabalho desta pasta é
> `dados/dias/` + `dados/comuns/`; o banco só é alterado na importação final.

## 1. Estrutura

| Caminho | O que é | Versionado |
|---|---|---|
| `dados/dias/<slug>.json` | **Ponto de partida** copiado do canônico atual (498 dias). Será evoluído para o modelo v3. | sim |
| `dados/comuns/<slug>.json` | Cópia dos 7 Comuns atuais. | sim |
| `dados/referencia/dias-liturgicos.csv` | Dataset canônico de dias (fonte de `slug`/nome/grau/cor/tempo/regra). | sim |
| `dados/referencia/dias-fixos.csv` | Celebrações de data fixa (referência). | sim |
| `dados/referencia/dias-moveis.csv` | Celebrações móveis com regra (referência). | sim |
| `dados/referencia/calendario-gcatholic/` | Fontes de calendário 2025–2029 (conferência de datas/precedência). | sim |
| `dados/inventario/ocorrencias-por-slug.csv` | Ocorrências 2018–2030 (7.970 linhas) com ciclo/ferial/`isTitulo`. | sim |
| `dados/inventario/cobertura.csv` | Placeholder da matriz de cobertura (a gerar). | sim |
| `dados/fontes/pocketterco/html/` | **Cópia física** do HTML do PT (2.148 arquivos, ~106 MB). Presente para copiar a outra máquina; ignorado pelo git local. | físico (gitignored) |
| `dados/fontes/pocketterco/manifesto-html.csv` | Lista `data,arquivo,bytes` dos HTMLs. | sim |
| `dados/fontes/pocketterco/amostras/` | Pasta para amostras de mapeamento. | conforme licença |
| `dados/staging/` | Área opcional de staging antes de promover para `dados/dias/`. | sim |

## 2. Regras

1. **Não editar** `dados/dias/`/`dados/comuns/` para "testar": toda alteração é curadoria real e
   precisa de evidência/registro.
2. **Não apagar** conteúdo: mover e registrar.
3. **Um arquivo por `slug`.** Nada de arquivo por data.
4. **Nomes de arquivo = `slug`** (`<slug>.json`).
5. **Snapshots de fonte** (HTML/JSON) vão em `dados/fontes/<id>/`, com manifesto e data da coleta.
6. **Textos integrais** seguem a prática do projeto. O **bruto** pode ficar fisicamente na pasta
   (para copiar a outra máquina) e ser ignorado pelo git local (`.gitignore`); versione só o
   necessário.

## 3. Origem da cópia

- `dados/dias/` e `dados/comuns/`: snapshot do canônico do projeto em **2026-10-29**.
- `dados/referencia/`: dataset e fontes de calendário do projeto (snapshot).
- `dados/fontes/pocketterco/html/`: cópia física dos HTMLs coletados (2021-01-01 → 2026-11-18).
- `dados/inventario/ocorrencias-por-slug.csv`: exportado do calendário do projeto (2018–2030).

A pasta **não depende** de nenhuma dessas origens para ser copiada: os arquivos estão aqui.

## 4. O que **não** usar como fonte

- Artefatos do extrator antigo por script (`pocketterco-json/`, `dias-conteudo.csv`,
  `dias-conteudo-textos.json`) — **não incluídos** e não confiáveis.
- Tabela `DiaConteudo` — resultado de import, não fonte.
- Relatórios em `estado-atual/` — contexto, não texto litúrgico.

## 5. Convenções

- Datas `AAAA-MM-DD`; JSON UTF-8; sem `null` (ver `MODELO-DADOS.md`).
- `slug` sempre igual ao `DiasLiturgicos.slug`.
- Comuns usam `tipo: "comum"`.
