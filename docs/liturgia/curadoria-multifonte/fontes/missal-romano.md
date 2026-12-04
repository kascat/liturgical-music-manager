# Fonte — Missal Romano (Brasil, 2023) — pt-BR

> **id:** `missal-romano` · **tipo:** livro litúrgico oficial (PDF) · **idioma:** pt-BR (CNBB)
> **Status:** ✅ **fonte local de verdade** para o que o Missal contém (antífonas de
> entrada/comunhão, coletas, sobre as oferendas, depois da comunhão, Comuns, rubricas e
> precedência). **Não** contém as leituras bíblicas.
> **Arquivos locais (gitignored):** PDF em
> `dados/fontes/missal-romano/bruto/Missal Romano (Brasil) 2023.pdf`; texto extraído em
> `dados/fontes/missal-romano/texto/Missal Romano (Brasil) 2023.layout.txt`.
> **README local:** [`dados/fontes/missal-romano/README.md`](../dados/fontes/missal-romano/README.md).

## 1. Identificação e acesso

- **Obra:** *Missal Romano* — tradução portuguesa da 3ª edição típica, CNBB, 2023.
- **Páginas:** 1270 (PDF com texto selecionável; não é scan).
- **Extração:** `pdftotext -layout` (ver README local). Rápida (~4 s), 2,2 MB de texto.
- **Licença:** © CNBB / Libreria Editrice Vaticana. **Uso interno**; PDF e texto **não**
  sobem no git (ver `.gitignore`).
- **Como consultar:** buscar pelo nome do dia/santo ou pelo título do Comum no `.txt` e abrir
  a faixa de linhas. Ex.:
  ```bash
  grep -niE "João Damasceno|São Nicolau|Comum dos Pastores" \
    "docs/liturgia/curadoria-multifonte/dados/fontes/missal-romano/texto/Missal Romano (Brasil) 2023.layout.txt"
  ```

## 2. Regra de uso (decisão do dono, 2026-11-28)

1. **Verdade para tudo o que o Missal possui.** Ao conferir/importar liturgia, o texto do
   Missal **prevalece** sobre paráfrases e sobre outras fontes.
2. **Leituras bíblicas não estão no Missal.** Continuam no Pocket Terço (pt-BR) e, quando
   faltarem, no Lecionário pt-PT (provisório, marcado).
3. **Antífona do ofertório** não existe no Missal Romano: vem do **Gradual Romano**
   (manter `variante=gradual`).
4. **Comuns** têm várias Missas; escolher a que corresponde à categoria do santo e registrar
   a escolha.
5. O Missal usa **“São N.” / “Santa N.”**; o sistema substitui **`(Nome)`/`(N.)`** em
   runtime. Normalizar ao transcrever.
6. **Flexão de gênero/número:** o Missal manda flexionar (homem↔mulher, singular↔plural).
   Decisão (2026-11-28): os **Comuns ficam com um registro** e o marcador `(Nome)`
   (o motor substitui o nome). Quando o Comum padrão for masculino e a santa for mulher,
   **cadastrar o texto flexionado no próprio dia** (aplicado a Santa Catarina e Santa
   Margarida).

## 2.1 Artefatos de OCR/scan (atenção ao transcrever)

O PDF tem texto selecionável, mas a extração contém **erros de reconhecimento** comuns:
`gue` por `que`, `1` por `|`, `ij.`/`Y/.` por `℟.`/`℣.`, `fi.éis` por `fiéis`, letras
trocadas, acentos e quebras de linha. **Ao transcrever para os JSONs, normalizar** (ex.:
`que`, `fiéis`) e **não copiar o bruto**. Conferir referências bíblicas e nomes na fonte
impressa/visualizador quando houver dúvida. Os trechos citados neste mapeamento já estão
normalizados.

## 3. Trechos normativos (transcritos)

### 3.1 Comuns — regras gerais (p. 887)

