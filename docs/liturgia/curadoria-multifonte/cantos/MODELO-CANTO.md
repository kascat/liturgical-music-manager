# Modelo de dados — canto e associação ao dia

> **Versão:** `curadoria-cantos-1` (2026-10-30).
> O canto é um módulo **separado** do conteúdo litúrgico (`DiaConteudo`). Mapeamento para o banco em
> [`MAPEAMENTO-BANCO-CANTOS.md`](MAPEAMENTO-BANCO-CANTOS.md).

---

## 1. JSON do canto

```jsonc
{
  "schemaVersion": "curadoria-cantos-1",
  "id": "hinario-catolico:oficina:1",
  "nome": "A vós, meu Deus, eu elevo a minha alma",
  "tipo": "antifona_entrada",        // antifona_entrada | canto | salmo | ordinario | sequencia | arranjo | canto_mariano | hino | outro
  "artistas": ["Pe. José Weber"],
  "compositores": ["Pe. José Weber"],
  "letristas": ["D. Marcos Barbosa"],
  "arranjadores": [],
  "fonte": "hinario-catolico",
  "fonteId": "oficina:1",
  "url": "https://hinariocatolico.com.br/oficina.html?id=1&tune=advento-de-cristo",
  "urlFonte": "https://hinariocatolico.com.br/indice-biblico.html",
  "momento": "Abertura",             // MOMENTOS (Abertura, Ofertório, Comunhão, ...)
  "tempos": ["advento"],
  "celebracaoSugerida": "Primeiro domingo do Advento",
  "referenciasBiblicas": ["Sl 24,1-3"],
  "tune": "advento-de-cristo",
  "ritmo": "",
  "refrao": "",
  "letra": "",                       // só se a licença permitir; senão vazio
  "cifra": "",                       // idem
  "links": [
    { "tipo": "Partitura", "url": "https://...pdf", "descricao": "Partitura", "exibirPartitura": true },
    { "tipo": "Audio", "url": "https://...vozes...", "descricao": "Aprenda sua voz" }
  ],
  "fontesConsultadas": [
    { "id": "hinario-catolico", "url": "https://...", "data": "2026-10-30", "resultado": "principal", "confianca": "alta" }
  ],
  "status": "confirmado",            // confirmado | revisar | conflito | faltante
  "observacao": ""
}
```

### 1.1 Chaves

| Chave | Tipo | Obrigatória | Significado |
|---|---|---|---|
| `id` | string | sim | Id estável (`fonte:fonteId`). |
| `nome` | string | sim | Título. |
| `tipo` | string | sim | Classe do canto (ver §1.2). |
| `artistas`/`compositores`/`letristas`/`arranjadores` | string[] | não | Créditos. |
| `fonte` | string | sim | Id da fonte (`hinario-catolico`, ...). |
| `fonteId` | string | sim | Id no site (`oficina:1`, `esp-...pdf`, ...). |
| `url`/`urlFonte` | string | sim | Link direto e link do índice. |
| `momento` | string | sim | Momento da Missa (usar `MOMENTOS`). |
| `tempos` | string[] | não | Tempos litúrgicos (`TEMPOS`). |
| `celebracaoSugerida` | string | não | Celebração/dia sugerido pela fonte. |
| `referenciasBiblicas` | string[] | não | Referências bíblicas (inferidas/confirmadas). |
| `tune` | string | não | Nome da melodia/tune (Oficina). |
| `ritmo` | string | não | Compasso/ritmo. |
| `refrao`/`letra`/`cifra` | string | não | Conteúdo (se permitido). |
| `links` | array | não | Partitura, áudio, vídeo, cifra. |
| `fontesConsultadas` | array | sim | Proveniência. |
| `status` | string | sim | `confirmado`/`revisar`/`conflito`/`faltante`. |
| `observacao` | string | não | Notas. |

### 1.2 `tipo` (classe)

`antifona_entrada` · `antifona_comunhao` · `canto` · `salmo` · `ordinario` · `sequencia` ·
`arranjo` · `canto_mariano` · `hino` · `outro`.

> **Antífona musical ≠ antífona oficial.** O canto pode ser uma musicalização/inculturação da
> antífona; não substitui o texto do Missal (`DiaConteudo`).

### 1.3 `momento`

Usar os valores de `MOMENTOS` (`Abertura`, `Ofertório`, `Comunhão`, `Pós-Comunhão`, `Final`,
`Canto Mariano`, `Hino`, `Salmo`, `Sequência`, `Glória`, `Santo`, `Cordeiro`, `Creio`, etc.).
Quando a fonte não indicar, a IA infere pela seção/título/letra e registra `observacao`.

### 1.4 `tempos`

