// Coleta o conteúdo central (<main>) do Pocket Terço, dia a dia.
//
// Fonte: https://pocketterco.com.br/liturgia/DD/MM/AAAA
// Saída:  data/liturgia/conteudo/pocketterco-html/YYYY-MM-DD.html
//
// Salva apenas o MIOLO da página (<main>), sem scripts/menus/ads. O HTML é preservado
// integralmente para permitir a extração/estruturação numa etapa posterior (análise dia
// a dia), já que a estrutura do site mudou entre 2021 e 2026.
//
// Resume-safe (pula existentes; use --force para refazer).
// Uso: npx tsx scripts/coletar-pocketterco.ts [--de AAAA-MM-DD] [--ate AAAA-MM-DD] [--delay ms] [--conc N] [--force]

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const OUT_DIR = resolve(process.cwd(), 'data/liturgia/conteudo/pocketterco-html')

function arg(nome: string, padrao: string): string {
  const i = process.argv.indexOf(`--${nome}`)
  const v = i >= 0 ? process.argv[i + 1] : undefined
  return v && !v.startsWith('--') ? v : padrao
}
const hoje = new Date().toISOString().slice(0, 10)
const force = process.argv.includes('--force')
const delayMs = Number(arg('delay', '150'))
const concorrencia = Math.max(1, Math.min(8, Number(arg('conc', '4'))))
const de = arg('de', '2021-01-01')
const ate = arg('ate', hoje)

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function listarDatas(de: string, ate: string): string[] {
  const [a1, m1, d1] = de.split('-').map(Number)
  const [a2, m2, d2] = ate.split('-').map(Number)
  if (!a1 || !m1 || !d1 || !a2 || !m2 || !d2) throw new Error('datas inválidas (use YYYY-MM-DD)')
  const out: string[] = []
  const fim = Date.UTC(a2, m2 - 1, d2)
  for (let t = Date.UTC(a1, m1 - 1, d1); t <= fim; t += 86_400_000) {
    const d = new Date(t)
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`)
  }
  return out
}

// Extrai o miolo da página, removendo scripts/estilos e comentários.
function extrairMain(html: string): string {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
  let conteudo = m ? m[1] : html
  conteudo = conteudo
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
  return conteudo.trim()
}

async function buscar(data: string): Promise<string> {
  const [a, m, d] = data.split('-')
  const url = `https://pocketterco.com.br/liturgia/${d}/${m}/${a}`
  let ultimo: unknown
  for (let tent = 1; tent <= 3; tent++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'Mozilla/5.0 (coleta local canto-sacro)', 'accept-language': 'pt-BR' },
      })
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`)
      if (res.status === 404) return ''
      return await res.text()
    } catch (e) {
      ultimo = e
      if (tent < 3) await sleep(800 * tent)
    }
  }
  throw ultimo instanceof Error ? ultimo : new Error('falha ao buscar')
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true })
  const datas = listarDatas(de, ate)
  let cursor = 0
  let baixados = 0
  let comConteudo = 0
  let pulados = 0
  let erros = 0

  console.log(`Coletando Pocket Terço (<main>): ${datas.length} dias (${de} → ${ate}) · conc=${concorrencia}`)
  console.log(`Destino: ${OUT_DIR}\n`)

  async function worker() {
    while (true) {
      const data = datas[cursor++]
      if (!data) return
      const arquivo = resolve(OUT_DIR, `${data}.html`)
      if (existsSync(arquivo) && !force) {
        pulados++
        continue
      }
      try {
        const html = await buscar(data)
        const main = html ? extrairMain(html) : ''
        if (main) comConteudo++
        writeFileSync(arquivo, main)
        baixados++
      } catch (e) {
        erros++
        console.error(`  ERRO ${data}: ${e instanceof Error ? e.message : e}`)
      }
      const processados = baixados + erros
      if (processados > 0 && processados % 50 === 0) {
        console.log(`  ... ${processados}/${datas.length - pulados} (ok=${baixados} erros=${erros})`)
      }
      if (delayMs) await sleep(delayMs)
    }
  }

  await Promise.all(Array.from({ length: concorrencia }, () => worker()))
  console.log(`\nResumo: baixados=${baixados} (com conteúdo=${comConteudo}) pulados=${pulados} erros=${erros}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
