# Cantos — filtros por ano/paridade, “Não listar”, clonagem e ajustes de UX

Status: ✅ implementado.

## Contexto

O vínculo canto × dia (`CantoDia`) já permitia restringir por **ano litúrgico A/B/C**
(`anos`). Faltavam dois comportamentos:

1. Restringir cantos de **dias de semana** por **ano civil par/ímpar**.
2. Separar o marcador “Pendente” da visibilidade pública. “Pendente” passa a ser apenas
   um sinal interno; a ocultação passa a ser feita por um campo explícito “Não listar”.

Além disso, foram ajustadas a exibição das tags do dia, o botão **Ouvir**, a edição de
links, o autocomplete de artistas, a clonagem de cantos e a organização do formulário.

## Modelo de dados

Migration: `20261120000702_canto_nao_listar_e_paridades`.

```prisma
model Canto {
  naoListar Boolean @default(false)
  /// DEPRECADO: usar genericoTempos.
  tempos    String  @default("[]")
}

model CantoDia {
  anos      String @default("[]") // ["A"], ["A","C"], ...
  paridades String @default("[]") // ["Par"], ["Ímpar"], ...
}
```

- `anos`: `A`/`B`/`C`. Vazio ou todos = todos os anos litúrgicos.
- `paridades`: `Par`/`Ímpar`. Vazio ou ambos = todos os anos civis.
- As duas dimensões são independentes e aplicadas em **AND** quando preenchidas.
- `rascunho` (Pendente) permanece no banco, mas **não** interfere em listagens.
- `tempos` está deprecado; `genericoTempos` é o campo oficial. O form não edita mais
  `tempos`, mas continua enviando o valor carregado para não apagar dados legados.

## Regras de filtro

Helpers em `utils/liturgia.ts`:

- `anosPermitem(anos, anoData)`
- `paridadesPermitem(paridades, paridadeData)`
- `formatarRestricaoAnos(anos, paridades)`

Regra:

```ts
// vazio ou todos = passa
// caso contrário, precisa conter o valor da data
passa = anosPermitem(anos, anoLiturgico(data))
     && paridadesPermitem(paridades, anoParImpar(data))
```

Exemplos de tag:

- `Domingo da Páscoa - Ano: A, C`
- `Segunda-feira da 33ª Semana do Tempo Comum - Ano: Par`
- `Solenidade - Ano: A, C · Paridade: Par`

## Backend

- `server/utils/canto-dias.ts`: normaliza `anos` e `paridades` (remove duplicados e valores
  inválidos; aceita o formato legado `diasIds`).
- `POST/PUT /api/admin/cantos`: persistem `naoListar` e `paridades`.
- `GET /api/cantos`: aceita `naoListar` como filtro; inclui o campo no `select`.
- `GET /api/cantos/:id`: inclui `naoListar` e `paridades`.
- `GET /api/dia/cantos`:
  - calcula `anoLiturgico(data)` e `anoParImpar(data)`;
  - filtra os vínculos `CantoDia` por `anos` + `paridades`;
  - ignora `naoListar=true` nas três fontes (dia, semana, genérico);
  - **não** filtra mais por `rascunho`;
  - retorna links de mídia (`Audio`/`Video`) em cada canto para o modal **Ouvir**;
  - monta as tags com o nome do dia e a restrição.
- `GET /api/cantos/artistas?q=&limit=`: busca acento-insensível (`normalizarTexto`),
  limite padrão 20 (máx. 50).
- `POST /api/admin/cantos/:id/clonar` (auth): copia todos os campos, links e vínculos
  (`anos`/`paridades`), com sufixo `" (Cópia)"`.

## Frontend

### Formulário (`pages/admin/cantos/[id].vue`)

- Toggles: **Pendente**, **Sugestão**, **Não listar**.
- Em edição: botão **Clonar** ao lado de **Salvar**, com `ConfirmDialog`.
- Cifra sempre visível (inclusive em Sugestão).
- “Tags informativas” removida; “Momentos da missa” vai para o card **Uso litúrgico**,
  acima de “Genérico para os tempos”.
- Cada dia selecionado tem toggles de **Anos A/B/C** e **Paridade Par/Ímpar**.
- Links: botão de lápis abre o mesmo formulário de adicionar, já preenchido; “Salvar”
  substitui o item.
- Artistas: componente `ArtistaAutocomplete` (dropdown próprio, opções no foco, debounce
  de 300 ms, busca sem acentos no backend).

### Tela do dia (`pages/dia/[data].vue`)

- Checkbox movido para a **direita**.
- Botão **Ouvir** apenas quando o canto tem áudio/vídeo; reutiliza `CantoMidiaModal`
  (mesmo componente da `/lista`).
- Tags mostram o nome do dia e a restrição (`" - Ano: ..."`).

### Lista/impressão

- `ListaCantoCard` usa o rótulo **Ouvir** (antes “Áudios e vídeos”) e continua exibindo o
  botão apenas quando há mídia.

### Listagens públicas

- `pages/cantos/index.vue` envia `naoListar=false` (e mantém `sugestao=false`).
- Busca da `ListaSidebar` também envia `naoListar=false`.
- Acesso direto `/canto/:id` não é bloqueado.

## Validação

- `npm run test:regras-cantos` — OK.
- `npm run test:liturgical` — OK.
- `npm run build` — OK.
- Smoke tests locais:
  - `/api/admin/dias` voltou a responder após regenerar o Prisma Client;
  - `/api/dia/cantos?data=...` responde com grupos/tags/links;
  - `/api/cantos/artistas?q=sao` retorna artistas sem exigir acento;
  - `POST /api/admin/cantos/:id/clonar` responde 401 sem autenticação (rota existe).
