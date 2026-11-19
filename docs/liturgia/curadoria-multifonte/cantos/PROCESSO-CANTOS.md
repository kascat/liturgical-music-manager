# Processo de curadoria de cantos — por fonte e por dia

> **Objetivo:** montar um **catálogo de cantos** e **sugestões por dia litúrgico**, a partir do
> Hinário Católico e de futuras fontes, com **decisão da IA** (não script). O foco é:
> - todos os cantos, antífonas e arranjos úteis;
> - todos os links (partitura, áudio/vozes, vídeo, cifra, fonte);
> - associação a cada dia pela **liturgia e referências bíblicas**, com evidência.
>
> Complementa [`MODELO-CANTO.md`](MODELO-CANTO.md) e [`MAPEAMENTO-BANCO-CANTOS.md`](MAPEAMENTO-BANCO-CANTOS.md).

---

## 1. Princípios

1. **A IA decide** a associação. Scripts só coletam, parseiam, validam e geram relatórios.
2. **Nada de associação em massa por palavra-chave.** Leia o dia e o canto.
3. **Evidência**: referência bíblica, celebração sugerida, momento, letra, fonte/URL.
4. **Não copie conteúdo protegido** (letras/partituras) para o app sem licença; prefira metadados +
   links.
5. **Catálogo ≠ sugestão**: um canto pode existir no catálogo sem estar associado a um dia; uma
   associação deve ser justificada.
6. **Nada se perde**: remova vínculo errado, não apague o canto.
7. **Partes fixas** (Ordinário) e cantos genéricos usam `genericoTempos`/`momentos`/`semanas`, não
   `CantoDia` de um dia.
8. **`anos`** em `CantoDia` = A/B/C (vazio = todos), não ano civil.

---

## 2. Fase A — mapear e coletar a fonte

Para cada fonte (começando pelo **Hinário Católico**):

1. Mapear rotas/índices: home, índice, seções, busca, páginas de item, PDFs, áudio.
2. Identificar a **estrutura do HTML/JSON**: seletores/atributos, campos disponíveis, links.
3. Definir o que a fonte entrega:
   - título, letra, cifra, partitura, áudio/vozes, vídeo;
   - celebração sugerida, momento, tempo, referências;
   - créditos/autores;
   - seções/categorias.
4. Registrar em `FONTES-CANTOS.md` + `fontes/<id>.md` (template).
5. Coletar o bruto (HTML/JSON) e salvar em `dados/fontes/<id>/` (respeitando a licença).
6. **Não** decidir associações nessa fase.

### Hinário Católico — notas de coleta

- `indice-biblico.html` é estático, com `li.it data-f="..."`, `a.t`, `div.rf`, `div.ant-texto`,
  links `oficina.html?id=...&tune=...`, `vozes.html?c=...` e PDFs.
- Seções: `ib-entradas-oficina`, `ib-especiais`, `ib-c-*`, `ib-com-individuais`, `ib-sinotico`,
  `ib-outras`, `ib-volumes`, `ib-schola`, `ib-missa`, `ib-fixas`, `ib-discos`.
- A referência bíblica nem sempre é campo; inferir pela seção/contexto/letra e confirmar.
- **Licença**: metadados e links; não copiar partituras/letras sem autorização.

---

## 3. Fase B — extrair e classificar o canto

Para cada item:

1. **Identificar** título, fonteId/URL, tipo (antífona/canto/salmo/ordinário/arranjo/etc.).
2. **Créditos**: compositores, letristas, arranjadores.
3. **Momento** (`MOMENTOS`): Abertura, Ofertório, Comunhão, etc.
4. **Tempo(s)**: Advento, Natal, Quaresma, Páscoa, TC.
5. **Celebração sugerida**: texto do `rf`/seção (não confundir com `slug`).
6. **Referências bíblicas**: extrair/confirmar; se não houver, deixar vazio e registrar.
7. **Links**: partitura, áudio/vozes, vídeo, cifra, fonte.
8. **Conteúdo**: letra/cifra apenas se a licença permitir; senão vazio + link.
9. **Status**: `confirmado`/`revisar`/`conflito`/`faltante`.
10. Gravar no catálogo (`Canto` + `Link`) — ainda **sem** associação ao dia.

> **Antífona musical**: é uma musicalização/inculturação; registrar como `tipo: antifona_*` e
> `observacao` “sugestão musical; o texto oficial é o do Missal”. Não substituir `DiaConteudo`.

---

## 4. Fase C — associar ao dia (núcleo)

Para cada **dia litúrgico (`slug`)**:

### 4.1 Carregar o dia

- `dados/dias/<slug>.json` (conteúdo litúrgico curado).
- Ocorrências (`ocorrencias-por-slug.csv`): ciclo/ferial/`isTitulo`.
- Leituras/salmo/evangelho/aclamação, antífonas, orações, tempo, santo/Comum.
- Se o dia tem dois santos/Comum, considerar o dia-título/coexistentes e as regras de Comum.

### 4.2 Gerar candidatos (não decidir ainda)