> “1. Para maior comodidade, em cada um dos Comuns, propõem-se várias Missas com todos os
> elementos, isto é, antífonas e orações. Se for oportuno, o sacerdote pode trocar entre si
> as antífonas e as orações de um mesmo Comum, escolhendo os textos que julgar mais
> convenientes do ponto de vista pastoral. Além disso, nas Missas de memórias, as orações
> Sobre as oferendas e Depois da comunhão podem ser tomadas, não só do respectivo Comum,
> como também dos dias de semana do Tempo Litúrgico correspondente.
> 2. No Comum dos mártires e no Comum dos Santos e Santas, todas as orações propostas para
> os homens podem ser usadas também para as mulheres, mudando-se o gênero.
> 3. Em todos os Comuns, os textos redigidos no singular podem sempre ser usados no plural
> para vários Santos ou Santas. Do mesmo modo, os textos no plural podem ser usados no
> singular para apenas um santo ou uma santa.
> 4. Os textos das Missas propostos para determinados tempos e circunstâncias devem ser
> usados nos respectivos tempos e circunstâncias.”

> **Consequência para o motor:** a mistura “antífonas/orações do santo + leituras da féria”
> nas memórias é prevista; e a oração **Sobre as oferendas/Depois da comunhão** pode vir do
> Comum **ou** da féria do tempo. O sistema hoje usa o Comum/próprio; é uma opção legítima.

### 3.2 Imaculada Conceição — precedência (p. 872)

> “**Esta Solenidade é sempre celebrada no dia 8 de dezembro, mesmo que este dia seja
> Domingo do Tempo do Advento.**”

> **Consequência:** quando 8/12 cai no domingo do Advento (ex.: 2024, 8/12 = 2º Domingo do
> Advento), a **Imaculada é o dia principal** — não o domingo. Registrar como pendência de
> calendário (`DiasLiturgicos.ordemDestaque` da Imaculada precisa vencer o domingo nessa data).

### 3.3 Santo André, apóstolo (30/11) — Festa

- **Antífona da entrada** (Cf. Mt 4,18-19): “Às margens do mar da Galileia, o Senhor viu dois
  irmãos: Pedro e André, e os chamou, dizendo: Vinde e segui-me, farei de vós pescadores de
  homens.”
- **Coleta:** “Senhor, Deus de poder, nós vos suplicamos humildemente que, assim como o
  apóstolo Santo André foi exímio pregador e guia da vossa Igreja, seja também, junto de vós,
  nosso constante intercessor. Por nosso Senhor Jesus Cristo, vosso Filho, que é Deus, e
  convosco vive e reina, na unidade do Espírito Santo, por todos os séculos dos séculos.”
- **Sobre as oferendas:** “Possam agradar-vos, ó Deus todo poderoso, estas oferendas que vos
  apresentamos na festa de Santo André, a fim de que, sendo aceitas por vós, se tornem para
  nós fonte de vida. Por Cristo, nosso Senhor.”
- **Antífona da comunhão** (Cf. Jo 1,41-42): “Disse André a Simão Pedro, seu irmão:
  Encontramos o Messias, isto é o Cristo. E o conduziu a Jesus.”
- **Depois da comunhão:** “Fortifique-nos, Senhor, a comunhão do vosso sacramento, para que, a
  exemplo do apóstolo Santo André, carregando a cruz de Cristo, mereçamos viver com ele na
  glória do céu. Por Cristo, nosso Senhor.”
- Prefácio dos Apóstolos; pode-se usar a Bênção Solene.