`advento` · `natal` · `quaresma` · `pascal` · `tempo_comum` (e `semana_santa` na UI).

---

## 2. JSON da associação (canto × dia)

```jsonc
{
  "schemaVersion": "curadoria-cantos-1",
  "cantoId": "hinario-catolico:oficina:1",
  "slug": "adv-s1-dom",
  "ciclo": "A",                     // A|B|C|* (para CantoDia.anos)
  "ferial": "*",
  "momento": "Abertura",
  "prioridade": 1,                  // 0 = principal; 1,2… alternativas
  "confianca": "alta",              // alta|media|baixa
  "motivo": "Antífona de entrada do 1º Domingo do Advento; referência Sl 24,1-3.",
  "referenciasBiblicas": ["Sl 24,1-3"],
  "evidencias": ["2026-11-29", "2025-11-30"],
  "fonteAssociacao": "hinario-catolico",
  "status": "confirmado",           // confirmado | revisar | conflito
  "observacao": ""
}
```

### 2.1 Regras da associação

- `slug` é o destino; `ciclo` vai para `CantoDia.anos` (vazio/`*` = todos).
- `prioridade` define a ordem das sugestões (0 principal; 1+ alternativas).
- `motivo` + `referenciasBiblicas` + `evidencias` são a prova.
- **Não** crie uma associação só porque a referência bíblica coincide: avalie momento, celebração,
  tempo, letra e adequação litúrgica.
- Um canto pode ter várias associações (dias/cycles), mas cada uma deve ser justificada.
- Partes fixas/Ordinário: usar `Canto.genericoTempos`/`momentos` (não `CantoDia` de um dia).
- Se o canto é genérico para o tempo/semana, usar `Canto.genericoTempos`/`semanas` em vez de
  duplicar em todos os dias.

---

## 3. Mapeamento resumido para o banco

| JSON | `Canto`/`Link`/`CantoDia` |
|---|---|
| `nome` | `Canto.nome` |
| `artistas` | `Canto.artistas` (JSON-string) |
| `compositores`/`letristas`/`arranjadores` | juntar em `artistas` ou `observacoes` (ou colunas novas) |
| `tipo` | **nova coluna** `Canto.tipo` (ou `observacoes`) |
| `momento` | `Canto.momentos` (array JSON; usar `MOMENTOS`) |
| `tempos` | `Canto.tempos` (JSON) |
| `celebracaoSugerida` | `Canto.observacoes` (ou coluna `celebracaoSugerida`) |
| `referenciasBiblicas` | `Canto.fonteBiblica` (texto) ou **nova** `referenciasBiblicas` (JSON) |
| `ritmo` | `Canto.ritmo` |
| `refrao`/`letra`/`cifra` | `Canto.cifra` (se permitido) |
| `links[]` | `Link` (`tipo` Cifra/Partitura/Audio/Video; `exibirPartitura`) |
| `fonte`/`fonteId`/`url` | **novas** `Canto.fonte`/`fonteId`/`fonteUrl` (ou `observacoes`) |
| `status` | **nova** `Canto.statusCuradoria`/`rascunho`/`sugestao` |
| associação | `CantoDia` (`cantoId`, `diaId`, `anos` JSON A/B/C) |
| `prioridade`/`confianca` | **novas** `CantoDia.prioridade`/`confianca` (proposta) |

Detalhes e SQL/Prisma em [`MAPEAMENTO-BANCO-CANTOS.md`](MAPEAMENTO-BANCO-CANTOS.md).

---

## 4. Exemplo mínimo

```jsonc
{
  "schemaVersion": "curadoria-cantos-1",
  "id": "hinario-catolico:oficina:1",
  "nome": "A vós, meu Deus, eu elevo a minha alma",
  "tipo": "antifona_entrada",
  "artistas": ["Pe. José Weber"],
  "fonte": "hinario-catolico",
  "fonteId": "oficina:1",
  "url": "https://hinariocatolico.com.br/oficina.html?id=1&tune=advento-de-cristo",
  "urlFonte": "https://hinariocatolico.com.br/indice-biblico.html",
  "momento": "Abertura",
  "tempos": ["advento"],
  "celebracaoSugerida": "Primeiro domingo do Advento",
  "referenciasBiblicas": ["Sl 24,1-3"],
  "tune": "advento-de-cristo",
  "ritmo": "",
  "refrao": "",
  "letra": "",
  "cifra": "",
  "links": [],
  "fontesConsultadas": [
    { "id": "hinario-catolico", "url": "https://hinariocatolico.com.br/indice-biblico.html", "data": "2026-10-30", "resultado": "principal", "confianca": "alta" }
  ],
  "status": "confirmado",
  "observacao": ""
}
```
