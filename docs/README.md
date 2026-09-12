# Documentação do Canto Sacro (Liturgical Music Manager)

Este diretório é a **fonte de verdade técnica** do projeto para humanos e IAs. Ele descreve
o **estado atual** do sistema. Mantenha-o atualizado sempre que alterar o comportamento do
sistema.

> Antes de mexer no código, leia o [`AGENTS.md`](../AGENTS.md) na raiz do projeto.

---

## Índice

| Arquivo | Conteúdo |
|---|---|
| [`estado-atual.md`](estado-atual.md) | Estado atual e histórico recente (mutável) |
| [`arquitetura.md`](arquitetura.md) | Visão geral, stack, estrutura de pastas e padrões |
| [`calendario-liturgico-brasil.md`](calendario-liturgico-brasil.md) | **Diretório e regras** do Ano Litúrgico (CNBB) — fonte de verdade das datas/regras |
| [`calendario-liturgico.md`](calendario-liturgico.md) | Motor de cálculo do calendário litúrgico (implementação) |
| [`banco-de-dados.md`](banco-de-dados.md) | Schema Prisma, migrations, seed |
| [`frontend.md`](frontend.md) | Páginas, componentes, composables e design system |
| [`operacoes.md`](operacoes.md) | Docker, scripts devops, deploy, variáveis de ambiente |
| [`api/README.md`](api/README.md) | Referência da API (visão geral + nota de segurança) |
| [`api/publicas.md`](api/publicas.md) | Rotas públicas (sem autenticação) |
| [`api/admin.md`](api/admin.md) | Rotas administrativas |
| [`plans/roadmap.md`](plans/roadmap.md) | Funcionalidades futuras e ideias (backlog ativo) |
| [`plans/`](plans/) | Planos ativos (detalhamento do backlog) |
| [`plans/concluidos/`](plans/concluidos/) | Planos já implementados (histórico) |
| [`pr/`](pr/) | Descrições de Pull Request por branch |

---

## Documentação legada

- [`legacy/chatgpt.md`](legacy/chatgpt.md) e [`legacy/claude.md`](legacy/claude.md) — gerados
  por IAs em fases anteriores e **podem estar desatualizados** (citam páginas/rotas que não
  existem mais). Consultar **apenas se necessário** para entender a evolução do projeto.

---

## Como navegar por contexto (para IAs)

1. **O que mudou recentemente?** → `estado-atual.md`.
2. **Quer entender o que o projeto faz?** → `arquitetura.md` + `frontend.md`.
3. **Vai mexer no calendário litúrgico?** → `calendario-liturgico-brasil.md`
   (regras/datas — fonte de verdade, obrigatório) + `calendario-liturgico.md` (implementação).
4. **Vai mexer em banco/schema?** → `banco-de-dados.md`.
5. **Vai criar/alterar uma rota?** → `api/README.md` + a seção correspondente.
6. **Vai mexer em Docker/deploy?** → `operacoes.md`.
7. **Vai implementar algo novo?** → `plans/roadmap.md` + o plano específico em `plans/`.
