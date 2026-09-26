# Compatibilidade dos dados litúrgicos entre os dois sistemas

**Status:** estratégia definida (**código + export/import**); restam detalhes em aberto ao final.
**Objetivo:** permitir que o Sistema de Escalas reaproveite a **mesma estrutura** da tabela
de dias litúrgicos do Canto Sacro e que os dados já populados possam ser **compartilhados**
de um sistema para o outro.

> Resposta curta: **sim, é viável**. O núcleo litúrgico do Canto Sacro é praticamente
> independente dos cantos — separando `SemanasLiturgicas`, `DiasLiturgicos` e `Calendario`
> + o motor, ele pode ser copiado/importado para o novo sistema sem conflito.

---

## 1. O que é o "núcleo litúrgico"

São as partes que **não dependem de cantos** e que, juntas, descrevem o calendário:

| Item | Arquivo/estrutura |
|---|---|
| Tabela de semanas | `SemanasLiturgicas` (`prisma/schema.prisma`) |
| Tabela de dias | `DiasLiturgicos` (todos os campos, inclusive `grau`, `cor`, `imagemUrl`) |
| Tabela data→dia | `Calendario` (gerada pelo algoritmo) |
| Motor de cálculo | `server/utils/liturgical-calendar.ts` |
| Constantes litúrgicas | `constants/liturgia.ts` (tempos, prioridades, graus, cores, identificadores) |
| Referência canônica | `prisma/referencia-dias-liturgicos.ts` |
| Seed/sync | `prisma/seed.ts`, `prisma/upsert-dias-referencia.ts`, `scripts/sync-dias-liturgicos.ts` |
| Regras de referência | `docs/calendario-liturgico-brasil.md` (CNBB) |

O núcleo **não** tem FKs para `Canto`, `User` ou `ListaCantos`. As ligações com cantos
(`CantoDia`, `CantoSemana`) ficam fora dele.

### Campos atuais de `DiasLiturgicos`

`id`, `nome`, `semanaId?`, `diaSemana?`, `tempo?`, `dataFixa?`, `identificador?`,
`ordemDestaque`, `grau?`, `cor?`, `imagemUrl?`.

### Campos futuros (liturgia do dia — ainda pendentes no Canto Sacro)

O plano `docs/plans/dia-coluna-lateral-calendario-liturgia.md` prevê guardar no dia
litúrgico: **leituras, salmo, aclamação, evangelho e antífonas**. A modelagem (novas
colunas TEXT/JSON em `DiasLiturgicos` ou tabela relacionada, ex.: `LeiturasDia`) **ainda
não foi decidida nem implementada**.

> Implicação: como o MVP do sistema de escalas quer exibir leituras/antífonas, **o schema
> do núcleo precisa evoluir primeiro no Canto Sacro** e depois ser replicado aqui
> (ver §4 e §6).

### Camadas de dados (futuro): Brasil × Diocese × Paróquia

- **Dias do Brasil** (liturgia geral, CNBB): são o núcleo **compartilhado** com o Canto
  Sacro. É o único escopo do **MVP-0**.
- **Dias próprios** (Diocese/Paróquia): cadastrados **à parte**, **sem misturar** com os
  gerais; **sobrescrevem** os gerais e **aparecem primeiro** no calendário. Futuro.
- Possível evolução: **cadastro de Paróquia** (cada uma com **subdomínio**, suas escalas e
  seus dias próprios). A detalhar.
- Diretriz de schema (para não travar o futuro): prever um **escopo/`paroquiaId`/
  `dioceseId`** nos dias (hoje ausente) — assim o núcleo do Brasil continua importável sem
  arrastar dados locais.

---

## 2. Por que é compatível

- O motor é **determinístico** e centralizado (`gerarCalendarioAno`), então o núcleo é
  reprodutível. **No novo sistema, porém, a geração do ano é por ação e pode receber
  edições manuais** (mudar um dia de data) — logo, regenerar exige uma estratégia de
  **merge** (ver §5).
- Os nomes/tempos/prioridades vêm de uma **fonte canônica única**
  (`referencia-dias-liturgicos.ts`), versionada em código — não de digitação manual.
- As chaves de negócio são **naturais** (data/identificador/semana), não apenas os `id`
  autoincrementais, o que permite casar registros entre bancos diferentes.

---

## 3. Estratégias possíveis

### A) Código compartilhado (base recomendada)

Copiar o núcleo (schema Prisma + motor + constantes + referência + seed/sync) para o novo
projeto. Cada sistema tem seu **próprio SQLite**, populado de forma idêntica.

- ✅ Compatibilidade estrutural garantida (mesmos slugs/campos/regras).
- ✅ Nada de sincronização de arquivos nem acoplamento em runtime.
- ✅ A `Calendario` não precisa ser copiada: o novo sistema a regenera.
- ⚠️ **Não** carrega edições manuais feitas no admin do Canto Sacro (nome, grau, `cor`,
  `imagemUrl`, e futuramente liturgia/leituras).

