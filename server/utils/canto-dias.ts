/**
 * Normaliza o payload de dias litúrgicos de um canto.
 *
 * Formato novo: `dias: { diaId: number; anos: string[] }[]`
 * Formato antigo (retrocompatível): `diasIds: number[]` → anos vazio (todos).
 *
 * `anos` vazio significa "aparece em todos os anos litúrgicos (A/B/C)".
 */
export function parseDiasPayload(body: any): { diaId: number; anos: string[] }[] {
  if (Array.isArray(body?.dias)) {
    return body.dias
      .map((d: any) => ({
        diaId: Number(d?.diaId),
        anos: Array.isArray(d?.anos) ? d.anos.filter((a: any) => typeof a === 'string') : [],
      }))
      .filter((d: { diaId: number }) => Number.isInteger(d.diaId))
  }
  if (Array.isArray(body?.diasIds)) {
    return body.diasIds
      .map((diaId: any) => ({ diaId: Number(diaId), anos: [] as string[] }))
      .filter((d: { diaId: number }) => Number.isInteger(d.diaId))
  }
  return []
}
