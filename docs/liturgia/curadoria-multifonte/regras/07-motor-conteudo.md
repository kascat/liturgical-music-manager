📑 Especificação Técnica: Motor de Conteúdo e Arquitetura Litúrgica

Este documento define as regras de negócio, herança, cruzamento de dados e fallback para o Motor de Conteúdo Litúrgico, utilizando a abordagem de Tabela Intermediária de Calendário conectada a arquivos/tabelas de Slugs Litúrgicos por Componentes.

1. Diretrizes de Arquitetura do Banco de Dados

Para evitar a duplicação pesada de textos e garantir que o sistema seja facilmente atualizado, o banco de dados deve ser dividido em três categorias de conteúdo:
1. Slugs Temporais (tc-s24-dom, quar-s2-ter, etc.): Contêm o conteúdo específico do ciclo do tempo litúrgico (Domingos, semanas e dias feriais).
2. Slugs do Sanctorale (sao-joao-bosco-presbitero, santa-teresa-de-jesus-virgem-e-doutora-da-igreja, etc.): Contêm estritamente o que é próprio daquele santo (geralmente apenas a Oração Coleta e, raramente, alguma antífona ou leitura obrigatória).
3. Slugs dos Comuns (comum-martires, comum-pastores, comum-virgens, etc.): Arquivos independentes que contêm o acervo de orações e antífonas genéricas para cada categoria de santidade.

2. Ajustes Necessários na Estrutura dos Itens (Payload/JSON)

Para suportar a inteligência de runtime do motor, o modelo do item (JSON) deve receber as seguintes alterações estruturais:

A. Campo de Fallback nos Itens do Sanctorale (Santos)

Na raiz do JSON do Santo, ou individualmente por item, deve existir um indicador de herança para os Comuns.
• Onde adicionar: No cabeçalho do JSON do Santo (quando não tem próprio dele) ou em cada item dentro do json se itens puderem ter fontes e fallbacks diferentes.
• Propriedade: categoria_comum_fallback, comum_fallback ou somente fallback: "comum-virgens" (Exemplo).

B. Campo de Fallback Individual nos Slots de Antífonas e Orações

Alguns santos possuem Antífona de Entrada própria, mas usam a do Comum para o Ofertório. Portanto, cada objeto dentro do array de itens que estiver com o texto vazio (null) deve aceitar um redirecionamento explícito se necessário, ou o motor deve usar o fallback genérico do cabeçalho.

C. Padronização da Propriedade variante

Para fins de filtros universais em APIs, o campo variante deve aceitar estritamente os seguintes valores padronizados:
• "missal": Texto oficial do Missal Romano (rezado).
• "gradual": Antífona própria do Gradual Romano (cantado).
• "ad_libitum": Opções alternativas sugeridas pelo próprio livro (antiga "opção 2").

3. As Quatro Regras de Ouro do Motor de Runtime (Algoritmo)

Quando a tabela intermediária apontar os slugs do dia, o motor de renderização deve aplicar a lógica acumulativa (Merge com Override) seguindo estas quatro regras rígidas:

Regra I: A Herança Silenciosa das Férias (Féria ➔ Domingo)

No Tempo Comum, as férias (dias de semana) possuem apenas o slot coleta próprio. Os slots de antífonas de entrada, ofertório e comunhão estarão vazios no banco de dados.
• A Regra: Se o item avaliado for uma féria do Tempo Comum e o retorno de um slot de antífona for null, o motor deve buscar e injetar o texto do slot correspondente do Domingo da mesma semana litúrgica, mantendo as variantes (missal ou gradual) sintonizadas.

Regra II: O Fallback dos Santos para os Comuns (Santo ➔ Comum)

Quando uma Memória ou Festa de Santo for ativada (seja por precedência automática ou por escolha pastoral do usuário), o motor deve mesclar o Santo sobre a Féria do dia.
• A Regra: O motor limpa os blocos de orações presidenciais da féria e injeta os do Santo. Se o Santo possuir campos null (ex: não possui antífona de comunhão própria), o motor não deve deixar o campo em branco e não deve usar a da féria. Ele deve consultar a propriedade categoria_comum_fallback do santo, ir até o slug do Comum correspondente (ex: comum-pastores) e capturar o texto do slot em falta.

Regra III: Preservação do Fluxo Bíblico (O Leitura-Féria)

• A Regra: Ao ativar a missa de um Santo (grau de precedência de Memória), as leituras bíblicas, salmos e aclamações devem continuar sendo os da féria/dia de semana, a menos que o JSON do Santo contenha a flag explícita leituras_proprias_obrigatorias: true (casos raros como Santa Maria Madalena).

Regra IV: Gestão dos Elementos Ordinários Dinâmicos (Glória e Credo)

O Glória e o Credo mudam de presença dependendo de qual slug "venceu" o dia litúrgico na tabela intermediária.
• A Regra: O motor deve injetar o Glória se o dia litúrgico final for classificado como Domingo, Solenidade ou Festa (mesmo que caia em dia de semana). O motor deve injetar o Credo apenas se o dia litúrgico final for classificado como Domingo ou Solenidade. Em Memórias e Férias, o Glória e o Credo são omitidos por padrão.

4. Fluxo de Saída da API (Output Esperado)

O objetivo final deste motor é permitir que outras APIs ou sistemas façam uma consulta simples por data civil (ex: GET /api/liturgia/2026-10-15) e recebam um JSON totalmente mastigado e explodido, contendo os textos já processados por essas regras de herança, prontos para serem renderizados na tela do cliente sem necessidade de lógica no front-end.

