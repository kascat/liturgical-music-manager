### Mensagem do usuário:

vou detalhar mais o que eu espero, eu já conheço algumas regras, mas quero todas especificadas de forma simples e clara, no que diz respeito de como é definido as leituras de um dia qualquer do ano, segue o exemplo de algumas regras que conheço: nos dias de semana do tempo comum nas ferias normais que não tem nenhuma memória, a primeira leitura e salmo são escolhidos de acordo com ano par ou impar, então por exemplo da 2ª feira da 10ª semana do tempo comum no ano par é uma leitura + salmo, no ano impar é outra, o evangelho e versiculo de aclamação nos dias de semana são sempre os mesmos para cada ano; No domingo o evangelho é por ano A, B e C; Quando tem uma memória no dia de semana que tem liturgia propria e antifonas, elas tem prioridade sobre a feria comum. Esses foram algumas regras que conheço mas não sei todas, para cada leitura, domingos, outros tempos liturgicos se tem outras regras, dias antes do Natal se é fixo todo ano, etc. gostaria de todas as regras. Para entender todas, de como escolhe cada leitura ou liturgia no geral e com isso além de saber as regras para aplicar em um sistema, saber como é encontrado no lecionario dominical, ferial e dias especiais etc

### Resposta:

Para criar a lógica desse sistema e compreender a estrutura dos Lecionários, precisamos mapear as regras universais de seleção de leituras. O sistema litúrgico da Igreja Católica funciona essencialmente como uma árvore de decisão baseada em dois calendários: o Calendário Móvel (baseado na Páscoa e no Natal) e o Calendário Fixo (datas do ano civil, de 1 de janeiro a 31 de dezembro).
Abaixo estão todas as regras estruturadas para o seu sistema:
------------------------------
## 1. A Organização dos Livros (Lecionários)
Para saber onde encontrar cada texto, você precisa programar o sistema com base em quatro livros principais:

* Lecionário I (Dominical / ABC): Usado em todos os Domingos do ano e em Solenidades (mesmo que caiam em dias de semana).
* Lecionário II (Semanal / Ferial): Usado nos dias de semana (segunda a sábado). Ele é subdividido em:
* Tempo Comum: Onde se aplica a regra do Ano Par e Ano Ímpar para a 1ª Leitura.
   * Tempos Fortes (Advento, Natal, Quaresma, Páscoa): Onde as leituras são fixas para aquele dia da semana, independentemente do ano civil.
* Lecionário III (Santoral): Contém as leituras próprias para as festas e memórias dos Santos (organizado por data fixa: ex: 13 de junho, 4 de outubro).
* Lecionário IV (Para Outras Celebrações): Contém leituras para sacramentos (Casamentos, Batizados), missas votivas e necessidades diversas.

------------------------------
## 2. Regras de Seleção por Tempo Litúrgico## A. Domingos e Solenidades: O Ciclo dos Anos A, B e C

* Regra do Ano Litúrgico: O ano litúrgico começa sempre no 1º Domingo do Advento (final de novembro).
* Cálculo Matemática para o Sistema: Divida o ano civil em que o ciclo termina por 3.
* Se o resto for 1 $\rightarrow$ Ano A (O Evangelho base é São Mateus).
   * Se o resto for 2 $\rightarrow$ Ano B (O Evangelho base é São Marcos + João 6).
   * Se o resto for 0 $\rightarrow$ Ano C (O Evangelho base é São Lucas).
   * Nota: O Evangelho de São João é reservado para o Tempo Pascal, grandes solenidades e domingos específicos do Ano B.
* O Conjunto da Palavra: O Domingo sempre tem 3 leituras + Salmo. A 1ª Leitura (Antigo Testamento) é escolhida para combinar perfeitamente com o tema do Evangelho do dia. A 2ª Leitura (Epístolas) segue uma leitura contínua de um livro bíblico, sem necessariamente combinar com o Evangelho.

## B. Dias de Semana do Tempo Comum (Férias)
Como você bem pontuou, os dias de semana do Tempo Comum possuem regras duplas:

