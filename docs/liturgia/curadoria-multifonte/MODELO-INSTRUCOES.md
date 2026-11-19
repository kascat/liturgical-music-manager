# Modelo de dados — instruções para músicos (IGMR/Missal)

> **Objetivo:** estruturar em JSON o conteúdo da página **Instruções para músicos**
> para que ele possa ser importado ao banco em uma fase posterior, separado dos
> JSONs diários. O conteúdo diário continua em `dados/dias/` e `dados/comuns/`
> (ver [`MODELO-DADOS.md`](MODELO-DADOS.md) e [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md)).

## 1. Onde fica

- Um arquivo por instrução: `dados/instrucoes/<slug>.json`.
- Índice opcional: `dados/instrucoes/README.md` (não importado).
- O importador agrega todos os arquivos de `dados/instrucoes/`.
- `dados/instrucoes/` é conteúdo curado versionável (pequeno), diferente dos
  brutos de `dados/fontes/`.

## 2. Estrutura do JSON

```json
{
  "schemaVersion": "curadoria-multifonte-instrucoes-1",
  "id": "canto-entrada",
  "titulo": "Canto de entrada",
  "categoria": "momento",
  "momento": "ritos_iniciais",
  "tempos": ["*"],
  "regra": "recomendado",
  "resumo": "O canto acompanha a procissão de entrada e abre a celebração.",
  "texto": "",
  "fonte": "IGMR",
  "referencias": [
    { "fonte": "IGMR", "numero": "47-48" },
    { "fonte": "Missal", "pagina": "" }
  ],
  "opcoes": [],
  "tags": ["entrada", "procissao", "canto"],
  "status": "confirmado",
  "evidencias": ["2026-11-05"],
  "observacao": ""
}
```

## 3. Campos

| Campo | Tipo | Obrigatório | Significado |
|---|---|---|---|
| `schemaVersion` | string | sim | `curadoria-multifonte-instrucoes-1`. |
| `id` | string | sim | Slug estável (`canto-entrada`, `orgao-quaresma`). |
| `titulo` | string | sim | Título curto. |
| `categoria` | string | sim | `geral` \| `momento` \| `tempo` \| `ministerio` \| `instrumento` \| `adaptacao`. |
| `momento` | string | não | `ritos_iniciais` \| `palavra` \| `eucaristia` \| `comunhao` \| `ritos_finais` \| `""`. |
| `tempos` | string[] | sim | `["*"]` ou lista: `advento`, `natal`, `quaresma`, `pascal`, `tempo_comum`, `solenidade`, `festa`, `memoria`. |
| `regra` | string | sim | `obrigatorio` \| `recomendado` \| `facultativo` \| `proibido` \| `informativo`. |
| `resumo` | string | sim | Explicação curta em linguagem de músico. |
| `texto` | string | não | Texto normativo/transcrição **quando licenciado**; caso contrário, vazio e usar `resumo` + `referencias`. |
| `fonte` | string | sim | Fonte principal (`IGMR`, `Missal`, `CDML`, `Hoje é dia`). |
| `referencias` | array | sim | Lista `{ fonte, numero?, pagina?, url? }`; pelo menos uma. |
| `opcoes` | array | não | Alternativas aplicáveis (texto, rótulo, fonte). |
| `tags` | string[] | sim | Busca/filtro (`entrada`, `advento`, `orgao`, `silencio`). |
| `status` | string | sim | `confirmado` \| `corroborado` \| `revisar` \| `conflito`. |
| `evidencias` | string[] | sim | Datas/URLs/ocorrências que provam. |
| `observacao` | string | não | Notas de curadoria. |

## 4. Vocabulários

- **`categoria`**: `geral`, `momento`, `tempo`, `ministerio`, `instrumento`,
  `adaptacao`.
- **`momento`**: `ritos_iniciais`, `palavra`, `eucaristia`, `comunhao`,
  `ritos_finais`, `""`.
- **`regra`**: `obrigatorio`, `recomendado`, `facultativo`, `proibido`,
  `informativo`.
- **`tempos`**: `*`, `advento`, `natal`, `quaresma`, `pascal`, `tempo_comum`,
  `solenidade`, `festa`, `memoria`.
- **`status`**: `confirmado`, `corroborado`, `revisar`, `conflito`.

## 5. Regras de conteúdo

1. **Fonte normativa primeiro:** `referencias` deve apontar para IGMR (parágrafo) e/ou
   Missal (página/rito). CDML/Hoje é dia entram como `fonte` secundária/explicação,
   não como norma.
2. **Não copiar texto integral protegido** sem licença; usar `resumo` + referência.
3. **Não inventar:** se não houver fonte, `status="revisar"` e registrar em
   `observacao`; não preencher “de cabeça”.
4. **Uma instrução = um arquivo**, com `id` único.
5. **Sem `null`:** usar `""`, `[]` ou `0`.
6. **Evidência:** toda instrução com `evidencias` (data da consulta/URL).
7. **Não duplicar** a mesma regra em vários arquivos; usar `tags`/`referencias`.
8. **Relação com o dia:** instruções não têm FK com `DiaConteudo`; a ligação é por
   `momento`/`tempos`/`tags` na UI e no motor.

## 6. Importação para o banco (proposta)

Uma tabela separada, por exemplo:

```prisma
model InstrucaoMusica {
  id          String   @id
  titulo      String
  categoria   String
  momento     String   @default("")
  tempos      String   // JSON string (array)
  regra       String
  resumo      String
  texto       String?
  fonte       String?
  referencias String?  // JSON string
  opcoes      String?  // JSON string
  tags        String?  // JSON string
  status      String   @default("confirmado")
  observacao  String?
  atualizadoEm String
}
```

- Importar de `dados/instrucoes/*.json` (um por instrução).
- Ordem: independente do conteúdo diário; pode vir antes ou depois.
- Validar `id` único, campos obrigatórios, `referencias` não vazio, sem `null`.
- Não persistir `evidencias` (ou criar coluna/tabela de auditoria, se necessário).
- A página `/instrucoes` lê a tabela e agrupa por `categoria`/`momento`/`tempos`.

> O schema final será decidido na sessão de importação. O JSON acima é o contrato
> mínimo para a curadoria.

## 7. O que extrair primeiro

Ordem sugerida (15–25 instruções):

1. Canto de entrada.
2. Ato penitencial / Kyrie.
3. Glória (quando canta).
4. Salmo responsorial.
5. Aleluia / versículo (e Quaresma).
6. Sequência.
7. Profissão de fé.
8. Oração universal.
9. Canto do ofertório.
10. Santo.
11. Pai-Nosso.
12. Cordeiro / fração.
13. Canto da comunhão.
14. Silêncio / pós-comunhão.
15. Ritos finais.
16. Órgão e instrumentos (Advento/Quaresma; exceções).
17. Coral, cantor e organista.
18. Aprovação de melodias (Conferência dos Bispos).
19. Adaptações/inculturação.
20. Glossário (termos: antífona, refrão, aclamação, etc.).

## 8. Validação e handoff

- Validador: schema, `id` único, `referencias` válidas, sem `null`, `status`.
- Handoff: quando o dono disser “processo concluído, quero puxar para o sistema”,
  a sessão de importação lê este modelo, valida e importa.
- Atualizar `ESTADO.md`/`PENDENCIAS.md` ao concluir.
