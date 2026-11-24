# Auditoria de cantos similares — pós-importação do 33º Domingo

**Data:** 2026-11-21
**Comando:** `docker exec liturgical-music-dev npm run cantos:auditar -- --only-new=<id>`
**Escopo:** 289 cantos no BD (194 antigos + 95 novos).

## Resultado do lote novo (`--only-new=195`)

| Categoria | Qtde |
|---|---|
| Duplicatas prováveis (mesmo vídeo+título ou título+autor+crédito) | **0** |
| Vídeos compartilhados (mesmo vídeo, títulos diferentes) | **0** |
| Possíveis duplicatas editadas | **0** |
| Versões com mesmo título (autores/refs/vídeos diferentes) | 218 pares |

Ou seja: **o lote novo não introduziu duplicatas**. Os 218 pares são **versões
intencionais** do mesmo título (ex.: “Meus pensamentos são de paz” com 11 autores,
“Para mim só há um bem” com Sl 72/33/118, salmo com 17 versões). O que distingue:

- **vídeo do YouTube** (chave mais forte);
- **créditos** gravados em `observacoes` (`Créditos: ...`);
- **referência bíblica** (`fonteBiblica`);
- autores e momento.

## BD inteiro (contexto histórico)

- **1 duplicata antiga**: `#33` “O pão que eu darei (Antífona Ad libitum)” × `#34` “O pão
  que eu darei. Aleluia! (Antífona Ad libitum)” — **mesmo vídeo e título**, fora deste
  lote. Fica para revisão do dono (não foi alterada nesta importação).
- **77 vídeos compartilhados** pré-existentes: vários cantos genéricos (ex.: aclamações)
  usam o mesmo vídeo de referência. Não são duplicatas por si só; são “vídeo de apoio”
  compartilhado.
- **236 pares de versões** com mesmo título — normais no acervo.

## Como a IA consulta o BD antes de cadastrar

1. Carrega **todos** os cantos com links e dias.
2. Casa primeiro por **videoId** (YouTube). Se o canto foi editado (nome/artistas) mas o
   vídeo é o mesmo, ainda é reconhecido.
3. Sem vídeo igual, compara **título normalizado + crédito + autores**.
4. Mesmo título+autor com **crédito/versão diferente** → cria **versão separada** e lista
   candidatos na observação (não funde).
5. Sem certeza → pendente/observação; nunca cadastra silenciosamente um provável duplicado.
6. Depois da importação, roda `cantos:auditar` para QA.

> Limitação: se o canto for editado **no nome e no vídeo** e o crédito também mudar, a
> identificação automática pode falhar. Nesse caso a auditoria lista candidatos por
> similaridade e o dono decide.
