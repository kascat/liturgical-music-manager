import { defineEventHandler, readBody, sendStream } from 'h3'
import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import os from 'os'

function isValidUrl(url: string) {
  try {
    const u = new URL(url)
    return ['http:', 'https:'].includes(u.protocol)
  } catch {
    return false
  }
}

function sanitizeFilename(name: string) {
  return name.replace(/[<>:"/\\|?*\x00-\x1F]/g, '').slice(0, 200)
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const url = body?.url

  if (!url || !isValidUrl(url)) {
    return { error: 'URL inválida' }
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-'))

  try {
    // pega nome original primeiro
    const getTitle = spawn('yt-dlp', ['--get-title', url])
    let title = ''

    for await (const chunk of getTitle.stdout) {
      title += chunk.toString()
    }

    title = sanitizeFilename(title.trim())

    if (!title) {
      title = `audio-${Date.now()}`
    }

    const fileBase = path.join(tempDir, title)
    const outputTemplate = `${fileBase}.%(ext)s`

    // comando principal
    const args = [
      '-x',
      '--audio-format', 'mp3',
      '--audio-quality', '128K',
      '--max-filesize', '50M',
      '--no-playlist',
      '-o', outputTemplate,
      url
    ]

    const proc = spawn('yt-dlp', args)

    // timeout (ex: 2 minutos)
    const timeout = setTimeout(() => {
      proc.kill('SIGKILL')
    }, 2 * 60 * 1000)

    await new Promise((resolve, reject) => {
      proc.on('close', (code) => {
        clearTimeout(timeout)
        if (code === 0) resolve(true)
        else reject(new Error('Erro no download'))
      })
    })

    // encontrar arquivo gerado
    const files = fs.readdirSync(tempDir)
    const file = files.find(f => f.endsWith('.mp3'))

    if (!file) {
      throw new Error('Arquivo não gerado')
    }

    const filePath = path.join(tempDir, file)

    // headers
    event.node.res.setHeader('Content-Type', 'audio/mpeg')
    event.node.res.setHeader(
      'Content-Disposition',
      `attachment; filename="${file}"`
    )

    const stream = fs.createReadStream(filePath)

    // remove depois que terminar
    stream.on('close', () => {
      try {
        fs.unlinkSync(filePath)
        fs.rmdirSync(tempDir)
      } catch {}
    })

    return sendStream(event, stream)

  } catch (err: any) {
    console.error('ERRO DOWNLOAD:', err)

    try {
      fs.rmSync(tempDir, { recursive: true, force: true })
    } catch {}

    throw createError({
      statusCode: 500,
      statusMessage: err.message || 'Erro no download'
    })
  }
})
