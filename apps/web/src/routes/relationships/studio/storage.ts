import type { Snapshot, Drawing, Access, Role, Peer } from './document'
const shelf = 'factions-boards'
function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(shelf, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('boards', { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
export async function library(action: 'list' | 'save' | 'delete', item?: Snapshot) {
  const db = await database()
  try {
    return await new Promise<Snapshot[]>((resolve, reject) => {
      const tx = db.transaction('boards', action === 'list' ? 'readonly' : 'readwrite')
      const s = tx.objectStore('boards')
      if (action === 'save') s.put(item)
      if (action === 'delete') s.delete(item!.id)
      const all = action === 'list' ? s.getAll() : null
      tx.oncomplete = () => resolve(all?.result ?? [])
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
export type Reply = {
  peers?: Peer[]
  doc?: Drawing
  rev: number
  role: Role
  access?: Access
  conflict?: boolean
}
export async function send(
  action: 'pull' | 'push' | 'create' | 'revoke',
  options: { access?: Access; rev?: number; doc?: Drawing; client?: string; selection?: string },
) {
  const { access, rev, doc, client, selection } = options
  const body = JSON.stringify({
    action,
    room: access?.room,
    key: access?.key,
    rev,
    doc,
    client,
    selection,
  })
  if (new Blob([body]).size > 480000) throw Error('413')
  const res = await fetch('/relationships/rooms', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
    signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw Error(String(res.status))
  return (await res.json()) as Reply
}
export function invite(access: Access, role: 'editor' | 'viewer', chapter: number) {
  const url = new URL(location.pathname, location.origin)
  url.searchParams.set('view', 'studio')
  url.searchParams.set('chapter', String(chapter))
  url.hash = 'board=' + access.room + '.' + access[role]
  return url.href
}
export function incoming() {
  const match = location.hash.match(/^#board=([a-f0-9]{48})\.([a-f0-9]{48})$/)
  return match ? { room: match[1], key: match[2], role: 'viewer' as const } : undefined
}
