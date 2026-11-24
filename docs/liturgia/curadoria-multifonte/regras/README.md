# Base de conhecimento — regras litúrgicas

> **Caminhos:** todos os caminhos citados são relativos à raiz de `curadoria-multifonte/` (ver `MAPA-ARQUIVOS.md`).

> Cópias integrais das regras do projeto. Elas são a **referência local** desta pasta (transcrição
> fiel); a pasta não depende de nenhum arquivo externo. Se uma regra do projeto mudar, atualize a
> cópia e registre a data em `ESTADO.md`.

## 1. Ordem de leitura

0. **Convenções gerais** → `00-convencoes.md`.
1. **Calendário/datas/precedência/antífonas/formulários** → `01`.
2. **Seleção de leituras (lecionários, ciclo, ferial)** → `03`.
3. **Modelo/arquitetura do conteúdo, Comuns, motor** → `04`, `05`, `06`, `07`, `08`, `15`.
4. **Implementação do motor de calendário** → `02`.
5. **Processo PT (histórico/aprendizados)** → `10`, `11`, `09`, `12`.
6. **Estado/relatórios** → `estado-atual/`.

## 2. Índice

| Arquivo | Conteúdo |
|---|---|
| `00-convencoes.md` | Convenções gerais da curadoria (idioma, datas, dimensões, evidência, caminhos). |
| `01-calendario-liturgico-brasil.md` | **Fonte de verdade** das datas/regras CNBB: tempos, computus, transladações, graus, precedência, transferências, **§8 antífonas**, **§9 formulários**. |
| `02-calendario-liturgico-motor.md` | Implementação do motor de cálculo do calendário (slugs móveis, gerador). |
| `03-selecao-leituras.md` | Lecionários I–IV, ciclo A/B/C, ferial I/II, precedência santo × féria. |
| `04-arquitetura-conteudo.md` | Modelo alvo (dias + Missal/Gradual/Leccionário + Comuns), chaves, motor, fases, pendências. |
| `05-comuns-hierarquia.md` | Santos multicategoria e hierarquia oficial dos Comuns; fallback em runtime. |
| `06-comuns-multiplos-santos.md` | Dois santos no mesmo dia com o mesmo Comum: nomes concatenados e plural em runtime. |
| `07-motor-conteudo.md` | Especificação do motor: heranças (féria→domingo, santo→Comum), fluxo bíblico, Glória/Creio. |
| `08-antifonas-ad-libitum.md` | Antífonas ad libitum, 7 Eucarísticas Gerais, Comuns, opções alternativas. |
| `09-verificacao-cnbb-pocketterco.md` | Conferência CNBB/PT: graus, memórias no domingo, cobertura, cuidados de coleta. |
| `10-processo-extracao-pt.md` | Runbook do processo PT (sweep + gap-fill): vocabulário, regras, armadilhas, checkpoints. **Histórico/insumo.** |
| `11-chaves-canonico-v2.md` | Dicionário de chaves do canônico v2 (ponto de partida do v3). |
| `12-calendario-liturgico-geral.md` | Documento geral do calendário (datas fixas/móveis, tempos, convenções). |
| `13-banco-de-dados.md` | Schema, migrations, seed. |
| `14-frontend.md` | Páginas/UI (verificação final). |
| `15-comuns-regras-missal.md` | Regras dos Comuns: combinação de antífonas/orações, singular/plural, Aleluia pascal e dois santos. |
| `16-pastoral-musica.md` | **Pastoral da música**: fontes, regras da IGMR/Missal, avaliação do “Rito da Missa” e proposta de página de instruções para músicos. |

## 3. Regras que a IA deve ter sempre em mente

- **Datas móveis:** Páscoa e dependentes (Computus); ver `01` §2.
- **Ano litúrgico:** começa no 1º Domingo do Advento; dezembro pertence ao ciclo seguinte.
- **Ciclo A/B/C:** resto do ano em que o ciclo termina (1=A, 2=B, 0=C).
- **Ferial I/II:** só férias do Tempo Comum, 1ª leitura + salmo; paridade do ano civil.
- **Precedência:** solenidade > festa > memória > féria; ver `01` §6.
- **Transferências:** São Pedro e Paulo, Assunção, Ascensão, Epifania etc.; ver `01` §3/§7.
- **Antífonas:** variação por ciclo; Advento 17–24 por data; extensão nas férias; ver `01` §8.
- **Formulários:** Vigília/Noite/Aurora/Dia; slug próprio; ver `01` §9.
- **Comuns:** hierarquia + fallback; ver `04`–`08`.
- **Glória/Creio:** por grau; ver `01` §4.0 e `07`.
- **Aleluia pascal:** dinâmico por tempo; ver `04` §4 (Regra VI) e `CONTROLE-QUALIDADE.md`.

## 4. Implementação no sistema (para conferência, não para copiar)

| Arquivo | Papel |
|---|---|
| `sistema/server/utils/liturgia-motor.ts` | Partes puras: `comumPadrao` (hierarquia), `SLOTS_FALLBACK`, `slotKey`, `rank`/`ORDEM_SLOT`, `nomeCurto`/`substituirNome`, `parseArr`. |
| `sistema/server/api/dia/conteudo.get.ts` | Merge/heranças (Regra I féria→domingo; Regra II santo→Comum; alternativas; `?dia=`/`?usarComum=`). |
| `sistema/server/utils/regras-cantos-dia.ts` | Glória/Creio por grau. |
| `sistema/constants/liturgia.ts` | `TEMPOS`, `MOMENTOS`, prioridades, graus, cores, semanas. |
| `sistema/pages/dia/[data].vue` | UI: seletor de celebração, Comum, filtro de variante, ordem, badges. |
| `sistema/server/utils/cifra-html.ts` / `composables/useCifra.ts` | Cifras (módulo separado; não confundir com liturgia). |

> A curadoria **não altera** esses arquivos. Se uma regra de exibição estiver faltando/errada, registre
> em `PENDENCIAS.md` (fase 8).

## 5. Observações

- As cópias são integrais. Se um link antigo não funcionar, use o `MAPA-ARQUIVOS.md` para localizar
  o arquivo correspondente.
- `10` descreve o **processo antigo** (PT) e não deve ser seguido cegamente: a curadoria multifonte
  tem prioridades e fontes diferentes.
- `11` descreve o **v2**; o v3 está em [`MODELO-DADOS.md`](MODELO-DADOS.md).
