export const LINK_TIPOS = ['Cifra', 'Partitura', 'Audio', 'Video'] as const
export type LinkTipo = typeof LINK_TIPOS[number]

export const LINK_TIPO_ICONS: Record<string, string> = {
  Cifra: 'mdi:guitar-electric',
  Partitura: 'mdi:file-music-outline',
  Audio: 'mdi:music-note',
  Video: 'mdi:play-circle-outline',
}

export const LINK_TIPO_ICON_DEFAULT = 'mdi:link-variant'

export function linkTipoIcon(tipo: string): string {
  return LINK_TIPO_ICONS[tipo] || LINK_TIPO_ICON_DEFAULT
}
