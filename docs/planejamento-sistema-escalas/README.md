# Planejamento — Sistema de Escalas Litúrgicas (projeto paralelo)

> **Status:** a planejar (nada implementado ainda).
> Este diretório (`docs/planejamento-sistema-escalas/`) existe só para evoluirmos o
> planejamento aqui. Ele é independente dos documentos já existentes do Canto Sacro:
> não edite os arquivos de doc atuais para tratar deste sistema. O desenvolvimento em
> si será feito **fora** deste repositório; até lá, descrevemos tudo aqui dentro.

## Objetivo

Novo sistema web para controlar as **escalas** das celebrações:

- Escala de **músicos/cantores** das várias missas de cada dia.
- Escala de **ministros** (ministros da Eucaristia / da Palavra).
- Escala de **acólitos** e **coroinhas**.
- Escala de **equipe de acolhida**.
- Outras funções/informações a definir.

## Como se relaciona com o Canto Sacro

- Ao clicar em um **dia litúrgico**, o sistema exibirá as **escalas** daquele dia
  (em vez de cantos).
- Reaproveita a **mesma lógica madura do calendário litúrgico** já existente no
  Canto Sacro — principalmente o motor único
  `server/utils/liturgical-calendar.ts` deste repositório.
- Usa a **mesma stack e padrões**: Nuxt 3 (Vue 3 + Nitro), `@nuxt/ui` +
  Tailwind, TypeScript, Prisma + SQLite, auth JWT em cookie httpOnly, convenções
  de UI/design system.
- **Visual e telas:** a discutir; nada definido ainda.

## Próximos passos

1. Planejar o sistema em sessões de discussão (modelo de dados, telas, fluxos).
2. Consolidar o plano neste diretório.
3. Gerar o novo projeto em paralelo, reaproveitando o que fizer sentido do Canto
   Sacro (motor litúrgico, padrões, design system).

## Fora de escopo agora

- Não decidir layout/telas ainda.
- Não iniciar implementação.
- Não misturar este planejamento nos arquivos de documentação já existentes do
  Canto Sacro; todo o conteúdo fica neste diretório.
