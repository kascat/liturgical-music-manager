# Fonte — Liturgia.pt (Leccionários, PDFs)

> **id:** `liturgia-pt-leccionarios` · **tipo:** site/PDFs (lecionários) · **idioma:** pt-PT
> **Status:** 🟡 **coleção completa local** (64 PDFs, ~31 MB) em `bruto/` + 3 amostras em
> `texto/`; brutos **ignorados pelo git** (regra `dados/fontes/*/bruto|texto/`). O restante dos
> PDFs ainda **não foi lido** (processar um volume por vez). **Decisão:** **fonte paralela de
> conferência** para leituras/salmo/aclimação/evangelho; **não** substitui o PT/CNBB (Brasil).
> Recorte atual da 34ª semana: [`recortes-34-semana.md`](../dados/fontes/liturgia-pt-leccionarios/recortes-34-semana.md).

## 1. Acesso

- Índice: `https://liturgia.pt/leccionarios/`
- Exemplo de PDF: `https://liturgia.pt/leccionarios/domA/1_06_A_Tcomum.pdf`
- O acesso por `curl`/`webfetch` retornou **403 (Cloudflare “Just a moment…”)**. Também tentei
  **Chrome headless 147** (com UA de navegador), mas o desafio “Um momento…” persistiu. A solução foi
  baixar manualmente pelo navegador.
- **Coleção completa** (64 PDFs) já está em
  `docs/liturgia/curadoria-multifonte/dados/fontes/liturgia-pt-leccionarios/bruto/`
  (ignorada no git). Inventário por categoria/arquivo:
  `.../liturgia-pt-leccionarios/inventario.md`; índice local: `.../README.md`.
- O padrão de URL é por ciclo/tempo (`domA`, `domB`, `domC`, `1_..` a `7_..`, `Lec8_`, `Lec_VM_`).

## 2. O que é (3 amostras validadas; coleção completa recebida)

Lecionários em **PDF com texto selecionável** (não escaneados). A extração com
`pdftotext -layout` funcionou bem (sem OCR); o texto é limpo, mas traz cabeçalhos/rodapés
(`TEMPO COMUM`, `SEMANA I`, números de página) e quebras de linha que a IA deve ignorar/estruturar.

**Amostras extraídas/validadas** (o restante ainda **não foi lido**):

| Arquivo | Páginas | Cobertura observada |
|---|---|---|
| `1_06_A_Tcomum.pdf` | 116 | **Domingos do Tempo Comum, ano A**: Domingo II a XXXIII + **Cristo Rei**; 1ª/2ª leitura, salmo, **ALELUIA** (aclamação) e evangelho; formas **longa/breve** em alguns evangelhos/leituras. Não inclui Batismo do Senhor, Advento/Natal, Quaresma/Páscoa (outros volumes). |
| `6_01_sem1-9.pdf` | 183 | **Férias do Tempo Comum, ano par (ferial II), Semanas I–IX**, segunda a sábado; 1ª leitura, salmo, aclamação (ALELUIA) e evangelho; sem 2ª leitura (próprio da féria). |
| `7_01_Jan.pdf` | 21 | **Santoral de janeiro**: dias com textos próprios (ex.: 1, 2, 3, 7, 10, 13, 17, 20, 21, 22, 24, 25, 26, 27, 28, 31); vários dias só remetem a Comum/Próprio (páginas de outros volumes). 18 leituras I, 16 salmos, 16 evangelhos. |

O texto extraído **das 3 amostras** está em
`dados/fontes/liturgia-pt-leccionarios/texto/*.layout.txt` (ignorado pelo git, presente na pasta),
o manifesto das amostras em `manifesto.csv` e a estrutura em
`dados/fontes/liturgia-pt-leccionarios/estrutura.md`.

**Coleção completa (não lida):** 64 PDFs em `bruto/`, cobrindo Preliminares, Dominical A/B/C,
Ferial (Advento/Natal/Quaresma/Páscoa), Ferial Anos Ímpares/Pares, Santoral (meses e Comuns),
Missas rituais/votivas/defuntos/diversas e Virgem Santa Maria. Ver
`dados/fontes/liturgia-pt-leccionarios/inventario.md`. **Não carregar tudo de uma vez**; processar
por volume.

