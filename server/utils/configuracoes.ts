import fs from 'fs'
import path from 'path'
import { prisma } from '~/server/utils/prisma'

const CONFIG_ID = 1

export interface ConfiguracaoValores {
  exibirLiturgiaDia: boolean
  driveUrl: string
  driveEmail: string
}

export interface ConfiguracaoParcial {
  exibirLiturgiaDia?: boolean
  driveUrl?: string | null
  driveEmail?: string | null
}

function lerDriveLegado(): { driveUrl: string; driveEmail: string } | null {
  try {
    const file = path.resolve(process.cwd(), 'data/drive-config.json')
    if (!fs.existsSync(file)) return null
    const json = JSON.parse(fs.readFileSync(file, 'utf8'))
    return {
      driveUrl: typeof json.driveUrl === 'string' ? json.driveUrl : '',
      driveEmail: typeof json.email === 'string' ? json.email : '',
    }
  } catch {
    return null
  }
}

export async function obterConfiguracoes(): Promise<ConfiguracaoValores> {
  let cfg = await prisma.configuracao.findUnique({ where: { id: CONFIG_ID } })

  if (!cfg) {
    const legado = lerDriveLegado()
    cfg = await prisma.configuracao.create({
      data: {
        id: CONFIG_ID,
        exibirLiturgiaDia: true,
        driveUrl: legado?.driveUrl || null,
        driveEmail: legado?.driveEmail || null,
      },
    })
  } else if (!cfg.driveUrl && !cfg.driveEmail) {
    // Migração única do antigo data/drive-config.json para o banco.
    const legado = lerDriveLegado()
    if (legado && (legado.driveUrl || legado.driveEmail)) {
      cfg = await prisma.configuracao.update({
        where: { id: CONFIG_ID },
        data: {
          driveUrl: legado.driveUrl || null,
          driveEmail: legado.driveEmail || null,
        },
      })
    }
  }

  return {
    exibirLiturgiaDia: cfg.exibirLiturgiaDia,
    driveUrl: cfg.driveUrl || '',
    driveEmail: cfg.driveEmail || '',
  }
}

export async function salvarConfiguracoes(data: ConfiguracaoParcial): Promise<ConfiguracaoValores> {
  const update: Record<string, unknown> = {}
  if (data.exibirLiturgiaDia !== undefined) update.exibirLiturgiaDia = data.exibirLiturgiaDia
  if (data.driveUrl !== undefined) update.driveUrl = data.driveUrl || null
  if (data.driveEmail !== undefined) update.driveEmail = data.driveEmail || null

  const cfg = await prisma.configuracao.upsert({
    where: { id: CONFIG_ID },
    create: {
      id: CONFIG_ID,
      exibirLiturgiaDia: data.exibirLiturgiaDia ?? true,
      driveUrl: data.driveUrl || null,
      driveEmail: data.driveEmail || null,
    },
    update,
  })

  return {
    exibirLiturgiaDia: cfg.exibirLiturgiaDia,
    driveUrl: cfg.driveUrl || '',
    driveEmail: cfg.driveEmail || '',
  }
}
