export type CastGroup = 'players' | 'masters' | 'creatures' | 'outside'
export type CastSilhouette = 'small' | 'lean' | 'average' | 'broad' | 'creature'
export type CastRow = readonly [
  name: string,
  manga: string | null,
  ova: string | null,
  anime: string | null,
]

export type CastDetails = {
  personality: string
  behavior: string
  appearance: string
  delivery: string
  palette?: readonly [string, string, string]
  silhouette?: CastSilhouette
  hatsu?: readonly { name: string; description: string; source: string }[]
  reference?: string
}

export type CastCharacter = CastDetails & {
  id: string
  name: string
  group: CastGroup
  appearances: readonly [string | null, string | null, string | null]
}