- Cantos cuja **referência bíblica** coincide com 1ª leitura, 2ª leitura, salmo, evangelho ou
  aclamação.
- Cantos cuja **celebração sugerida** coincide com o dia-título/santo.
- Cantos do **mesmo tempo/semana** (Advento, Quaresma, TC…).
- Cantos do **mesmo Comum** (mártires, pastores, doutores, virgens, Nossa Senhora…).
- Cantos **genéricos** adequados ao momento/tempo (Ordinário, refrões, etc.).

> Candidato **não** é associação. A partir daqui, a IA lê e decide.

### 4.3 Avaliar (IA)

Para cada candidato, ler e responder:

1. **Referência bíblica**: o canto é baseado no texto que a liturgia lê hoje? (match exato/forte)
2. **Celebração**: a fonte diz que é para este dia/santo? (indício forte)
3. **Momento**: o canto é de entrada/oferenda/comunhão/ordinário? (precisa combinar)
4. **Tempo/Comum**: é do tempo/santo/Comum correto?
5. **Letra**: o texto é liturgicamente adequado (doutrina, tom, refrão, assembleia)?
6. **Ciclo**: o canto é específico de A/B/C ou vale para todos?
7. **Duplicidade/qualidade**: já existe um canto melhor/equivalente? É uma versão/arranjo?

### 4.4 Decidir e registrar

- **Associar** (`CantoDia`): quando a evidência é suficiente. Registrar `anos` (A/B/C), `prioridade`
  (0 principal, 1+ alternativas), `confianca`, `motivo`, `referenciasBiblicas`, `evidencias`.
- **Genérico** (`Canto.genericoTempos`/`momentos`/`semanas`): quando serve a muitos dias daquele
  tempo/semana, em vez de duplicar em todos.
- **Catálogo sem associação**: quando útil, mas não específico o suficiente.
- **Não associar**: quando é de outro momento/tempo/santo, ou a referência é só temática e fraca.
- **Dúvida**: `status: revisar`/`conflito` + observação; não force.

### 4.5 Regras específicas

| Situação | Ação |
|---|---|
| **Canto do Evangelho** (Weber) | Associar aos dias em que aquele Evangelho é lido (ciclo A/B/C se indicado); conferir referência. |
| **Salmo responsorial** | Associar ao dia cujo salmo coincide; registrar refrão/versos. |
| **Antífona de entrada/comunhão musical** | Associar ao dia cuja antífona oficial corresponde; marcar como sugestão musical, não substituir. |
| **Ofertório** | Associar a dias cujo ofertório/tema combina; priorizar referência/celebração. |
| **Ordinário (Kyrie/Gloria/Santo/Cordeiro)** | **Genérico** por tempo/momento; não `CantoDia` de um dia. |
| **Canto mariano** | Genérico/por tempo ou associado a celebrações marianas. |
| **Arranjo coral/especial** | Associar só quando a celebração indicada coincide; senão catálogo. |
| **Dois santos/Comum** | Associar ao Comum/dia-título; usar o Comum correto; não concatenar letras. |
| **Ciclo A/B/C** | Usar `anos`; se o canto vale para todos, `[]`. |
| **Letra diferente da referência** | A IA lê; se não for adequado, não associar. |

---

## 5. Qualidade e validação

- [ ] Todo canto tem `fonte`, `fonteId`, `url`, `tipo`, `momento`, `status`.
- [ ] Toda associação tem `slug`, `momento`, `motivo`, `confianca`, `evidencias`.
- [ ] `anos` só A/B/C/[]; `prioridade` coerente.
- [ ] Nenhum canto de Ordinário duplicado em `CantoDia` de dias.
- [ ] Nenhuma associação só por palavra-chave; ler o dia e o canto.
- [ ] Licença respeitada (sem letras/partituras não autorizadas no repositório).
- [ ] Catálogo sem duplicatas óbvias (mesmo título/autor/versão).
- [ ] Ledger `correcoes-cantos.csv`/`ESTADO-CANTOS.md` atualizado.

---

## 6. Lotes e ledger

- Lote por **fonte** ou por **tempo/semana** (ex.: Advento, Quaresma, TC 1–10).
- Um dia por vez na associação; catálogo pode ser em lote.
- Checkpoint em `cantos/ESTADO-CANTOS.md` + ledger.
- Subagentes: faixas disjuntas; orquestrador agrega.

---

## 7. Entregáveis

- `dados/cantos/<id>.json` (catálogo) e `dados/cantos/associacoes/<slug>.json` (ou um arquivo por
  canto com associações).
- `cantos/MAPEAMENTO-BANCO-CANTOS.md` aplicado ao import.
- Relatório de cobertura: cantos por momento/tempo, associações por dia, lacunas.
- `PENDENCIAS.md` com licença/ambiguidades.

---

## 8. O que **não** fazer

- Não associar todos os cantos de um salmo a todos os dias com aquele salmo sem ler.
- Não usar a letra como “verdade litúrgica” sem conferir a referência/celebração.
- Não substituir a antífona oficial pelo canto.
- Não importar para o banco nesta fase.
- Não copiar PDFs/letras para o repositório sem licença.
