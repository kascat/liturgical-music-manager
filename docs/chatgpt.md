# Canto Sacro - Documentação Geral do Projeto

Versão: Atual

===============================================================================
VISÃO GERAL
===============================================================================

O Canto Sacro é um sistema web voltado para liturgia católica, permitindo
consulta de cantos, organização de celebrações, exibição do calendário
litúrgico e sugestões automáticas de cantos conforme o dia litúrgico.

O sistema foi desenvolvido para funcionar como aplicação web e também como
PWA (Progressive Web App), permitindo utilização em dispositivos móveis.

O principal objetivo do projeto é centralizar todo o conhecimento litúrgico
necessário para que o sistema determine automaticamente o dia litúrgico,
apresente os cantos corretos e facilite o uso durante as celebrações.

===============================================================================
TECNOLOGIAS
===============================================================================

Frontend
- Nuxt
- Vue 3
- TypeScript

Backend
- Nitro Server
- TypeScript

Banco
- Prisma ORM
- SQLite

===============================================================================
ESTRUTURA GERAL
===============================================================================

O projeto é dividido entre:

- Frontend
- API
- Banco de dados
- Motor de cálculo litúrgico

Toda a lógica litúrgica deve permanecer centralizada em um único arquivo para
evitar regras duplicadas.

Arquivo principal:

server/utils/liturgical-calendar.ts

Este arquivo é considerado a fonte oficial de todas as regras do calendário.

As rotas apenas consomem seus métodos.

===============================================================================
CALENDÁRIO LITÚRGICO
===============================================================================

O calendário é totalmente calculado por algoritmo.

Não existem datas fixas gravadas para os anos.

O sistema calcula automaticamente:

- Páscoa
- Advento
- Natal
- Tempo Comum
- Quaresma
- Tempo Pascal
- Ascensão
- Pentecostes
- Santíssima Trindade
- Corpus Christi
- Sagrado Coração
- Imaculado Coração
- Cristo Rei
- Epifania
- Batismo do Senhor
- Semana Santa
- Oitava da Páscoa
- demais celebrações móveis previstas para o Brasil

O objetivo é que qualquer ano possa ser calculado apenas informando o ano.

===============================================================================
TEMPOS LITÚRGICOS
===============================================================================

O sistema trabalha com cinco tempos principais:

- Advento
- Natal
- Tempo Comum
- Quaresma
- Tempo Pascal

Cada data pertence obrigatoriamente a apenas um tempo litúrgico.

===============================================================================
SEMANAS LITÚRGICAS
===============================================================================

Cada tempo possui suas próprias semanas.

Exemplos:

Advento
- 1ª até 4ª semana

Quaresma
- Cinzas
- 1ª até 5ª semana
- Semana Santa

Tempo Pascal
- Oitava da Páscoa
- semanas até Pentecostes

Tempo Comum
- semanas 1 a 34

O cálculo do Tempo Comum respeita a interrupção causada pela Quaresma e pelo
Tempo Pascal.

Após Pentecostes o Tempo Comum continua exatamente da semana onde havia parado,
não reiniciando a contagem.

===============================================================================
EPIFANIA
===============================================================================

No Brasil, a Epifania é móvel.

Ela é celebrada no domingo compreendido entre os dias 2 e 8 de janeiro.

O Batismo do Senhor também depende desta regra.

===============================================================================
REGRAS LITÚRGICAS
===============================================================================

O sistema segue as normas litúrgicas brasileiras.

As regras incluem:

- datas móveis
- datas fixas
- festas
- memórias
- solenidades
- precedência entre celebrações
- transferências de celebrações
- regras próprias do Brasil

Existe um documento oficial contendo todas essas regras que deve ser considerado
a referência principal para futuras alterações.

===============================================================================
PRECEDÊNCIA DAS CELEBRAÇÕES
===============================================================================

Quando duas celebrações coincidem, deve ser respeitada a ordem de precedência
litúrgica.

Entre as principais prioridades estão:

- Tríduo Pascal
- Solenidades do Senhor
- Domingos do Advento
- Domingos da Quaresma
- Domingos da Páscoa
- Quarta-feira de Cinzas
- Dias da Semana Santa
- Oitava da Páscoa
- Solenidades
- Festas
- Memórias obrigatórias
- Memórias facultativas

Quando previsto pelas normas litúrgicas, celebrações podem ser transferidas
para outra data.

===============================================================================
DIAS LITÚRGICOS
===============================================================================

O sistema trabalha com uma tabela de Dias Litúrgicos contendo:

- solenidades
- festas
- memórias
- memórias facultativas
- santos
- demais celebrações

Pode ser gerado automaticamente um CSV contendo todos os registros para
importação no banco de dados.

===============================================================================
CONSULTA DO DIA LITÚRGICO
===============================================================================

O sistema consegue determinar automaticamente:

- tempo litúrgico
- semana
- dia da semana
- celebração do dia
- prioridade litúrgica

Essas informações são utilizadas tanto na Home quanto na tela do dia.

===============================================================================
ARQUITETURA
===============================================================================

Toda regra de negócio relacionada ao calendário deve permanecer centralizada em
liturgical-calendar.ts.

As rotas da API devem conter apenas:

- validações
- chamadas ao motor litúrgico
- acesso ao banco
- retorno ao frontend

Nenhuma regra litúrgica deve ser duplicada nas rotas.

===============================================================================
ADMINISTRAÇÃO
===============================================================================

Rotas utilizadas exclusivamente pelo painel administrativo devem permanecer
agrupadas dentro da estrutura de rotas administrativas.

O frontend deve consumir essas rotas específicas.

===============================================================================
HOME
===============================================================================

A Home apresenta:

- dia litúrgico atual
- próximos dias importantes
- tempo litúrgico atual
- destaques do calendário

Essas informações podem ser obtidas diretamente pelo motor litúrgico ou por
dados previamente armazenados, conforme a estratégia de desempenho adotada.

===============================================================================
CANTOS
===============================================================================

Cada canto possui informações como:

- título
- letra
- cifras
- categorias
- liturgia
- observações

Os cantos podem ser associados a celebrações litúrgicas.

===============================================================================
CIFRAS
===============================================================================

O sistema interpreta cifras automaticamente através de expressões regulares.

São suportadas diversas variações de acordes, incluindo:

- maiores
- menores
- sustenidos
- bemóis
- diminutos
- aumentados
- suspensos
- add
- inversões
- tensões
- acordes entre parênteses

As cifras podem ser ocultadas para exportação.

Ao remover as cifras também deve ser removida a linha correspondente, evitando
linhas em branco na exportação.

===============================================================================
EXPORTAÇÃO
===============================================================================

Os cantos podem ser exportados em diferentes formatos.

Quando a exportação ocorre sem cifras:

- apenas as linhas contendo cifras são removidas;
- linhas vazias originais da música devem ser preservadas;
- apenas os espaços criados pela remoção das cifras devem desaparecer.

===============================================================================
PWA
===============================================================================

O sistema é compatível com Progressive Web App.

Os links internos devem preferencialmente utilizar navegação do Nuxt para evitar
abertura desnecessária de novas abas.

===============================================================================
OBJETIVO DO PROJETO
===============================================================================

O objetivo principal é possuir um sistema capaz de determinar automaticamente
todo o calendário litúrgico da Igreja Católica no Brasil, apresentar corretamente
o dia litúrgico e auxiliar na escolha e organização dos cantos para cada
celebração, mantendo toda a lógica centralizada, reutilizável e facilmente
extensível para futuras atualizações das normas litúrgicas.