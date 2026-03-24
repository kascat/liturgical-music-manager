import { defineEventHandler, readBody, sendStream, createError } from 'h3'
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

function isYouTubeUrl(url: string) {
  try {
    const u = new URL(url)
    return u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')
  } catch {
    return false
  }
}

function normalizeYouTubeUrl(url: string) {
  if (url.includes('/shorts/')) {
    return url.replace('/shorts/', '/watch?v=')
  }
  return url
}

function sanitizeFilename(name: string) {
  return name.replace(/[<>:"/\\|?*\x00-\x1F]/g, '').slice(0, 200)
}

function getCookiePath(): string | null {
  const cookiePath = path.resolve(process.cwd(), 'data/youtube-cookies.txt')
  return fs.existsSync(cookiePath) ? cookiePath : null
}

function runYtDlp(args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const proc = spawn('yt-dlp', args)

    let stderr = ''
    let stdout = ''

    proc.stdout.on('data', (data) => {
      const msg = data.toString()
      stdout += msg
      console.log('yt-dlp out:', msg)
    })

    proc.stderr.on('data', (data) => {
      const msg = data.toString()
      stderr += msg
      console.error('yt-dlp err:', msg)
    })

    const timeout = setTimeout(() => {
      proc.kill('SIGKILL')
    }, 2 * 60 * 1000)

    proc.on('close', (code) => {
      clearTimeout(timeout)
      if (code === 0) resolve()
      else reject(new Error(stderr || stdout || `Erro no download (code ${code})`))
    })
  })
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  let url = body?.url

  if (!url || !isValidUrl(url)) {
    return { error: 'URL inválida' }
  }

  const useYouTube = isYouTubeUrl(url)
  if (useYouTube) {
    url = normalizeYouTubeUrl(url)
  }

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-'))

  let cookiePath: string | null = null
  if (useYouTube && process.env.NODE_ENV === 'production') {
    cookiePath = getCookiePath()
  }

  try {
    // -------- pegar título --------
    const titleArgs = ['--get-title', url]
    if (cookiePath) titleArgs.unshift('--cookies', cookiePath)

    const getTitle = spawn('yt-dlp', titleArgs)

    let title = ''
    for await (const chunk of getTitle.stdout) {
      title += chunk.toString()
    }

    title = sanitizeFilename(title.trim())
    if (!title) title = `audio-${Date.now()}`

    const fileBase = path.join(tempDir, title)
    const outputTemplate = `${fileBase}.%(ext)s`

    // -------- args base --------
    const baseArgs: string[] = [
      '--js-runtimes', 'node',
      '--extractor-args', 'youtube:player_client=android,web_safari',
      '-f', 'bestaudio/best',
      '-x',
      '--audio-format', 'mp3',
      '--audio-quality', '128K',
      '--max-filesize', '50M',
      '--no-playlist',
      '-o', outputTemplate,
      url
    ]

    // -------- execução com fallback --------
    try {
      console.log('[download] tentativa SEM cookie')
      await runYtDlp(baseArgs)
    } catch (err1: any) {
      console.warn('[download] falhou sem cookie:', err1.message)

      if (cookiePath) {
        console.log('[download] tentando COM cookie:', cookiePath)

        await runYtDlp([
          '--cookies', cookiePath,
          ...baseArgs
        ])
      } else {
        throw err1
      }
    }

    // -------- localizar arquivo --------
    const files = fs.readdirSync(tempDir)
    const file = files.find(f => f.endsWith('.mp3'))

    if (!file) {
      throw new Error('Arquivo não gerado')
    }

    const filePath = path.join(tempDir, file)

    // -------- headers --------
    event.node.res.setHeader('Content-Type', 'audio/mpeg')
    event.node.res.setHeader('Content-Disposition', `attachment; filename="${file}"`)

    const stream = fs.createReadStream(filePath)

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
