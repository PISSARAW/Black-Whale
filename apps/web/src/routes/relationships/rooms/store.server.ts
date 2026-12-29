import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync, unlinkSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { error } from '@sveltejs/kit'
import { notify } from './live.server'
import { presence, forget } from './presence.server'
import { validDocument, type Drawing, type Role } from '../studio/document'
export type RequestData = {
  room?: string
  key?: string
  client?: string
  selection?: string
  rev?: number
  doc?: Drawing
  action: 'create' | 'pull' | 'push' | 'revoke'
}
type Room = { doc: Drawing; keys: Record<Role, string>; rev: number }
const token = () => randomBytes(24).toString('hex')
const storage = () =>
  resolve(process.env.FACTIONS_DATA_DIR ?? join(homedir(), '.black-whale', 'factions'))
function save(file: string, value: Room) {
  const temp = file + '.' + token()
  try {
    mkdirSync(storage(), { recursive: true, mode: 0o700 })
    writeFileSync(temp, JSON.stringify(value), { mode: 0o600, flag: 'wx' })
    renameSync(temp, file)
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code
    if (code !== 'EEXIST') rmSync(temp, { force: true })
    if (code === 'ENOSPC' || code === 'EDQUOT') error(507, 'Insufficient storage')
    throw e
  }
}
function check(doc: Drawing | undefined, cap: number) {
  if (!doc || !validDocument(doc) || doc.chapter < 0) error(400, 'Invalid board')
  if (doc.chapter > cap) error(403, 'Reading limit')
  return { name: doc.name, chapter: doc.chapter, items: doc.items, scenes: doc.scenes }
}
function open(file: string, req: RequestData) {
  let saved: Room
  try {
    saved = JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    error(404, 'Board unavailable')
  }
  const role = (['owner', 'editor', 'viewer'] as const).find((k) => req.key === saved.keys[k])
  if (!role) error(404, 'Board unavailable')
  return { role, saved }
}
function create(doc: Drawing) {
  const room = token()
  const keys = { owner: token(), editor: token(), viewer: token() }
  save(join(storage(), room + '.json'), { doc, keys, rev: 1 })
  return {
    access: { room, key: keys.owner, editor: keys.editor, viewer: keys.viewer, role: 'owner' },
    rev: 1,
    doc,
  }
}
function filename(room?: string) {
  if (typeof room !== 'string' || !/^[a-f0-9]{48}$/.test(room)) error(400, 'Invalid room')
  return join(storage(), room + '.json')
}
// Compare and commit synchronously on the web process. A stale writer must rebase.
export function exchange(req: RequestData, cap: number) {
  if (req.action === 'create') return create(check(req.doc, cap))
  const file = filename(req.room)
  const { role, saved } = open(file, req)
  if (saved.doc.chapter > cap) error(403, 'Reading limit')
  if (req.action === 'revoke') {
    if (role !== 'owner') error(403, 'Owner required')
    unlinkSync(file)
    forget(req.room!)
    notify(req.room!)
    return { rev: saved.rev, doc: saved.doc }
  }
  if (req.action === 'pull')
    return {
      role,
      rev: saved.rev,
      doc: req.rev === saved.rev ? undefined : saved.doc,
      peers: presence(req.room!, role, req),
    }
  if (req.action !== 'push' || role === 'viewer') error(403, 'Read only')
  return { ...commit(req, cap, { file, saved }), peers: presence(req.room!, role, req) }
}
function commit(req: RequestData, cap: number, { file, saved }: { file: string; saved: Room }) {
  if (req.rev !== saved.rev) return { conflict: true, rev: saved.rev, doc: saved.doc }
  const doc = check(req.doc, cap)
  if (doc.chapter !== saved.doc.chapter) error(400, 'Chapter mismatch')
  const rev = saved.rev + 1
  save(file, { ...saved, doc, rev })
  notify(req.room!, rev)
  return { rev, doc }
}
