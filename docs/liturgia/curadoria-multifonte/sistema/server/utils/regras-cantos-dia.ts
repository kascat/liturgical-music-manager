/**
 * Regra litúrgica de exibição do **Glória** e do **Creio** na lista de cantos
 * do dia (`server/api/dia/cantos.get.ts`).
 *
 * O `genericoTempos` do canto é o *gate de candidatura* (só entra na consulta
 * se o tempo estiver marcado). Esta função é o *gate litúrgico*: mesmo sendo
 * candidato, o momento só é adicionado à lista se o dia permitir.
 *
 * Base (GIRM — Missal Romano):
 * - **Glória** (§53): domingos **fora** do Advento/Quaresma, solenidades e
 *   festas.
 * - **Creio** (§67): domingos (qualquer tempo) e solenidades.
 *
 * Exceções (dias com Glória sem grau de Festa/Solenidade):
 * - Oitava da Páscoa (dias celebrados como solenidades do Senhor).
 * - Quinta-feira Santa — Missa da Ceia do Senhor.
 * - Sábado Santo — Vigília Pascal.
 * - Oitava do Natal (29–31/12; 26–28 já são Festas).
 *
 * Cantos vinculados ao **dia** (`CantoDia`) são exceção e não passam por esta
 * regra (ver `dia/cantos.get.ts`, prioridade 0).
 */

export const MOMENTO_GLORIA = 'Glória'
export const MOMENTO_CREIO = 'Creio'

export interface ContextoDia {
  diaSemana?: number | null
  grau?: string | null
  tempo?: string | null
  semanaNumero?: number | null
  dataFixaMM_DD?: string | null
}

function ehOitavaDaPascoa(ctx: ContextoDia): boolean {
  return ctx.tempo === 'pascal' && ctx.semanaNumero === 1
}

function ehOitavaDoNatal(ctx: ContextoDia): boolean {
  return ctx.tempo === 'natal' && ['12-29', '12-30', '12-31'].includes(ctx.dataFixaMM_DD || '')
}

function ehQuintaFeiraSanta(ctx: ContextoDia): boolean {
  return ctx.tempo === 'quaresma' && ctx.semanaNumero === 6 && ctx.diaSemana === 4
}

function ehSabadoSanto(ctx: ContextoDia): boolean {
  return ctx.tempo === 'quaresma' && ctx.semanaNumero === 6 && ctx.diaSemana === 6
}

export function permiteMomentoNoDia(momento: string, ctx: ContextoDia): boolean {
  const domingo = ctx.diaSemana === 0
  const solenidade = ctx.grau === 'Solenidade'
  const festa = ctx.grau === 'Festa'
  const adventoOuQuaresma = ctx.tempo === 'advento' || ctx.tempo === 'quaresma'

  if (momento === MOMENTO_GLORIA) {
    if (solenidade || festa) return true
    if (ehOitavaDaPascoa(ctx) || ehOitavaDoNatal(ctx)) return true
    if (ehQuintaFeiraSanta(ctx) || ehSabadoSanto(ctx)) return true
    return domingo && !adventoOuQuaresma
  }

  if (momento === MOMENTO_CREIO) {
    if (solenidade || domingo) return true
    // Dias da Oitava da Páscoa são celebrados como solenidades do Senhor.
    if (ehOitavaDaPascoa(ctx)) return true
    return false
  }

  return true
}

/** A data permite o momento se **qualquer** um dos dias associados permitir. */
export function diaPermiteMomento(momento: string, dias: ContextoDia[]): boolean {
  if (!dias.length) return false
  return dias.some((d) => permiteMomentoNoDia(momento, d))
}
