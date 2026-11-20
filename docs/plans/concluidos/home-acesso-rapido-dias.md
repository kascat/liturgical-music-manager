# Home — card “Acesso rápido” com dias próximos

Status: ✅ implementado.

## Objetivo

Dar acesso rápido, a partir da home, aos cantos/liturgia de **duas semanas**: começando no
**domingo da semana atual** e indo até o **sábado da semana seguinte** (14 dias).

## Endpoint

`GET /api/calendario/proximos?inicio=YYYY-MM-DD&fim=YYYY-MM-DD`

- Intervalo fechado (as duas pontas entram); se invertido, é normalizado.
- Limite de segurança: 31 dias.
- Garante o calendário dos anos envolvidos (`gerarCalendarioAno` lazy).
- Retorna uma lista cronológica:

```ts
{
  centro, inicio, fim,
  dias: [{
    data, tempo, isDomingo,
    dias: [{ nome, cor, grau, ordemDestaque }]
  }]
}
```

O array interno de cada data é ordenado por `ordemDestaque` desc (o primeiro é o dia
principal) e `cor` já vem com `corEfetiva` aplicada.

Modo legado: `?data=YYYY-MM-DD&dias=3` continua retornando uma janela simétrica ao redor
da data (`centro` preenchido; no modo intervalo, `centro` é `null`).

## Componente

`components/AcessoRapidoDias.vue`:

- Calcula `domingoDaSemana(dataInicial)` e busca `inicio` + 13 dias (`fim`).
- Card com título **Acesso rápido**.
- Carrossel horizontal (`scroll-snap`) com a data no formato `QUA` / `18/NOV`.
- Itens menores (~64px) para caber melhor as duas semanas.
- Classe de cor `classeCorDia(corPrincipal, tempo)`, ou seja, cor própria do dia principal
  quando houver; senão a cor do tempo.
- Dia atual com contorno destacado (`hoje`).
- O trilho abre no começo (domingo) e rola horizontalmente no mobile.
- Cada item navega para `/dia/<data>`.

## Home

- O card é renderizado logo abaixo do hero (`Canto Sacro`).
- O botão **Liturgia e cantos de hoje** passou a mostrar a data curta
  (`QUI 19/NOV`) e veio antes de **Ver calendário litúrgico**.

## Helpers

`utils/date.ts`:

- `diaSemanaCurto(iso)` → `QUI`
- `diaMesCurto(iso)` → `19/NOV`
- `formatarDataCurta(iso)` → `QUI 19/NOV`
- `adicionarDiasISO(iso, delta)` → soma/subtrai dias em UTC
- `domingoDaSemana(iso)` → domingo da semana civil da data

Datas são interpretadas em UTC para não variar por fuso.
