# Documentação do Canto Sacro (Liturgical Music Manager)

Este diretório é a **fonte de verdade técnica** do projeto para humanos e IAs.
Ele descreve o estado **atual** do sistema (incluindo o trabalho em andamento não
commitado na branch `gerar-calendario`). Mantenha-o atualizado sempre que alterar
o comportamento do sistema.

> Antes de mexer no código, leia o [`AGENTS.md`](../AGENTS.md) na raiz do projeto.

---

## Índice

| Arquivo | Conteúdo |
|---|---|
| [`arquitetura.md`](arquitetura.md) | Visão geral, stack, estrutura de pastas e padrões de arquitetura |
| [`calendario-liturgico-brasil.md`](calendario-liturgico-brasil.md) | **Diretório e regras** do Ano Litúrgico (CNBB) — fonte de verdade das datas/regras |
| [`calendario-liturgico.md`](calendario-liturgico.md) | Motor de cálculo do calendário litúrgico (como está implementado) |
| [`banco-de-dados.md`](banco-de-dados.md) | Schema Prisma, migrations, seed e estratégias de persistência |
| [`frontend.md`](frontend.md) | Páginas, componentes, composables e design system |
| [`operacoes.md`](operacoes.md) | Docker, scripts devops, deploy, variáveis de ambiente |
| [`api/README.md`](api/README.md) | Referência completa da API (visão geral + nota de segurança) |
| [`api/publicas.md`](api/publicas.md) | Rotas públicas (sem autenticação) |
| [`api/admin.md`](api/admin.md) | Rotas administrativas (escrita autenticada; leitura parcialmente sem auth) |
| [`plans/calendario-v2.md`](plans/calendario-v2.md) | Histórico: reescrita do gerador do calendário (v2) — **concluída** |
| [`plans/semanas-tempo-comum.md`](plans/semanas-tempo-comum.md) | Semanas do Tempo Comum (domingo inicia a semana) — **concluído** |
| [`plans/tempo-natal-dias.md`](plans/tempo-natal-dias.md) | Dias do Tempo do Natal (Oitava + antes/depois da Epifania) — **concluído** |
| [`plans/partitura-embed-e-cifra-canto.md`](plans/partitura-embed-e-cifra-canto.md) | Planejado: modo partitura (embed) + largura da cifra na tela do canto |
| [`plans/site-publico-e-acervo.md`](plans/site-publico-e-acervo.md) | Planejado: acervo de partituras, navegação/home públicas, contato+sobre |
| [`plans/calendario-cores-e-performance.md`](plans/calendario-cores-e-performance.md) | Planejado: cores por prioridade/tooltip no calendário + auditoria de APIs |
| [`plans/lista-layout-transpose-e-aviso.md`](plans/lista-layout-transpose-e-aviso.md) | Planejado: layout da `/lista`, transpose na URL e aviso de edição |
| [`plans/canto-visualizacao-layout-e-links.md`](plans/canto-visualizacao-layout-e-links.md) | Planejado: layout da tela do canto + links slim agrupados |
| [`plans/dia-coluna-lateral-calendario-liturgia.md`](plans/dia-coluna-lateral-calendario-liturgia.md) | Planejado: coluna lateral na tela do dia, calendário reutilizável e liturgia |
| [`plans/ano-liturgico-e-cantos-por-momento.md`](plans/ano-liturgico-e-cantos-por-momento.md) | Planejado: ciclo A/B/C e cantos por momento × ano |
| [`plans/implementacao-frontend-visual.md`](plans/implementacao-frontend-visual.md) | **Plano de implementação**: mudanças de frontend (visual/estrutural) em fases |
| [`plans/roadmap.md`](plans/roadmap.md) | Funcionalidades futuras e ideias |

---

## Documentação legada (referência histórica)

Estes dois arquivos foram gerados por IAs (ChatGPT e Claude) em fases anteriores
do desenvolvimento e **podem estar desatualizados**. Mantidos para histórico:

- [`chatgpt.md`](chatgpt.md) — visão geral inicial (regras litúrgicas, arquitetura).
- [`claude.md`](claude.md) — documentação detalhada de funcionalidades (contém
  referências a páginas/rotas que **não existem mais**, como `admin/destaques`,
  `admin/cookies`, `salvar-calendario.ts`, `datas-moveis.get.ts`, `regenerar.post.ts`).

Consulte os arquivos atuais desta pasta como fonte de verdade; os legados servem
apenas para entender a evolução do projeto.

---

## Como navegar por contexto (para IAs)

1. **Quer entender o que o projeto faz?** → `arquitetura.md` + `frontend.md`.
2. **Vai mexer no calendário litúrgico?** → `calendario-liturgico-brasil.md`
   (regras/datas — fonte de verdade, obrigatório) + `calendario-liturgico.md`
   (implementação no motor) + `docs/plans/calendario-v2.md` (histórico).
3. **Vai mexer em banco/schema?** → `banco-de-dados.md`.
4. **Vai criar/alterar uma rota?** → `api/README.md` + a seção correspondente.
5. **Vai mexer em Docker/deploy?** → `operacoes.md`.
6. **Vai implementar algo novo?** → `plans/roadmap.md`.
