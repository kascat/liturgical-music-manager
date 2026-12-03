> **Atualização 2026-11-24 (revisão CR/34ª):** os 10 incertos de Cristo Rei foram resolvidos
> (4 próprios, 6 genéricos); `#291`/`#390`/`#391` passaram a próprios; `#318` é 34ª semana
> Ano A. Ver [`revisao-cristo-rei-34-2026-11-24.md`](revisao-cristo-rei-34-2026-11-24.md).

# Revisão de genéricos × específicos — 33º Domingo e Cristo Rei (2026-11-24)

## Regra aplicada

- **Próprio do dia** (antífona, salmo, aclamação, evangelho ou hino claramente ligado à celebração): mantém `CantoDia`; se antífona no TC, também `Canto.semanas`; cria/atualiza `CantoConteudo`; fica **listado**.
- **Genérico conhecido** (preces de ofertório, refrão orante, hinos gerais): **remove vínculos de dia/semana**, adiciona `genericoTempos=["tempo_comum"]` e fica **listado**.
- **Incerto** (não dá para decidir se é genérico ou próprio): **remove vínculos**, deixa `naoListar=true` + `rascunho=true` + `sugestao=true` e explica em `observacoes`.

## Resultado (205 cantos únicos)

| Grupo | Qtde | Situação |
|---|---|---|
| Próprios do 33º | 58 | `CantoDia` no 33º; 29 também na semana; 58 com `CantoConteudo`; listados |
| Próprios de Cristo Rei | 80 | `CantoDia` em Cristo Rei; 66 com `CantoConteudo`; listados |
| Genéricos do 33º | 41 | sem dia/semana; `genericoTempos=["tempo_comum"]`; listados |
| Genéricos de Cristo Rei | 26 | sem dia/semana; `genericoTempos=["tempo_comum"]`; listados |
| Incertos (Cristo Rei) | 10 | sem vínculo; `naoListar=true`; revisar |

> Há 10 cantos genéricos que aparecem nos dois posts; por isso 41 + 26 = 67 ocorrências, mas 57 cantos únicos genéricos.

## Incertos — mantidos NÃO listados

- `#321` Vimos te louvar, ó Senhor
- `#323` Banhados em Cristo
- `#324` Lavados na Fonte Viva
- `#353` Igual pastor
- `#362` Vou sair pelos prados buscando
- `#383` Ele será grande em toda a terra
- `#384` Ele será grande
- `#385` Ao Pai agradecemos, pois o Senhor nos conduz
- `#386` O meu Reino tem muito a dizer
- `#396` A luz brilhou

## Próprios sem vídeo (listados, com `rascunho`/`sugestao`)

### 33º Domingo
- `#226` Salmo 127 (128) - Felizes os que temem o Senhor e trilham seus caminhos!
- `#230` Salmo 127 (128) - Felizes os que temem o Senhor e trilham seus caminhos!
- `#243` Aleluia - Ficai em mim, e eu em vós hei de ficar
- `#249` Aleluia - Ficai em mim, e eu em vós hei de ficar

### Cristo Rei
- `#303` O Cordeiro que foi imolado
- `#325` Salmo 22 (23) - O Senhor é o pastor que me conduz; não me falta coisa alguma.
- `#328` Salmo 22 (23) - O Senhor é o pastor que me conduz; não me falta coisa alguma.
- `#331` Salmo 22 (23) - O Senhor é o pastor que me conduz; não me falta coisa alguma.
- `#339` É bendito aquele que vem vindo
- `#363` O Filho do Homem virá
- `#364` Cristo Rei do Universo (Como pastor, é Deus que vem chegando)

## Ajustes específicos

- **Salmo “Felizes os que temem o Senhor” (Reginaldo Veloso) `#227`**: cifra/letra extraída da descrição do vídeo (703 caracteres; fonte https://www.youtube.com/watch?v=s3s-5b7lwpk) e vinculada ao salmo do 33º (Ano A); listado.
- **“O Senhor vai falar-nos de paz” `#318`**: mantido em `tc-s34-dom` + `tempo-comum-34` (não em Cristo Rei), agora **listado** por vínculo confirmado pelo dono.
- **“Ó Senhor nosso Deus — Salmo 8” `#360`**: letra completa extraída da descrição do vídeo (556 caracteres; sem cifra) e gravada em `Canto.cifra`; título/créditos da descrição conferem.
- **`#210`**: artistas corrigidos para `Marcelo Oliveira`.
- **`#130`** “Ide pelo mundo”: momento corrigido para Final; agora genérico do TC.

## Observações

- `CantoConteudo` total: **124** (58 do 33º + 66 de Cristo Rei).
- Os genéricos aparecem em todos os dias do Tempo Comum via `genericoTempos`; não têm vínculo de dia/semana.
- O conteúdo litúrgico ainda precisa de revisão; os vínculos acima usam o conteúdo importado na amostra.
- No admin, filtrar `naoListar=true` + `rascunho=true` para ver os 10 incertos.
