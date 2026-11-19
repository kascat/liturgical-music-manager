# Fontes de cantos — registro e template

> Cada fonte de cantos precisa de mapeamento próprio antes de ser usada pela IA. O processo está em
> [`PROCESSO-CANTOS.md`](PROCESSO-CANTOS.md).

## 1. Registro

| id | Nome | Tipo | Cobertura | Licença | Status |
|---|---|---|---|---|---|
| `hinario-catolico` | Hinário Católico | site de partituras/repertório | ~1.537 itens no índice; antífonas, cantos, arranjos, salmos, ordinário, coro | uso pastoral gratuito; **não** cede direitos; app/redistribuição exige autorização | ✅ analisada |
| `__futuro__` | __preencher__ | __preencher__ | __preencher__ | __preencher__ | ⬜ |

## 2. Prioridade

1. **Hinário Católico** — catálogo/sugestões/links (metadados, partituras, vozes).
2. Outras fontes que o dono indicar — cada uma com mapeamento e licença.
3. O **PT** e as fontes litúrgicas continuam sendo a base do **texto litúrgico**; cantos não
   substituem antífonas/leituras oficiais.

## 3. Template de mapeamento de fonte de cantos

Copie para `fontes/<id>.md` e preencha:

- **id/nome/URL/tipo/idioma**.
- **Acesso**: rotas, busca, paginação, API ou HTML.
- **Cobertura**: anos, tempos, tipos (antífonas, cantos, salmos, ordinário e arranjos), ciclos.
- **Estrutura**: seletores/atributos/campos (título, letra, cifra, partitura, áudio, celebração,
  referência, autores).
- **O que fornece** e **o que falta**.
- **Licença/uso** (pode armazenar letra? partitura? link?).
- **Como coletar** (script/HTTP/manual) e amostras.
- **Como associar** (referência bíblica, celebração, momento, tempo, Comum).
- **Confiabilidade/prioridade**.
- **Decisão** (usar/descartar/uso restrito).

## 4. Regras

- **Fonte sem mapeamento = bloqueada.**
- **Licença**: preferir metadados + links; não copiar letras/partituras sem autorização.
- **A IA decide** a associação; scripts só coletam/validam.
- **Fonte não é texto litúrgico oficial**: canto é sugestão musical.
- **Atualização**: se o site mudar, atualizar o mapeamento e registrar a data.