* 1ª Leitura e Salmo: Seguem o ciclo bienal.
* Anos Ímpares (I): Leituras específicas.
   * Anos Pares (II): Leituras específicas.
* Evangelho e Aclamação: São idênticos todos os anos. Eles seguem uma leitura contínua: primeiro São Marcos (semanas 1 a 9), depois São Mateus (semanas 10 a 21) e por fim São Lucas (semanas 22 a 34).

## C. Dias de Semana nos Tempos Fortes (Quaresma e Páscoa)

* Regra de Ouro: Nesses tempos, não existe Ano Par ou Ímpar.
* As leituras, salmos e evangelhos são fixos para aquela determinada semana e dia (ex: Terça-feira da 3ª Semana da Quaresma terá sempre as mesmas leituras em qualquer ano do mundo). Elas foram selecionadas a dedo para a preparação penitencial ou celebração da Ressurreição.

## D. Períodos Fixos Especiais (Antes e Depois do Natal)
O Natal possui um sistema de transição muito rigoroso baseado em datas fixas do mês:

* Advento Maior (17 a 24 de Dezembro): A partir do dia 17 de dezembro, as semanas do Advento são interrompidas. O sistema deve puxar leituras baseadas estritamente na data do mês (Leituras próprias para o dia 17, dia 18, etc.), focando nas profecias imediatas do nascimento de Jesus.
* Oitava de Natal (26 de Dezembro a 1 de Janeiro): Leituras totalmente fixas baseadas no dia do mês civil para celebrar os desdobramentos do Natal.
* Pós-Epifania (Até o Batismo do Senhor): Leituras focadas nas manifestações de Jesus, também indexadas por datas fixas ou semanas específicas do tempo do Natal.

------------------------------
## 3. A Lógica de Precedência: Quando o Santoral Cruza com a Féria
Esta é a parte mais importante para a lógica de programação do seu sistema. Todo dia do ano civil tem um "Santo do Dia" (Calendário Santoral) que pode bater com um dia da semana corrente (Calendário Temporal).
Quando ocorre uma Memória ou Festa em um dia de semana, as leituras são escolhidas de acordo com o grau de importância da celebração:

   1. Se for uma Solenidade ou Festa do Santo: Para tudo. O sistema deve ignorar o lecionário semanal e buscar todas as leituras próprias no Lecionário I ou III (ex: Festa de São Pedro e São Paulo).
   2. Se for uma Memória Obrigatória ou Facultativa:
   * O Evangelho: Quase nunca muda. Mantém-se o Evangelho da féria (do dia de semana comum) para não quebrar a leitura contínua da Bíblia.
      * A 1ª Leitura e Salmo: A regra geral diz que se mantém a leitura da féria (ano par/ímpar). Porém, se o Santo tiver uma leitura Própria indicada no Lecionário III (porque aquele texto fala especificamente da vida ou martírio dele), essa leitura do Santo ganha prioridade e substitui a leitura do dia de semana.
      * Antífonas e Orações: As orações da Missa (Coleta, Sobre as Oferendas, Pós-Comunhão) e as Antífonas pertencem sempre ao Santo do dia, substituindo as da féria comum.

## Resumo do Algoritmo Litúrgico para o seu Sistema:

   1. Checar o dia: É Domingo ou Solenidade?
   * Sim: Aplica regra ABC $\rightarrow$ Busca no Lecionário I.
   2. Se for dia de semana: Qual é o Tempo Litúrgico?
   * Advento (17 a 24/12) ou Oitava de Natal: Busca por data fixa do mês.
      * Quaresma / Páscoa / Advento Inicial: Busca fixada pela semana do tempo (independe de ano par/ímpar).
      * Tempo Comum: Verifica se o ano civil é par ou ímpar para a 1ª leitura $\rightarrow$ Busca no Lecionário II.
   3. Houve concorrência com Santo? Se o dia tiver uma memória com leituras próprias textuais, substitui-se a 1ª leitura da féria pela do Santo (Lecionário III).

Para deixar essa lógica de código impecável, você gostaria de ver um exemplo prático de como o sistema deve resolver o conflito caso uma grande Solenidade (como a Anunciação do Senhor) caia exatamente na Semana Santa?

