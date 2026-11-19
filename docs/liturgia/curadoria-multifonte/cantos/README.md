# Cantos — catálogo e sugestões por dia (módulo paralelo)

> **Este módulo é separado da curadoria de textos litúrgicos** (`dados/dias`/`dados/comuns`).
> Aqui se organiza o **catálogo de cantos** e as **sugestões de canto por dia**, a partir de fontes
> como o Hinário Católico e outras que serão analisadas.
>
> **Princípio:** a IA lê a fonte e o dia, **decide com inteligência** se o canto se aplica e
> registra evidências. **Nenhum script/regra fixa associa cantos em massa.**

## 1. Escopo

- **Catálogo** (`Canto`): título, artistas/compositores, fonte bíblica/referências, ritmo, tempo,
  momento, links (partitura, áudio, vídeo, cifra), origem e status.
- **Associações** (`CantoDia`): canto × dia litúrgico (`slug`), com `anos` A/B/C quando aplicável,
  prioridade/confiança e motivo.
- **Links** (`Link`): partitura, áudio/vozes, vídeo, cifra, fonte.
- **Não** substitui o conteúdo litúrgico oficial (leituras, antífonas, orações): o canto é uma
  **sugestão musical**, não o texto do Missal.

## 2. Fontes de cantos

| Fonte | Papel | Status |
|---|---|---|
| **Hinário Católico** (`hinario-catolico`) | Principal: antífonas, cantos, arranjos, partituras, vozes, referências. | ✅ analisada |
| Outras (futuro) | Cada uma com mapeamento próprio e regras de licença. | ⬜ a analisar |

Ver `FONTES-CANTOS.md` e `fontes/hinario-catolico.md`.

> **Regras de música litúrgica:** usar junto com `regras/16-pastoral-musica.md` (pastoral da
> música, IGMR, momento/ministerio). O canto deve ser adequado ao momento e à assembleia.

## 3. Arquivos

| Arquivo | Para quê |
|---|---|
| `MODELO-CANTO.md` | Estrutura padronizada do canto, da associação e mapeamento para `Canto`/`Link`/`CantoDia`. |
| `PROCESSO-CANTOS.md` | Runbook da IA: analisar fonte, extrair, classificar, associar por dia, validar. |
| `MAPEAMENTO-BANCO-CANTOS.md` | Chaves → colunas/tabelas, colunas novas propostas, importação. |
| `FONTES-CANTOS.md` | Registro de fontes de cantos + template para novas. |
| `_TEMPLATE-CANTO.json` | Template de um canto. |
| `_TEMPLATE-ASSOCIACAO.json` | Template de uma associação canto × dia. |
| `PROMPT-CANTOS.md` | Prompt/gatilho para uma IA externa iniciar a curadoria de cantos. |

## 4. Regras de ouro

1. **A IA decide** a associação; scripts só coletam/validam/relatam.
2. **Não associar por palavra-chave**: ler o dia (leituras, salmo, evangelho, antífonas, tempo,
   santo/Comum) e o canto (referência, letra, momento, celebração sugerida) e julgar.
3. **Evidência**: registrar `fonte`, `url`, `referenciasBiblicas`, `motivo`, `confianca`.
4. **Não copiar conteúdo protegido**: preferir metadados + links; ver licença de cada fonte.
5. **`anos`** em `CantoDia` = ciclos **A/B/C** (vazio = todos), não ano civil.
6. **Partes fixas/Ordinário** vão em `genericoTempos`/`momentos`, não em `CantoDia` de um dia.
7. **Nada se perde**: se um canto foi associado errado, remova o vínculo e registre; não apague o
   canto.
8. **Checklist e ledger**: `cantos/ESTADO-CANTOS.md`/`correcoes-cantos.csv` (a criar quando começar).

## 5. Frase-gatilho

Quando o dono disser **“pode iniciar importação dos cantos”** (ou “dos cantos e sugestões”), a IA
deve ler `PROMPT-CANTOS.md`, `PROCESSO-CANTOS.md` e `FONTES-CANTOS.md` e começar pela fonte
`hinario-catolico`, **sem tocar no banco** e **sem substituir** o conteúdo litúrgico.

> O módulo de cantos só importa para o banco depois de validado (`MAPEAMENTO-BANCO-CANTOS.md`),
> com backup/`--dry`, como etapa separada.
