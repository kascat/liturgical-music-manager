O fato de a Igreja escolher um Comum principal por prioridade não anula os outros títulos do santo. Na verdade, a Instrução Geral do Missal Romano (IGMR n. 316) deixa claro que o sacerdote tem a liberdade pastoral de variar e escolher textos dos outros Comuns do santo para se adequar melhor à assembleia (por exemplo, focar no fato de o santo ser um "Educador" em uma missa com crianças, mesmo ele sendo "Pastor").
Salvar todas as categorias no banco em um array e usar a hierarquia oficial para definir a prioridade padrão (Default) é a decisão de engenharia mais brilhante e flexível para a sua biblioteca.
Aqui está o texto técnico breve para você passar para a sua Inteligência Artificial estruturar essa lógica:

📑 Diretriz de Modelagem: Santos Multicategoria e Hierarquia de Prioridades


1. Regra de Negócio e Flexibilidade

Um santo pode acumular múltiplas categorias litúrgicas (ex: Bispo e Mártir, Virgem e Doutora). O banco de dados deve registrar todas as categorias às quais o santo pertence em uma matriz (array). O sistema exibirá por padrão o Comum de maior prioridade, mas a biblioteca JavaScript deve permitir que a interface varie e alterne para os outros Comuns do santo se o usuário desejar.

2. A Hierarquia Oficial de Precedência (Do maior para o menor)

Quando o motor precisar decidir qual Comum carregar por padrão (Default), ele deve avaliar o array de categorias do santo e escolher o que estiver mais ao topo desta lista oficial da Igreja:
1. comum-nossa-senhora (Dignidade Mariana)
2. comum-martires (Testemunho de Sangue)
3. comum-pastores (Ministério Ordenado: Papas, Bispos, Padres, Diáconos)
4. comum-doutores (Ensinamento Teológico de impacto universal)
5. comum-virgens (Consagração de Pureza Vida Religiosa)
6. comum-santos-santas (Categoria Geral: Religiosos, Leigos, Educadores, Santos da Caridade)

3. Instrução de Modelagem para a IA (Exemplo Estrutural)

No cabeçalho do JSON do Santo, substitua o fallback de string única por uma estrutura de controle de categorias:
json
{
"slug": "sao-bonifacio",
"nome": "São Bonifácio, Bispo e Mártir",
"categorias": ["comum-martires", "comum-pastores"],
"categoria_padrao": "comum-martires" // Calculado automaticamente pelo topo da hierarquia
}
Use o código com cuidado.

Lógica do Motor JS:

O motor lerá categoria_padrao para fazer o merge inicial. Se o front-end enviar um parâmetro modificador (ex: obterLiturgiaPorData('2026-06-05', { usarComum: 'comum-pastores' })), o motor valida se o slug está dentro do array de categorias permitidas para aquele santo e reconstrói o payload com o novo fallback.
Essa estrutura atende exatamente ao comportamento de variação pastoral que você planejou para o sistema? Se o modelo estiver totalmente validado, você já tem em mãos o esqueleto completo de arquitetura para iniciar o desenvolvimento da biblioteca!

---
 Pergunta: mas precisa ter mais uma chave categoria_padrao ? não da pra pegar o primeiro do array ou calcular/ordenar na exibição? seria menos registros/chaves para salvar redundancia

Não precisa da chave categoria_padrao. Você está coberto de razão: mantê-la seria gerar uma redundância desnecessária no banco de dados e complicar o cadastro do conteúdo.
Para eliminar essa chave e deixar seu banco de dados o mais enxuto possível, você tem duas excelentes opções de desenvolvimento na sua biblioteca JavaScript:

Opção A: A Regra do "Primeiro Elemento" (Mais Simples)

Você estabelece uma regra estrita de cadastro: o array de categorias já deve ser salvo no banco em ordem de prioridade.
• Como o código lê: O motor simplesmente assume que o índice zero (categorias[0]) é o padrão.
• Exemplo no JSON: "categorias": ["comum-martires", "comum-pastores"] (O motor pega comum-martires automaticamente por ser o primeiro).

Opção B: Ordenação Dinâmica em Runtime (Mais Segura)

A biblioteca JavaScript guarda uma matriz fixa com a hierarquia oficial e, na hora de exibir, o próprio código ordena o array do santo em milissegundos. É a opção mais segura porque evita erros se alguém cadastrar o array fora de ordem no banco.

Exemplo em JavaScript de como o seu motor resolveria isso:

javascript
// 1. Matriz fixa global de prioridades dentro da sua biblioteca JS
const HIERARQUIA_COMUNS = [
"comum-nossa-senhora",
"comum-martires",
"comum-pastores",
"comum-doutores",
"comum-virgens",
"comum-santos-santas"
];

// 2. A função do motor que descobre o padrão sem precisar da chave no banco
function obterComumPadrao(categoriasDoSanto) {
// Retorna a categoria do santo que aparece primeiro na lista de prioridades universal
return HIERARQUIA_COMUNS.find(comum => categoriasDoSanto.includes(comum));
}

// Exemplo de uso:
const categoriasDoSanto = ["comum-pastores", "comum-martires"]; // salvo fora de ordem no BD
const comumPadrao = obterComumPadrao(categoriasDoSanto);

console.log(comumPadrao); // Retorna "comum-martires" (calculado em tempo de execução!)
Use o código com cuidado.

O JSON Perfeito para o Santo:

Com isso, o cabeçalho do seu cadastro de santos fica o mais limpo e livre de redundâncias possível:
json
{
"slug": "sao-bonifacio",
"nome": "São Bonifácio, Bispo e Mártir",
"categorias": ["comum-martires", "comum-pastores"]
}
Use o código com cuidado.
Essa abordagem é excelente. Ela economiza espaço em milhares de registros de santos e delega para a inteligência do código JavaScript a tarefa de calcular o padrão, mantendo a flexibilidade de permitir que a interface mude para as outras opções do array quando necessário.

