/**
 * Valida os JSONs de conteúdo litúrgico (v3) na pasta de trabalho.
 *
 * Uso:
 *   npx tsx scripts/validar-conteudo-liturgia.ts [--dir=data/liturgia/conteudo]
 */
import { resolve } from 'node:path'
import { carregarDiretorio, validarArquivo } from './lib/liturgia-conteudo'

const dirArg =
  process.argv.find((a) => a.startsWith('--dir='))?.split('=')[1] || 'data/liturgia/conteudo'
const dir = resolve(dirArg)
const arquivos = carregarDiretorio(dir)
let totalErros = 0
let totalAvisos = 0
const detalhes: any[] = []
for (const a of arquivos) {
  const { erros, avisos } = validarArquivo(a)
  totalErros += erros.length
  totalAvisos += avisos.length
  if (erros.length || avisos.length) {
    detalhes.push({ arquivo: a.arquivo.replace(process.cwd() + '/', ''), slug: a.slug, tipo: a.tipo, itens: a.itens.length, erros, avisos })
  }
}
console.log(JSON.stringify({ dir, arquivos: arquivos.length, dias: arquivos.filter((a) => a.tipo === 'dia').length, comuns: arquivos.filter((a) => a.tipo === 'comum').length, erros: totalErros, avisos: totalAvisos }, null, 2))
for (const d of detalhes) {
  console.log(`\n## ${d.arquivo} (${d.slug}, ${d.itens} itens)`)
  for (const e of d.erros) console.log(`ERRO: ${e}`)
  for (const a of d.avisos) console.log(`AVISO: ${a}`)
}
process.exitCode = totalErros ? 1 : 0
