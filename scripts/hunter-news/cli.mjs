import { readFile, mkdir, rename, writeFile, rm } from 'node:fs/promises'
import { credentials, client, poll, approve } from './monitor.mjs'
const dir = '/var/lib/black-whale/state/hunter-news'
const file = dir + '/state.json'
const [action, id, kind] = process.argv.slice(2)
const now = Date.now()
async function read() {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (e) {
    if (e.code === 'ENOENT') return { items: [] }
    throw e
  }
}
async function save(state) {
  await writeFile(file + '.tmp', JSON.stringify(state), { mode: 0o600 })
  await rename(file + '.tmp', file)
}
async function run() {
  await mkdir(dir, { recursive: true, mode: 0o700 })
  if (action === 'purge') {
    await rm(file, { force: true })
    await rm(file + '.tmp', { force: true })
    return
  }
  const state = await read()
  if (action === 'remove') return save({ ...state, items: state.items.filter((p) => p.id !== id) })
  const config = credentials(process.env, now)
  const ctx = { config, api: client(config), now }
  if (action === 'list') {
    if (!(state.expires > now)) throw Error('Refresh first')
    for (const item of state.items)
      console.log(item.kind ?? 'review', item.created, 'https://x.com/i/status/' + item.id)
    return
  }
  if (action === 'approve') return save(await approve(ctx, state, { id, kind }))
  if (action !== 'poll') throw Error('Unknown command')
  const next = await poll(ctx, state)
  await save(next)
  const pending = next.items.filter((p) => !p.kind).length
  if (pending) console.log('Hunter News · ' + pending + ' publication(s) à vérifier')
}
try {
  await run()
} catch {
  // Fail closed on any API, permission or parsing failure. Keep the cursor for recovery.
  if (action === 'poll' || action === 'approve') {
    const state = await read().catch(() => ({ items: [] }))
    await save({
      ...state,
      items: state.items.filter((p) => Date.parse(p.created) > now - (p.kind ? 7 : 1) * 86400000),
      expires: 0,
    })
  }
  console.error(
    'Hunter News unavailable. Check approval, account, credentials, API quota and command.',
  )
  process.exitCode = 1
}
