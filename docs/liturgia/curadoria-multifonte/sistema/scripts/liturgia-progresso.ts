// Helper de retomada da extração da liturgia por IA.
//
// Lê os markers de checkpoint por dia em `docs/liturgia/conteudo/_progresso/<AAAA-MM-DD>.json`
// (ver INSTRUCOES.md §15) e calcula o `proxima_data` = data imediatamente anterior (direção
// decrescente padrão) ou posterior (ascendente) ao BLOCO CONTÍGUO já concluído a partir de um
// ponto de partida. Serve para o orquestrador reconstruir o estado sem "adivinhar".
//
// Uso:
//   npx tsx scripts/liturgia-progresso.ts --inicio 2025-04-20            # decrescente
//   npx tsx scripts/liturgia-progresso.ts --inicio 2025-04-20 --texto
//   npx tsx scripts/liturgia-progresso.ts --inicio 2021-01-01 --direcao asc

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const MARKER_DIR = resolve(ROOT, 'docs/liturgia/conteudo/_progresso')

function arg(nome: string, padrao?: string): string | undefined {
  const i = process.argv.indexOf(`--${nome}`)
  const v = i >= 0 ? process.argv[i + 1] : undefined
  return v && !v.startsWith('--') ? v : padrao
}
const comoTexto = process.argv.includes('--texto')

function iso(ms: number): string {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}
function millis(data: string): number {
  const [a, m, d] = data.split('-').map(Number)
  return Date.UTC(a, m - 1, d)
}
const DIA = 86_400_000

function lerMarkers(): Map<string, any> {
  const out = new Map<string, any>()
  if (!existsSync(MARKER_DIR)) return out
  for (const f of readdirSync(MARKER_DIR).filter((x) => /^\d{4}-\d{2}-\d{2}\.json$/.test(x))) {
    try {
      const j = JSON.parse(readFileSync(resolve(MARKER_DIR, f), 'utf8'))
      out.set(f.replace(/\.json$/, ''), j)
    } catch { /* marker inválido: ignora */ }
  }
  return out
}

function main() {
  const inicio = arg('inicio')
  if (!inicio || !/^\d{4}-\d{2}-\d{2}$/.test(inicio)) {
    throw new Error('Informe --inicio AAAA-MM-DD (ponto de partida do lote).')
  }
  const asc = (arg('direcao', 'desc') || 'desc') === 'asc'
  const passo = asc ? DIA : -DIA
  const markers = lerMarkers()

  const concluidas: string[] = []
  let t = millis(inicio)
  const limite = Date.UTC(2000, 0, 1)
  while ((asc ? t <= Date.UTC(2100, 0, 1) : t >= limite)) {
    const d = iso(t)
    if (!markers.has(d)) break
    concluidas.push(d)
    t += passo
  }
  const proxima = iso(t)

  if (comoTexto) {
    console.log(`Markers: ${markers.size} em ${MARKER_DIR}`)
    console.log(`Bloco contíguo a partir de ${inicio}: ${concluidas.length} dia(s)`)
    if (concluidas.length) console.log(`  de ${concluidas[0]} até ${concluidas[concluidas.length - 1]}`)
    console.log(`proxima_data = ${concluidas.length ? proxima : inicio}`)
  } else {
    console.log(JSON.stringify({
      inicio, direcao: asc ? 'asc' : 'desc',
      markers: markers.size, concluidas: concluidas.length,
      ultima_data_processada: concluidas.length ? concluidas[concluidas.length - 1] : null,
      proxima_data: concluidas.length ? proxima : inicio,
    }, null, 2))
  }
}

try { main() } catch (e) { console.error((e as Error).message); process.exit(1) }
