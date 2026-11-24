import { ANOS_LITURGICOS, PARIDADES_ANO } from '~/utils/liturgia'

/**
 * Normaliza o payload de dias litúrgicos de um canto.
 *
 * Formato novo: `dias: { diaId: number; anos: string[]; paridades: string[] }[]`
 * Formato antigo (retrocompatível): `diasIds: number[]` → anos/paridades vazios (todos).
 *
 * `anos` vazio (ou A,B,C) significa "aparece em todos os anos litúrgicos".
 * `paridades` vazio (ou Par,Ímpar) significa "aparece em anos pares e ímpares".
 */
export interface DiaPayload {
  diaId: number
  anos: string[]
  paridades: string[]
}

function normalizarLista(valores: unknown, permitidos: readonly string[]): string[] {
  if (!Array.isArray(valores)) return []
  return Array.from(
    new Set(valores.filter((v): v is string => typeof v === 'string' && permitidos.includes(v)))
  )
}

export function parseDiasPayload(body: any): DiaPayload[] {
  if (Array.isArray(body?.dias)) {
    return body.dias
      .map((d: any) => ({
        diaId: Number(d?.diaId),
        anos: normalizarLista(d?.anos, ANOS_LITURGICOS),
        paridades: normalizarLista(d?.paridades, PARIDADES_ANO),
      }))
      .filter((d: DiaPayload) => Number.isInteger(d.diaId))
  }
  if (Array.isArray(body?.diasIds)) {
    return body.diasIds
      .map((diaId: any) => ({ diaId: Number(diaId), anos: [] as string[], paridades: [] as string[] }))
      .filter((d: DiaPayload) => Number.isInteger(d.diaId))
  }
  return []
}
