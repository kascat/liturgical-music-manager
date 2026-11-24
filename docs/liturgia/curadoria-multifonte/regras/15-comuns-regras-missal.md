# Regras dos Comuns e da combinação de santos (Missal Romano)

> **Fonte:** regras gerais dos Formulários Comuns do Missal Romano, transcritas na fonte
> `cdml-musicaliturgica` (Comum dos Mártires e demais Comuns). **Confirmar sempre no Missal** antes
> de gravar; a transcrição é pastoral, não oficial.
>
> Aplicação no sistema: [`05-comuns-hierarquia.md`](05-comuns-hierarquia.md),
> [`06-comuns-multiplos-santos.md`](06-comuns-multiplos-santos.md) e
> [`04-arquitetura-conteudo.md`](04-arquitetura-conteudo.md) (Regra V).

## 1. O que é um Comum

- Cada Comum (Nossa Senhora, Mártires, Pastores, Doutores, Virgens, Santos e Santas) contém
  **várias Missas** com todos os elementos: **antífonas e orações**.
- O sacerdote pode **combinar** antífonas e orações **de um mesmo Comum**, escolhendo o que for mais
  conveniente pastoralmente. Isso significa que um santo pode ter:
  - uma antífona de entrada de uma Missa do Comum e uma coleta de outra;
  - ou uma antífona própria e o restante do Comum.
- No arquivo do dia/Comum, represente cada opção como item (`variante`, `opcao`, `uso`) e registre em
  `observacao` a combinação escolhida. Não invente uma "Missa combinada" única quando a fonte oferece
  opções.

## 2. Singular e plural

- Em **todos os Comuns**, os textos no **singular** podem ser usados no **plural** para vários
  santos; os textos no **plural** podem ser usados no **singular** para um só santo.
- Portanto, para **dois ou mais santos que compartilham o mesmo Comum**, use o Comum **uma vez**,
  com os nomes concatenados e a flexão de número adequada **em runtime** (Regra V do motor).
- O texto-base do Comum **não** deve ser reescrito no arquivo; a substituição de `(Nome)`/`(N.)` e a
  flexão de plural são feitas na montagem da saída.

## 3. Memórias e férias

- Nas **Missas de memória**, as orações **sobre as oferendas** e **depois da comunhão** podem ser
  tomadas:
  - do **próprio Comum**; ou
  - dos **dias de semana do tempo litúrgico** correspondente.
- As antífonas e a coleta seguem o celebrante (próprio do santo ou Comum).
- As **leituras** seguem o fluxo do dia (féria/lecionário), salvo leituras próprias do santo.
- Registre a escolha em `observacao`/`fonte` quando a fonte indicar a alternativa.

## 4. Tempo Pascal

- No **Tempo Pascal**, acrescenta-se **“Aleluia”** ao fim das antífonas de **entrada** e
  **comunhão**.
- Fora da Páscoa, o Aleluia é omitido (salvo se fizer parte do texto bíblico).
- No modelo, isso é a **Regra VI** (dinâmica por `contexto.tempo`/`tempo`), não uma reescrita manual
  do texto-base. Se a fonte já trouxer o texto pascal distinto (não só +Aleluia), registre
  `contexto.tempo: "pascal"`.

## 5. Dois ou mais santos no mesmo dia

1. **Mesmo Comum** (ex.: dois mártires): usar o Comum **uma vez**; concatenar os nomes no marcador
   `(Nome)`; aplicar plural em runtime.
2. **Comuns diferentes**: cada santo mantém a sua liturgia; a data pode ter mais de um dia litúrgico
   e o motor/UI mostra o dia-título e as alternativas. Para a Missa, prevalece o **maior grau/
   precedência** ou o próprio; o outro pode ser comemorado/omitido conforme as regras.
3. **Formulário próprio combinado**: se o Missal trouxer uma Missa específica para a combinação
   (por exemplo, “Missa de vários santos” ou textos próprios dos dois), capture-a como item/variante
   e registre a fonte. **Não** presuma que existe: a regra geral é Comum + plural.
4. **Leituras**: prevalece o lecionário do dia de **maior prioridade**; se um dos santos tiver
   leituras próprias, elas podem substituir as da féria conforme o grau. Não concatene leituras.
5. **Antífonas/orações**: use o Comum comum (plural) ou os próprios do dia-título; registre as
   alternativas em `opcoes_alternativas`/`observacao`.

## 6. Como registrar no JSON v3

- **Comum**: itens com `slot`, `tipo`, `ordem`, `opcao`, `variante`, `uso`; marcadores `(Nome)`/`(N.)`
  preservados.
- **Santo**: `categorias` com todos os Comuns aplicáveis (array); sem `categoria_padrao`.
- **Combinação**: se o santo usa o Comum, **não** copie o texto do Comum para o arquivo do santo;
  use `categorias` e deixe o motor resolver. Se a fonte trouxer uma variante própria para a
  combinação, registre-a no dia/Comum com `observacao`.
- **Evidência**: a regra do Missal/CDML é evidência de uso; a confirmação textual vem do Missal/PT.
