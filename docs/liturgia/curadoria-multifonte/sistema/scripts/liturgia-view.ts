// VISÃO DE LEITURA de um dia do Pocket Terço para a extração POR IA.
//
// NÃO extrai nem associa nada: apenas remove o RUÍDO DE UI do HTML salvo (lista de
// "Apoiadores", navegação/calendário do topo, botões, links, scripts, iframes, Homilia)
// e imprime um texto legível, preservando TODOS os rótulos e textos litúrgicos para a IA
// ler e decidir. A extração/associação continua sendo 100% da IA.
//
// Uso:
//   npx tsx scripts/liturgia-view.ts --data 2026-09-29
//   npx tsx scripts/liturgia-view.ts --de 2026-09-29 --ate 2026-09-27

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const HTML_DIR = resolve(process.cwd(), 'data/liturgia/conteudo/pocketterco-html')

function arg(nome: string, padrao?: string): string | undefined {
  const i = process.argv.indexOf(`--${nome}`)
  const v = i >= 0 ? process.argv[i + 1] : undefined
  return v && !v.startsWith('--') ? v : padrao
}

function listarDatas(de: string, ate: string): string[] {
  const out: string[] = []
  const [a1, m1, d1] = de.split('-').map(Number)
  const [a2, m2, d2] = ate.split('-').map(Number)
  const ini = Date.UTC(a1, m1 - 1, d1)
  const fim = Date.UTC(a2, m2 - 1, d2)
  const passo = ini <= fim ? 86_400_000 : -86_400_000
  for (let t = ini; passo > 0 ? t <= fim : t >= fim; t += passo) {
    const d = new Date(t)
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`)
  }
  return out
}

function decodificar(s: string): string {
  return s
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&rsquo;|&#8217;/g, "'")
    .replace(/&ordm;/g, 'º').replace(/&ordf;/g, 'ª')
    .replace(/&hellip;/g, '…')
    .replace(/&[a-z]+;/gi, ' ')
}

function visao(htmlBruto: string): string {
  let h = htmlBruto
  // 1) Corta a navegação/calendário do topo: começa no <h1>.
  const iH1 = h.search(/<h1[^>]*>/i)
  if (iH1 > 0) h = h.slice(iH1)
  // 2) Corta a partir da Homilia/Santo do dia (não é conteúdo da liturgia da Missa).
  const iHom = h.search(/Homilia do dia/i)
  if (iHom > 0) h = h.slice(0, iHom)
  return h
}

function paraTexto(h: string): string {
  return decodificar(
    h
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<div[^>]*id='div_apoiadores'[^>]*>[\s\S]*?<\/div>/gi, ' ')
      .replace(/<div[^>]*id="div_apoiadores"[^>]*>[\s\S]*?<\/div>/gi, ' ')
      .replace(/<button[\s\S]*?<\/button>/gi, ' ')
      // Preserva o que é conteúdo útil: vídeo do salmo e links (ex.: melodia do Gradual).
      .replace(/<iframe\b[^>]*\bsrc=['"]([^'"]+)['"][^>]*>[\s\S]*?<\/iframe>/gi, ' [VÍDEO: $1] ')
      .replace(/<a\b[^>]*\bhref=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/gi, (_m, href, txt) => {
        const t = String(txt).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
        return ` ${t ? t + ' ' : ''}[LINK: ${href}] `
      })
      .replace(/<strong\b[^>]*>/gi, ' **').replace(/<\/strong>/gi, '** ')
      .replace(/<\/?(?:p|div|li|ul|ol|tr|table|tbody|h[1-6]|section|article)\b[^>]*>/gi, '\n')
      .replace(/<br\s*\/?>|<hr\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/ ?\n ?/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  )
}

function main() {
  const data = arg('data')
  const de = arg('de')
  const ate = arg('ate')
  if (!data && !de) throw new Error('Informe --data AAAA-MM-DD ou --de/--ate AAAA-MM-DD.')
  for (const d of data ? [data] : listarDatas(de!, ate || de!)) {
    const p = resolve(HTML_DIR, `${d}.html`)
    console.log(`\n########## ${d} ##########`)
    if (!existsSync(p)) { console.log('(HTML ausente)'); continue }
    console.log(paraTexto(visao(readFileSync(p, 'utf8'))))
  }
}

main()
