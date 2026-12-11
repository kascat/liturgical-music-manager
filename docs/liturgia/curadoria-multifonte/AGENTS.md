# AGENTS.md — Curadoria multifonte da liturgia (pasta portátil)

> **Esta pasta é autossuficiente.** Foi feita para ser copiada sozinha para outro computador. A IA
> não deve procurar `data/`, `docs/`, `scripts/`, banco, `node_modules` ou o restante do sistema fora
> daqui. Todos os caminhos são relativos à raiz desta pasta.

## Se o dono disser “pode iniciar importação da liturgia”

1. Leia **inteiro** [`COMECE-AQUI.md`](COMECE-AQUI.md), [`PROMPT-INICIAL.md`](PROMPT-INICIAL.md) e [`ORQUESTRACAO-EXTRACAO.md`](ORQUESTRACAO-EXTRACAO.md).
2. Siga a ordem de leitura e o primeiro lote indicados neles.
3. Trabalhe por `slug`, um de cada vez, em lotes de 10–30.
4. **A decisão de cada item é da IA**, com leitura das fontes, cruzamento e evidência. **Nenhum
   script/regra fixa decide** associação, dimensão, Comum, movimentação, lacuna ou conflito.
   Scripts só apoiam mecanicamente (coleta, inventário, validação, relatórios).
5. **Não altere o banco** nesta fase. A importação para o banco é separada
   ([`IMPORTACAO.md`](IMPORTACAO.md) + [`MAPA-IMPORTACAO.md`](MAPA-IMPORTACAO.md)) e só quando o dono
   pedir explicitamente.
6. **Não faça commit** sem o dono pedir.
7. Atualize `dados/dias/`, `dados/comuns/`, `dados/inventario/correcoes.csv`, `PENDENCIAS.md` e
   `ESTADO.md`; valide com `CONTROLE-QUALIDADE.md`.

## Regra de busca e desambiguação (obrigatória)

1. **PT primeiro**; se faltar, buscar nas **outras fontes mapeadas**; se nenhuma tiver, registrar em
   `faltantes`/`PENDENCIAS.md` (com fontes/datas consultadas) — **não inventar**.
2. **Data civil com mais de um dia litúrgico**: identificar o **dia-título** e os coexistentes e
   **separar** o que é de cada dia (leituras, salmo, aclamação, evangelho, antífonas, orações,
   Comum/ad libitum). Não atribuir tudo ao dia-título.
3. **Cruzar com outras datas/anos do mesmo `slug`** (`ocorrencias-por-slug.csv`): o que se repete é
   estável/ferial/próprio; o que só aparece em certos anos/ciclos é próprio/variante; o que aparece em
   anos sem o santo é ferial. Isso revela de quem é cada texto (santo fixo, féria, domingo,
   solenidade móvel).
4. **Decidir com evidência**; mover o que for de outro dia; registrar `historico`/`correcoes.csv`/
   `PENDENCIAS.md`. Lacuna só depois de esgotar as fontes.
5. **A IA decide**; nenhum script decide associação, dimensão, movimento, lacuna ou conflito.

## Se o dono disser “pode iniciar importação dos cantos”

1. Leia `cantos/PROMPT-CANTOS.md`, `cantos/PROCESSO-CANTOS.md` e `cantos/FONTES-CANTOS.md`.
2. A fonte inicial é o **Hinário Católico** (`fontes/hinario-catolico.md`).
3. Catálogo e associações são **decididos pela IA**; não use script para associar.
4. Cantos **não substituem** antífonas/leituras oficiais e **não** vão para o banco nesta fase.

## Fontes

- **PT é a base** (`dados/fontes/pocketterco/html/`, local, até 2026-12-12). Para datas
  atuais/novas ainda não coletadas, busque atualizado no site, **salve o HTML localmente** e
  atualize o manifesto antes de extrair.
- **CDML** (antífonas/orações/Comuns), **Gradual** (Gradual/melodia), **Paulus** (leituras/
  formulários) e **Hoje é dia** (conferência) confirmam/preenchem.
- **GCatholic** é só calendário/precedência.
- Se não houver internet, use o PT local e registre as fontes online como indisponíveis; **não
  invente**.

## O que evitar

- `sistema/` é um **snapshot de consulta**, não um projeto executável. Não rode os scripts dele.
- Não edite o canônico antigo do projeto, o banco ou os datasets do extrator antigo.
- Não apague conteúdo: mova com registro.
- Não use `null`; use `""`, `[]` ou `0`.