**O que fornece bem:** leituras, salmo (refrão/estrofes), **aclamação (ALELUIA)**, evangelho,
referências, formas longa/breve; bom para **conferência de estrutura/referências**.
**O que não fornece:** antífonas/orações do Missal; 2ª leitura nas férias (não existe); santoral
completo (muitos dias só remetem a Comum/Próprio); calendário brasileiro.

> **pt-PT × pt-BR:** o texto é de **Portugal** e **difere** da tradução CNBB/Brasil (ex.: Is 49 no
> 2º Domingo do TC: “Disse-me o Senhor… / Vou fazer de ti…” × “O Senhor me disse… / Farei de ti…”).
> Portanto: **conferência/estrutura**, não substituição cega do texto do PT/CNBB.

## 3. Riscos e limitações (importante)

1. **pt-PT × pt-BR (CNBB)**: é uma tradução/edição **portuguesa**; o texto pode diferir do Brasil.
   Usar como **conferência/complemento**, não como texto canônico brasileiro.
2. **Calendário**: as datas/celebrações de Portugal podem não coincidir com o Brasil (transferências,
   santos, precedência). Cruzar com o dataset/GCatholic.
3. **PDF**: pode ter colunas, cabeçalhos/rodapés, notas, números de versículo, hifenização e quebras
   de linha. **Não** copiar o texto bruto sem revisão; a IA deve ler e estruturar.
4. **Cloudflare**: bloqueia coleta automática; exige navegador/manual.
5. **Licença**: textos de lecionário podem ter direitos; verificar antes de armazenar no sistema.

## 4. Como validar antes de usar

1. Abrir o índice e o PDF de exemplo **no navegador**; baixar o PDF.
2. Testar extração:
   ```bash
   pdftotext -layout sample.pdf -      # preserva colunas/espaços
   pdftotext -raw sample.pdf -         # texto bruto
   ```
3. Confirmar que é **texto selecionável** (não escaneado). Se for imagem, exigirá OCR (pior).
4. Comparar o texto extraído com o PT/CNBB (mesma celebração/leitura):
   - referência bíblica;
   - texto integral;
   - salmo (refrão + estrofes);
   - aclamação (refrão + versículo);
   - evangelho.
5. Verificar se há **diferenças de tradução** sistemáticas (pt-PT) e decidir o uso:
   - **conferência/estrutura** (provável);
   - **texto principal** (só se a tradução for aceita pelo dono; hoje o PT/CNBB é a base).
6. Só então incluir na matriz de fontes e na orquestração.

## 5. Uso proposto (se aprovada)

- **Leituras/salmo/aclimação/evangelho**: fonte paralela de conferência e preenchimento de lacunas
  (ex.: dias que o PT não cobre).
- **Estrutura**: ajuda a conferir ordem/refrão/versículos.
- **Não** usar para antífonas/orações do Missal (não é o escopo).
- **Nunca** decidir por script que o texto é igual; a IA lê e compara.

## 6. Amostra

- Índice: `https://liturgia.pt/leccionarios/`
- PDF: `https://liturgia.pt/leccionarios/domA/1_06_A_Tcomum.pdf`
- Acesso: manual (Cloudflare bloqueia automação). Coleção completa em `bruto/`; 3 amostras extraídas.

## 7. Decisão

**Usar como fonte paralela de conferência** (não como texto canônico brasileiro):

- **Extração validada** em 3 amostras (`pdftotext -layout`, texto selecionável, sem OCR); o restante
  ainda **não foi lido**.
- **Coleção completa por arquivo** (64 PDFs), mas **cobertura não validada**: Dominical A/B/C, Ferial
  (tempos fortes), Ferial Anos Ímpares/Pares, Santoral, Missas rituais/votivas/defuntos/diversas e
  Virgem Santa Maria. Processar **um volume por vez** quando for usar.
- **Uso:** conferir referências, estrutura, refrão do salmo, aclamação, evangelho e formas
  longa/breve; **preencher texto final** só com aprovação do dono (pt-PT) e registro de `fonte`/
  `observacao`. Para o texto em pt-BR, manter PT/CNBB como base.
- **Priorize celebrações universais** do calendário romano (domingos, férias, solenidades gerais).
  Para datas/transferências específicas do Brasil, confira o calendário/dataset antes; a data de
  Portugal pode não coincidir.
- **Licença:** textos de lecionário podem ter direitos; manter PDFs/texto em `bruto/`/`texto/`
  (gitignored) e não redistribuir.

Ver `PENDENCIAS.md` (#33) e `ORQUESTRACAO-EXTRACAO.md` §2.
