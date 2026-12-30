import { readPlan, type Plan } from './atlas'
export type Listing = {
  id: string
  title: string
  restricted?: boolean
  listed: boolean
  chapter: number
  revision: number
  updated: string
  owner?: { alias: string }
}
export type Lists = {
  connected: boolean
  myId?: string
  shared: Listing[]
  trash: Listing[]
  more: boolean
  mine: Listing[]
  gallery: Listing[]
}
export type Remote = {
  id: string
  present?: string[]
  owner: boolean
  revision: number
  writable: boolean
  restricted?: boolean
  listed: boolean
  editKey?: string | null
  partial: boolean
  connected: boolean
  key?: string
}
export function onlineHash(id: string, key?: string | null) {
  return '#atlas=' + id + (key ? '.' + key : '')
}
export function remoteHash(hash: string) {
  const found = /^#atlas=([a-f0-9-]{36})(?:\.([a-zA-Z0-9_-]{43}))?$/.exec(hash)
  return found ? { id: found[1], key: found[2] } : null
}
export function problem(err: unknown, fr: boolean) {
  const lines: Record<number, string[]> = {
    400: ['Carte ou données invalides.', 'Invalid map or data.'],
    401: ['Connecte-toi avec ton compte Hunter.', 'Sign in to your Hunter account.'],
    403: [
      'Accès en écriture refusé. Conserve une copie locale.',
      'Edit access denied. Keep a local copy.',
    ],
    404: [
      'Carte indisponible à ce niveau de lecture ou supprimée.',
      'Map unavailable at this reading level or deleted.',
    ],
    409: [
      'Version modifiée ailleurs ou limite atteinte. Conserve une copie et rouvre la carte.',
      'Version conflict or map limit reached. Make a copy and reopen the map.',
    ],
    413: [
      'Carte trop volumineuse pour le partage en ligne (480 ko).',
      'Map too large for online sharing (480 KB).',
    ],
    422: [
      'Pseudo inconnu ou ambigu. Utilise l’identifiant affiché dans Mes cartes › En ligne.',
      'Unknown or ambiguous alias. Use the ID in My maps › Online.',
    ],
    429: [
      'Trop de requêtes. Réessaie dans une minute.',
      'Too many requests. Try again in a minute.',
    ],
  }
  return (
    lines[Number(err)]?.[fr ? 0 : 1] ??
    (fr ? 'Service en ligne indisponible.' : 'Online service unavailable.')
  )
}
export async function online<T>(body: Record<string, unknown>): Promise<T> {
  const raw = JSON.stringify(body)
  if (new Blob([raw]).size > 480000) throw 413
  const response = await fetch('/my-maps/online', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: raw,
    cache: 'no-store',
  })
  if (!response.ok) throw response.status
  return response.json()
}
export async function fetchMap(id: string, key?: string) {
  const { plan, ...info } = await online<Remote & { plan: Plan }>({ action: 'open', id, key })
  return { plan: readPlan(plan), info: { ...info, key } }
}
