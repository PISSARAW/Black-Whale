import { Failure, read, send } from './api'
import { gameAt } from './library'
import {
  normalize,
  reconcile,
  restore,
  snapshot,
  type Backup,
  type Base,
  type Saves,
} from './saves'

const key = 'black-whale:games:device:v1'
type Link = Base & { id: string }
export function linked(id: string): Link | null {
  try {
    const state = JSON.parse(localStorage.getItem(key) ?? 'null')
    return state?.id === id ? state : null
  } catch {
    return null
  }
}
export function unlink(id: string) {
  if (linked(id)) localStorage.removeItem(key)
}
async function fingerprint(data: Saves) {
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('')
}
export type Choice = { direction: 'push' | 'pull'; revision: number }
export type Outcome = { state: 'conflict' | 'synced' | 'off'; revision: number }
function finish(link: Link): Outcome {
  localStorage.setItem(key, JSON.stringify(link))
  return { state: 'synced', revision: link.revision }
}
async function push(link: Link, data: Saves) {
  const result = await send<{ revision: number }>(link.id, {
    action: 'save',
    revision: link.revision,
    data,
  })
  return finish({ ...link, revision: result.revision })
}

// Apply remote progress only in the launcher. An active game owns its in-memory state.
export async function sync(id: string, choice?: Choice, automatic = false): Promise<Outcome> {
  const marker = localStorage.getItem(key)
  const base = linked(id)
  if (automatic && !base) return { state: 'off', revision: 0 }
  const remote = await read<Backup | null>('backup', { id })
  const revision = remote?.revision ?? 0
  const cloud = normalize(remote?.data ?? {})
  const data = snapshot(localStorage)
  const [local, other] = await Promise.all([fingerprint(data), fingerprint(cloud)])
  if (
    localStorage.getItem(key) !== marker ||
    JSON.stringify(snapshot(localStorage)) !== JSON.stringify(data)
  )
    throw new Failure(409)
  return apply({ id, revision, cloud, data, local, other, base }, choice)
}
interface Comparison {
  id: string
  revision: number
  cloud: Saves
  data: Saves
  local: string
  other: string
  base: Base | null
}
function apply({ id, revision, cloud, data, local, other, base }: Comparison, choice?: Choice) {
  const direction = choice?.direction ?? reconcile(base, local, { revision, fingerprint: other })
  if (choice && choice.revision !== revision) throw new Failure(409)
  if (direction === 'push') return push({ id, revision, fingerprint: local }, data)
  if (direction === 'conflict' && (base || Object.keys(data).length))
    return { state: 'conflict' as const, revision }
  if (direction !== 'equal') download(cloud)
  return finish({ id, revision, fingerprint: other })
}

function download(cloud: Saves) {
  if (gameAt(new URL(location.href))) throw new Failure(409)
  restore(localStorage, cloud)
  window.dispatchEvent(new StorageEvent('storage'))
}

export async function uploadDuringPlay(id: string) {
  const base = linked(id)
  if (!base) return
  const data = snapshot(localStorage)
  const current = await fingerprint(data)
  if (base.fingerprint === current || linked(id)?.revision !== base.revision) return
  await push({ ...base, fingerprint: current }, data)
}
