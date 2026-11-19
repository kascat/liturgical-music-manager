// Helper de apoio à extração da liturgia por IA (montagem de FÉRIAS do Tempo Comum).
//
// Copia os itens de EXTENSÃO de um domingo-base (antífonas/coleta/oferendas/após-comunhão),
// troca as evidências para a data da féria e insere as leituras ferais fornecidas pela IA.
// NÃO extrai nem decide nada: o conteúdo das leituras (e o `gradualComunhao`, quando próprio
// da féria) é 100% redigido pela IA no arquivo de patch. É só um atalho para não redigitar a
// extensão do domingo.
//
// Uso:
//   node scripts/liturgia-assemble-feria.mjs <domingo-slug> <feria-slug> <patch.json>
//
// Formato do patch.json:
//   {
//     "data": "AAAA-MM-DD",
//     "nome": "Terça-feira da 22ª Semana do Tempo Comum",
//     "itens": [ primeira_leitura, salmo_1, aclamacao, evangelho ],
//     "gradualComunhao": { ... }   // opcional: só quando a féria tem gradual PRÓPRIO
//   }
//
// Regras: INSTRUCOES.md §3–§4. Protocolo de subagentes: RUNBOOK-SUBAGENTES.md.

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const CANON = resolve(process.cwd(), process.env.LITURGIA_CANON_DIR || 'docs/liturgia/conteudo/dias')
const [baseSlug, targetSlug, patchPath] = process.argv.slice(2)
if (!baseSlug || !targetSlug || !patchPath) {
  console.error('uso: node scripts/liturgia-assemble-feria.mjs <baseSlug> <targetSlug> <patch.json>')
  process.exit(1)
}

const base = JSON.parse(readFileSync(resolve(CANON, `${baseSlug}.json`), 'utf8'))
const patch = JSON.parse(readFileSync(patchPath, 'utf8'))

const READINGS = new Set([
  'primeira_leitura', 'segunda_leitura', 'salmo_1', 'aclamacao', 'evangelho', 'epistola',
])

// Itens de extensão copiados do domingo-base (sem as leituras, que vêm do patch).
const ext = base.itens
  .filter((it) => !READINGS.has(it.slot))
  .filter((it) => !(patch.gradualComunhao && it.slot === 'antifona_comunhao' && it.variante === 'gradual'))
  .map((it) => ({ ...it, evidencias: [patch.data] }))

// Itens específicos da féria (leituras + gradual próprio, se houver). Garante `evidencias`.
const novos = (patch.itens || []).map((it) => ({
  ...it,
  evidencias: it.evidencias?.length ? it.evidencias : [patch.data],
}))
if (patch.gradualComunhao) {
  novos.push({
    ...patch.gradualComunhao,
    evidencias: patch.gradualComunhao.evidencias?.length ? patch.gradualComunhao.evidencias : [patch.data],
  })
}

// Ordem canônica dos itens (ver INSTRUCOES.md §3.1).
const ordem = [
  (it) => it.slot === 'antifona_entrada' && it.variante === 'missal',
  (it) => it.slot === 'antifona_entrada' && it.variante === 'gradual',
  (it) => it.slot === 'coleta',
  (it) => it.slot === 'primeira_leitura',
  (it) => it.slot === 'salmo_1',
  (it) => it.slot === 'aclamacao',
  (it) => it.slot === 'evangelho',
  (it) => it.slot === 'antifona_ofertorio',
  (it) => it.slot === 'sobre_oferendas',
  (it) => it.slot === 'antifona_comunhao' && it.variante === 'missal',
  (it) => it.slot === 'antifona_comunhao' && it.variante === 'opção 2',
  (it) => it.slot === 'antifona_comunhao' && it.variante === 'gradual',
  (it) => it.slot === 'apos_comunhao',
]
const rank = (it) => {
  const i = ordem.findIndex((f) => f(it))
  return i === -1 ? 99 : i
}
const itens = [...ext, ...novos].sort((a, b) => rank(a) - rank(b))

const out = {
  slug: targetSlug,
  nome: patch.nome,
  atualizadoEm: patch.atualizadoEm || new Date().toISOString().slice(0, 10),
  itens,
  divergencias: patch.divergencias || [],
}
writeFileSync(resolve(CANON, `${targetSlug}.json`), JSON.stringify(out, null, 2) + '\n')
console.log(`ok: ${targetSlug}.json (${itens.length} itens)`)