> Confere com o que está importado (`santo-andre-apostolo`); a 2ª antífona de comunhão
> (“opção 2”) não está no Missal (ver PENDENCIAS #24).

### 3.4 São Francisco Xavier (03/12) — Memória

- **Antífona da entrada** (Cf. Sl 17,50; 21,23): “Eu vos louvarei, Senhor, entre os povos, e
  anunciarei o vosso nome aos meus irmãos.”
- **Coleta:** “Ó Deus, pela pregação de São Francisco Xavier, atraístes muitos povos para vós;
  infundi em vossos fiéis o mesmo ardor na propagação da fé, e a Santa Igreja se alegre, em
  toda a terra, com numerosos filhos e filhas. Por nosso Senhor Jesus Cristo, vosso Filho,
  que é Deus, e convosco vive e reina, na unidade do Espírito Santo, por todos os séculos dos
  séculos.”
- **Sobre as oferendas:** “Recebei, Senhor, as oferendas que vos trazemos na comemoração de
  São Francisco Xavier, a quem o desejo de salvar a todos levou a terras longínquas; concedei
  que também nós, dando testemunho eficaz do Evangelho, corramos com nossos irmãos e irmãs ao
  vosso encontro. Por Cristo, nosso Senhor.”
- **Antífona da comunhão** (Mt 10,27): “O que vos digo na escuridão, dizei-o à luz do dia; o
  que escutais ao pé do ouvido, proclamai-o sobre os telhados, diz o Senhor.”
- **Depois da comunhão:** “Ó Deus, os vossos santos mistérios acendam em nós o mesmo ardor da
  caridade que inflamava São Francisco Xavier no seu zelo pela salvação de todos, para que,
  vivendo mais dignamente a nossa vocação, alcancemos com ele o prêmio prometido aos bons
  operários. Por Cristo, nosso Senhor.”

> Confere com o que está importado (`sao-francisco-xavier-presbitero`).

### 3.5 São João Damasceno (04/12) — Memória facultativa

- **Próprio:** **Coleta**.
  > “Senhor, pelas preces do presbítero São João Damasceno, concedei-nos vosso auxílio, para
  > que a verdadeira fé, por ele ensinada de modo excelente, seja sempre nossa luz e nossa
  > força. Por nosso Senhor Jesus Cristo, vosso Filho, que é Deus, e convosco vive e reina, na
  > unidade do Espírito Santo, por todos os séculos dos séculos.”
- **Restante:** Comum dos Pastores (para um pastor) **ou** Comum dos Doutores da Igreja
  (p. 868). → `categorias: ["comum-pastores","comum-doutores"]`.

### 3.6 São Nicolau (06/12) — Memória facultativa

- **Próprio:** **Coleta**.
  > “Imploramos, Senhor, a vossa misericórdia e vos suplicamos que, por intercessão do bispo
  > São Nicolau, sejamos protegidos de todos os perigos, e se abra para nós, sem obstáculos, o
  > caminho da salvação. Por nosso Senhor Jesus Cristo, vosso Filho, que é Deus, e convosco
  > vive e reina, na unidade do Espírito Santo, por todos os séculos dos séculos.”
- **Restante:** Comum dos Pastores (para um bispo), p. 869. → `categorias: ["comum-pastores"]`.

### 3.7 Santo Ambrósio (07/12) — Memória

- **Antífona da entrada** (Cf. Eclo 15,5): “No meio da Igreja o Senhor abriu os seus lábios,
  encheu-o com o espírito de sabedoria e inteligência e o revestiu com um manto de glória.”
- **Coleta:** “Ó Deus, que fizestes o bispo Santo Ambrósio doutor da fé católica e exemplo de
  fortaleza apostólica, despertai na vossa Igreja homens segundo o vosso coração, que a
  governem com firmeza e sabedoria. Por nosso Senhor Jesus Cristo, vosso Filho, que é Deus, e
  convosco vive e reina, na unidade do Espírito Santo, por todos os séculos dos séculos.”
- **Sobre as oferendas:** “Celebrando os divinos mistérios, nós vos pedimos, Senhor, que o
  Espírito Santo infunda em nós aquela luz da fé que iluminou Santo Ambrósio para difundir
  sempre a vossa glória. Por Cristo, nosso Senhor.”
- **Antífona da comunhão** (Cf. Sl 1,2-3): “Quem medita dia e noite na lei do Senhor dará seu
  fruto no devido tempo.”
- **Depois da comunhão:** “Senhor, reconfortados com a força deste sacramento, fazei-nos
  progredir de tal modo nos ensinamentos de Santo Ambrósio que, percorrendo corajosamente os
  vossos caminhos, nos preparemos para a alegria do eterno convívio. Por Cristo, nosso
  Senhor.”

### 3.8 Imaculada Conceição (08/12) — Solenidade

- **Antífona da entrada** (Is 61,10): “Exulto de alegria no Senhor e minha alma regozija-se em
  meu Deus; ele me vestiu com as vestes da salvação, envolveu-me com o manto da justiça e
  adornou-me como uma noiva com suas joias.”
- **Coleta:** “Ó Deus, pela Imaculada Conceição da Virgem Maria, preparastes para o vosso
  Filho uma digna habitação e a preservastes de toda mancha de pecado em previsão da morte
  salvadora de Cristo; concedei-nos chegar até vós purificados também de toda culpa por sua
  materna intercessão. Por nosso Senhor Jesus Cristo, vosso Filho, que é Deus, e convosco vive
  e reina, na unidade do Espírito Santo, por todos os séculos dos séculos.”
- **Sobre as oferendas:** “Senhor, dignai-vos aceitar o sacrifício de salvação que vos
  oferecemos na Solenidade da Imaculada Conceição da Bem-aventurada Virgem Maria; assim como
  proclamamos que ela, por vossa graça, foi preservada de toda mancha de pecado, sejamos
  também nós, por sua intercessão, libertos de toda a culpa. Por Cristo, nosso Senhor.”
- **Antífona da comunhão:** “Coisas gloriosas dizem de vós, ó Virgem Maria, porque de vós
  nasceu o Sol da Justiça, o Cristo, nosso Deus.”
- **Depois da comunhão:** “Senhor nosso Deus, o sacramento que recebemos cure em nós as
  feridas daquela culpa, da qual preservastes de modo singular a concepção imaculada da
  Bem-aventurada Virgem Maria. Por Cristo, nosso Senhor.”
- Diz-se o **Creio**. Prefácio do Mistério de Maria e da Igreja. Pode-se usar a Bênção Solene.

### 3.9 São João Diego (09/12) — Memória facultativa

- **Próprio:** **Coleta**.
  > “Ó Deus, por São João Diego, mostrastes o amor da Santíssima Virgem Maria para o vosso
  > povo; concedei-nos, por sua intercessão, que, seguindo os conselhos da nossa Mãe de
  > Guadalupe, possamos cumprir sempre a vossa vontade. Por nosso Senhor Jesus Cristo, vosso
  > Filho, que é Deus, e convosco vive e reina, na unidade do Espírito Santo, por todos os
  > séculos dos séculos.”
- **Restante:** Comum dos Santos (para um santo), p. 947. → `categorias: ["comum-santos-santas"]`.

## 4. Comuns — índice de páginas (para conferência)

| Comum | Página impressa | Observação |
|---|---:|---|
| Bem-aventurada Virgem Maria | 892 | várias Missas |
| Mártires | 904 | para vários mártires/um mártir/virgem mártir; T.P. tem formulário próprio |
| Pastores | 921 | papa/bispo/pastores/pastor/missionários |
| Doutores da Igreja | 936 | — |
| Virgens | 939 | — |
| Santos e Santas | 943 | santo/santa/educadores/religiosos/monjas/obras de misericórdia |

> **Atualização (2026-11-28):** os JSONs em `docs/liturgia/conteudo/comuns/` foram **refeitos**
> a partir deste Missal (antes eram paráfrases). A Missa escolhida por Comum está registrada
> em `observacao`/`fonteId`: Pastores III.B.1 (p. 927), Doutores I.1 (p. 936), Mártires B.1
> (p. 911), Virgens II.1 (p. 939), Santos I.B.1 (p. 947), Nossa Senhora 1.1 (p. 892). O
> Gradual (antífonas de ofertório e variantes graduais) não vem do Missal e foi mantido.
> Ver PENDENCIAS #29 (resolvida), #30 (Cecília), #31 (Imaculada/domingo) e #32 (gênero/número).

## 5. Decisão

- **Adotar o Missal como fonte de verdade** para antífonas/orações/rubricas/Comuns e
  precedência.
- **Leituras** seguem no PT/Lecionário.
- Manter PDF e texto **fora do git**; versionar este mapeamento + trechos (como aqui).
