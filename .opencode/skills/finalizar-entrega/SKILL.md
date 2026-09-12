---
name: finalizar-entrega
description: Gera a descrição de Pull Request e prepara a entrega (branch, commit e PR) neste projeto. Use quando o usuário pedir para "finalizar a entrega", "subir as alterações", "abrir/criar PR", "gerar a descrição da PR" ou "preparar o PR".
---

# Skill: Finalizar entrega (PR)

Ative esta skill quando o usuário pedir para **finalizar a entrega**, **subir as
alterações**, **abrir/criar PR** ou **gerar a descrição da PR**.

O projeto é **pt-BR**. Siga o template em `.github/pull_request_template.md` e o padrão de
commits do repositório (`tipo: descrição`, ex.: `feat: ...`, `fix: ...`).

## Passos

### 1. Entender o estado atual
- `git status` e `git diff` (alterações não commitadas).
- `git log --oneline <base>..HEAD` para ver os commits da branch.
- Descobrir a branch base (normalmente `main`): `git remote show origin` ou assumir `main`.
- Identificar a branch atual: `git branch --show-current`.

### 2. Se a branch atual for `main`
- **Perguntar** ao usuário se deseja criar uma branch antes de continuar.
- Se sim, sugerir um nome no padrão `tipo/nome-curto-em-kebab-case`, onde `tipo` é um de
  `feat`, `fix`, `refactor`, `docs`, `style`, `chore` (ex.: `feat/calendario-cores-prioridade`).
- Criar com `git checkout -b <nome>`.
- Se não, seguir na branch atual.

### 3. Commit (opcional)
- O usuário costuma commitar sozinho, então **perguntar** se deve commitar as alterações
  pendentes. Nunca commitar sem confirmação.
- Se sim: agrupar arquivos intencionais, mensagem no padrão do repo, sem segredos.

### 4. Gerar a descrição da PR
- Seguir `.github/pull_request_template.md` e preencher **todas** as seções.
- Basear-se **somente** nas mudanças reais da branch (diff/commits) — não inventar.
- Cobrir **tudo** o que foi feito na branch, não apenas o último commit.
- Escrever em **pt-BR**, de forma concisa e organizada.
- **Salvar** o resultado em `docs/pr/<nome-da-branch-sem-barra>.md`
  (ex.: branch `refactor/frontend-visual-e-calendario` →
  `docs/pr/refactor-frontend-visual-e-calendario.md`). Criar a pasta `docs/pr/` se não existir.
- **Apresentar a descrição ao usuário** (não criar a PR automaticamente).

### 5. Criar a PR (somente se pedido)
- Usar `gh pr create --base main --title "<título>" --body "<descrição>"`.
- Retornar a URL da PR.

## Regras
- **Nunca** commitar, dar push ou criar PR sem confirmação explícita.
- Nunca force-push, `--amend` de commit falho ou pular hooks.
- Verificar o diff antes de commitar e **não** incluir segredos/credenciais.
- Manter a documentação (`docs/`, `AGENTS.md`) atualizada quando a mudança exigir.
