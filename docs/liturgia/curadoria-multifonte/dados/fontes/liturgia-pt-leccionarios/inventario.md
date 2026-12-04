# Inventário — Liturgia.pt (Leccionários)

> **Coleção completa recebida em 2026-11-09** e agora **presente no projeto** em `bruto/`:
> **64 PDFs** (~31 MB), além do `README.md`. Os brutos são **ignorados pelo git**; os manifests/
> docs são versionados. **Não mover para fora do projeto.**
>
> **NÃO LIDOS / NÃO EXTRAÍDOS** ainda (para não estourar contexto). Foram extraídas/validadas apenas
> **3 amostras** (`1_06_A_Tcomum`, `6_01_sem1-9`, `7_01_Jan`) — ver `texto/`, `manifesto.csv` e
> `estrutura.md`.
>
> **Idioma: pt-PT (Portugal), NÃO pt-BR/CNBB.** Usar como **conferência/estrutura**; para o texto
> final em português do Brasil, manter PT/CNBB como base. Para datas/transferências específicas do
> Brasil, conferir o calendário; priorizar celebrações universais.
>
> **Licença:** textos de lecionário podem ter direitos; PDFs/texto ficam em `bruto/`/`texto/`
> (gitignored) e não devem ser redistribuídos.

## Categorias e arquivos

| Categoria | Arquivos |
|---|---|
| Preliminares | `Lec_preliminares.pdf` |
| Dominical — Ano A | `1_01_A_Advento.pdf`, `1_02_A_Natal.pdf`, `1_03_A_Quaresma.pdf`, `1_04_A_Triduo.pdf`, `1_05_A_Pascoa.pdf`, `1_06_A_Tcomum.pdf`, `1_07_A_Solenidades.pdf` |
| Dominical — Ano B | `2_01_B_Advento.pdf`, `2_02_B_Natal.pdf`, `2_03_B_Quaresma.pdf`, `2_04_B_Triduo.pdf`, `2_05_B_Pascoa.pdf`, `2_06_B_Tcomum.pdf`, `2_07_B_Solenidades.pdf` |
| Dominical — Ano C | `3_01_C_Advento.pdf`, `3_02_C_Natal.pdf`, `3_03_C_Quaresma.pdf`, `3_04_C_Triduo.pdf`, `3_05_C_Pascoa.pdf`, `3_06_C_Tcomum.pdf`, `3_07_C_Solenidades.pdf` |
| Ferial — Advento/Natal/Quaresma/Páscoa | `4_01_Advento.pdf`, `4_02_Natal.pdf`, `4_03_Quaresma.pdf`, `4_04_Pascoa.pdf` |
| Ferial — Anos Ímpares | `5_01_sem1-9.pdf`, `5_02_sem10-19.pdf`, `5_03_sem20-29.pdf`, `5_04_sem30-34.pdf`, `5_05_TextosComuns.pdf` |
| Ferial — Anos Pares | `6_01_sem1-9.pdf`, `6_02_sem10-19.pdf`, `6_03_sem20-29.pdf`, `6_04_sem30-34.pdf` |
| Santoral — meses | `7_01_Jan.pdf`, `7_02_Fev.pdf`, `7_03_Mar.pdf`, `7_04_Abr.pdf`, `7_05_Mai.pdf`, `7_06_Jun.pdf`, `7_07_Jul.pdf`, `7_08_Ago.pdf`, `7_09_Set.pdf`, `7_10_Out.pdf`, `7_11_Nov.pdf`, `7_12_Dez.pdf` |
| Santoral — Comuns | `7_13_DedicaIgreja.pdf`, `7_14_NossaSenhora.pdf`, `7_15_Martires.pdf`, `7_16_Pastores.pdf`, `7_17_Doutores.pdf`, `7_18_Virgens.pdf`, `7_19_Santos.pdf` |
| Missas rituais/votivas/defuntos/diversas | `Lec8_MissasDefuntos.pdf`, `Lec8_MissasDivCircunstancias.pdf`, `Lec8_MissasRituais.pdf`, `Lec8_MissasVotivas.pdf` |
| Virgem Santa Maria | `Lec_VM_Advento.pdf`, `Lec_VM_Apendice.pdf`, `Lec_VM_Natal.pdf`, `Lec_VM_Pascal.pdf`, `Lec_VM_Quaresma.pdf`, `Lec_VM_TempoComum.pdf` |

**Total:** 64 PDFs.

## Como processar (quando for a hora)

- **Não carregar a coleção inteira.** Processar **um volume por vez** (ex.: Dominical A, depois B,
  etc.) e só o recorte necessário.
- Para cada volume: usar `pdftotext -layout` (já validado em 3 amostras), remover cabeçalhos/rodapés,
  e a IA lê/estrutura os blocos (`LEITURA I`, `SALMO RESPONSORIAL`, `ALELUIA`, `EVANGELHO`,
  `LEITURA II`).
- **pt-PT**: conferir referências/estrutura; para texto final em pt-BR, usar PT/CNBB e registrar
  divergências.
- Sanções: não redistribuir PDFs/texto; manter em `bruto/`/`texto/` (gitignored).
