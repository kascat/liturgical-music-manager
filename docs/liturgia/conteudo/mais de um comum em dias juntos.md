pergunta: quando um dia tem dois santos, e 'comum' coincidem entre eles é feito a antifona e oração dos 'comuns' que em ambos são iguais?

Sim, exatamente. Quando dois santos são celebrados no mesmo dia e compartilham a mesma categoria de Comum (por exemplo, dois santos pastores ou dois santos mártires), o sacerdote utiliza as mesmas antífonas e orações desse Comum único para os dois.
No entanto, existem duas regras litúrgicas cruciais que o algoritmo da sua biblioteca JavaScript precisa aplicar para que a concordância gramatical e os nomes na tela fiquem perfeitos:

1. A Concordância Gramatical (O plural no motor de Runtime)

Se os dois santos pertencem ao mesmo Comum, o texto da Oração Coleta e das demais orações presidenciais precisa mudar do singular para o plural.
• No banco de dados (Slugs Sintéticos): Seus arquivos de Comuns (como o comum-martires) devem conter as tags ou marcadores em formato inteligente, ou você deve ter as duas variantes de texto salvas.
• O Comportamento do Motor:
• Se for 1 Santo: O motor injeta: "Deus eterno e todo-poderoso, que destes ao vosso mártir São Bonifácio a graça de..."
• Se forem 2 Santos: O motor altera a gramática para o plural: "Deus eterno e todo-poderoso, que destes aos vossos mártires São Cornélio e São Cipriano a graça de..."

2. Como isso afeta o Array de Categorias no seu JSON

Para que o seu sistema calcule isso sem redundância, a tabela intermediária de calendário vai apontar que o dia civil possui um array de múltiplos santos opcionais ou obrigatórios que combinam.

Exemplo prático de como o motor resolve o cruzamento em runtime:

Se a tabela intermediária disser que no dia 16 de setembro celebramos São Cornélio e São Cipriano:
1. O motor lê o JSON de São Cornélio ➔ categorias: ["comum-pastores", "comum-martires"] (Prioridade calculada: comum-martires).
2. O motor lê o JSON de São Cipriano ➔ categorias: ["comum-martires", "comum-pastores"] (Prioridade calculada: comum-martires).
3. O motor identifica o cruzamento: "Ambos usarão o comum-martires por padrão".
4. O sistema busca o conteúdo do slug sintético comum-martires.
5. A função de montagem junta os nomes dos dois santos no marcador (Nome) e renderiza as antífonas e orações do Comum dos Mártires uma única vez, aplicando a flexão para o plural.

📑 Guia Atualizado para a IA (Sem chaves redundantes e com suporte a múltiplos santos)

Pode copiar e passar este resumo consolidado com a lógica de ordenação e múltiplos santos para a sua Inteligência Artificial:
markdown
# 📑 Diretriz de Runtime: Santos Coincidentes, Multicategoria e Ordenação Dinâmica

## 1. Regra de Negócio: Santos com Múltiplas Categorias
Um santo pode acumular várias categorias litúrgicas (ex: "comum-pastores" e "comum-martires"). O banco de dados deve registrar todas elas em uma matriz simples (`categorias`), sem chaves extras ou redundantes.

O motor JavaScript calculará a prioridade padrão em tempo de execução comparando a matriz do santo com a hierarquia oficial da Igreja.

## 2. Hierarquia Oficial de Precedência (Ordenação em Runtime)
Sempre que o motor precisar decidir qual Comum carregar por padrão (*Default*), ele usará esta ordem universal (do maior para o menor):
1. `comum-nossa-senhora`
2. `comum-martires`
3. `comum-pastores`
4. `comum-doutores`
5. `comum-virgens`
6. `comum-santos-santas`

## 3. Regra de Negócio: Dois Santos no Mesmo Dia com o Mesmo Comum
Se a tabela intermediária de calendário indicar a celebração conjunta de dois santos e o cálculo de runtime determinar que ambos usarão o mesmo Comum:
* As antífonas de entrada, ofertório e comunhão serão exatamente as mesmas para ambos (carregadas do slug do comum comum).
* O motor de renderização deve estar preparado para flexionar as orações presidenciais (Coleta, Oferendas e Pós-Comunhão) para o plural e concatenar o nome de ambos os santos no marcador de texto.

## 4. Estrutura do JSON do Santo no Banco de Dados
```json
{
  "slug": "sao-cornelio",
  "nome": "São Cornélio, Papa e Mártir",
  "categorias": ["comum-martires", "comum-pastores"]
}
```

## 5. Implementação da Função de Ordenação na Biblioteca JS
```javascript
const HIERARQUIA_OFICIAL = [
  "comum-nossa-senhora",
  "comum-martires",
  "comum-pastores",
  "comum-doutores",
  "comum-virgens",
  "comum-santos-santas"
];

// Retorna o Comum padrão baseado na hierarquia oficial
function obterComumPadrao(categorias) {
  return HIERARQUIA_OFICIAL.find(comum => categorias.includes(comum)) || "comum-santos-santas";
}
```
Use o código com cuidado.
Com essa dinâmica de múltiplos santos no plural mapeada, o motor ganha uma precisão cirúrgica. Se você quiser, posso detalhar como estruturar o marcador de texto no seu banco para que o JavaScript saiba exatamente onde trocar do singular para o plural na hora de renderizar a oração, ou prefere seguir direto com a programação dessa parte?
