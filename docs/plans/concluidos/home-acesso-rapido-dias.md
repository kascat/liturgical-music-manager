# Home — card “Acesso rápido” com dias próximos

Status: ✅ implementado.

## Objetivo

Dar acesso rápido, a partir da home, aos cantos/liturgia dos dias próximos, com o dia
atual centralizado e contexto de 3 dias antes e 3 depois.

## Endpoint

`GET /api/calendario/proximos?data=YYYY-MM-DD&dias=3`

- `data`: dia central.
- `dias`: dias para cada lado (default 3, máx. 14).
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

## Componente

`components/AcessoRapidoDias.vue`:

- Card com título **Acesso rápido**.
- Carrossel horizontal (`scroll-snap`) com a data no formato `QUA` / `18/NOV`.
- Classe de cor `classeCorDia(corPrincipal, tempo)`, ou seja, cor própria do dia principal
  quando houver; senão a cor do tempo.
- Dia atual com contorno destacado (`hoje`).
- Ao montar, centraliza o item do dia atual no trilho.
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

Datas são interpretadas em UTC para não variar por fuso.
