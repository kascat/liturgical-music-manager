export interface LinkImpressao {
  id: number
  url: string
  tipo: string
  descricao?: string | null
  exibirVisualizacao?: boolean
  exibirPartitura?: boolean
}

export interface CantoImpressao {
  id: number
  nome: string
  artistas?: string | null
  momentos?: string | null
  cifra?: string | null
  fonteBiblica?: string | null
  ritmo?: string | null
  links?: LinkImpressao[]
}

export interface OpcoesImpressao {
  cifra: boolean
  ritmo: boolean
  momento: boolean
  artista: boolean
  fonteBiblica: boolean
}

export type ModoVisualizacao = 'letra' | 'cifra' | 'partitura'