### B) Export/import do núcleo (para carregar edições manuais)

Além do código, levar os **dados** de `SemanasLiturgicas` + `DiasLiturgicos` (+
opcionalmente `Calendario`) via um arquivo JSON neutro.

- Exporta no Canto Sacro (script `db:exportar-liturgia`) e importa no sistema de escalas
  (`db:importar-liturgia`), casando por **chave natural** e fazendo **upsert**
  (não-destrutivo, igual ao `upsertDiasReferencia`).
- ✅ Preserva correções/edições manuais e os campos futuros de liturgia.
- ✅ Pode ser re-executado (idempotente) para atualizar o outro sistema.
- ⚠️ Exige definir chaves naturais e remapear `semanaId`/`diaLiturgicoId`.

Chaves naturais sugeridas:

| Tabela | Chave natural |
|---|---|
| `SemanasLiturgicas` | `(tempo, numero)` — atenção às faixas do Natal |
| `DiasLiturgicos` (móvel) | `identificador` |
| `DiasLiturgicos` (fixo) | `dataFixa` + `chaveBusca(nome)` |
| `DiasLiturgicos` (férias) | `(semanaId, diaSemana)` |
| `Calendario` | `data` + chave natural do dia (ou simplesmente **regenerar**) |

### C) Banco único compartilhado (não recomendado)

Apontar os dois sistemas para o **mesmo arquivo `.db`** (ou separar um schema "litúrgico").

- ❌ Acopla migrations: um `prisma migrate` de um quebra/afeta o outro.
- ❌ Concorrência de escrita no SQLite e risco de corrupção.
- ❌ Dificulta backup/restore independentes (o Canto Sacro baixa/restaura o `.db` inteiro).
- Útil apenas como **leitura** pontual; não como arquitetura.

---

## 4. Decisão adotada

> ✅ **A + B (os dois):** o núcleo é compartilhado por **código** (estratégia A) **e** por
> **export/import** (estratégia B).

1. **Estratégia A como fundação**: schema e código do núcleo idênticos nos dois projetos
   (copiar arquivos, sem alterar regra litúrgica). Cada sistema gera sua própria
   `Calendario`.
2. **Estratégia B como canal de sincronização**: scripts `db:exportar-liturgia` /
   `db:importar-liturgia` (JSON, upsert por chave natural), para levar edições manuais e
   os campos de liturgia entre os sistemas.
3. **Nunca copiar `Calendario` por `id`** — regenerar no destino. Se necessário importar,
   casar por `data`.
4. **Liturgia do dia (leituras/antífonas)**: será **implementada primeiro no Canto Sacro**
   e depois replicada no núcleo deste sistema (ver `mvp.md` §5.1).
5. **Escalas e a referência ao dia**: a forma de a escala referenciar o dia será definida
   junto com a **regra de distribuição da escala no mês** (a detalhar); o dia do mês
   buscará a escala correspondente. Fora do MVP.

---

## 5. Cuidados

- **IDs não são estáveis entre bancos**: qualquer vínculo do novo sistema com o dia deve
  usar chave natural ou a data (não confiar em `diaLiturgicoId` cru).
- **Divergência de migrations**: o núcleo no novo projeto deve acompanhar as migrations do
  Canto Sacro quando o schema litúrgico mudar (idealmente registrar a versão do núcleo).
- **Campos futuros de liturgia**: padronizar o schema nos dois projetos **antes** de
  popular leituras/antífonas, senão o import não carrega esses dados.
- **Dias próprios (Diocese/Paróquia)**: prever **escopo** no schema; eles **não** entram no
  núcleo compartilhado do Brasil nem no export/import inicial.
- **Geração por ação + edições manuais**: definir merge ao regenerar o ano (não sobrescrever
  as correções do usuário).
- **Backups**: manter bancos separados para não misturar dados de cantos com escalas.

---

## 6. Decisões

Resolvidas:

1. ✅ Sincronização por **código (A) + export/import (B)**.
2. ✅ Liturgia/leituras/antífonas: **implementar primeiro no Canto Sacro** e replicar.
3. ✅ O núcleo evolui **primeiro no Canto Sacro** e é replicado para este sistema.
4. ✅ O compartilhamento terá **scripts de exportação/importação** do núcleo (B).

Em aberto:

- As leituras/antífonas serão **novas colunas de `DiasLiturgicos`** ou uma **tabela
  relacionada** (ex.: `LeiturasDia`)? (Define o que será compartilhável — decidir ao
  implementar no Canto Sacro.)
- Como as escalas referenciam o dia — definido junto com a **regra de distribuição da
  escala no mês** (a detalhar).
