import {
  arenaIds,
  emptyBook,
  mergeBooks,
  validBook,
  validDraft,
  validProfile,
  type Notebook,
} from './notebook'

const endpoint = '/nen-academy/progress'
export type SaveStatus = 'loading' | 'guest' | 'saving' | 'saved' | 'offline' | 'memory'
type Snapshot = { id: string; revision: number; book: Notebook; diploma: boolean }
type Update = { book: Notebook; passed: boolean; id: string }
type Hooks = { load: (update: Update) => void; state: (status: SaveStatus) => void }
function local(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}
function deviceBook() {
  const item = local('academy-v1')
  const book = emptyBook()
  const graduated = item?.passed === true
  if (validBook(item)) return { ...item, passed: graduated && item.done.length === 10 }
  if (validProfile(item?.profile)) book.profile = item.profile
  if (Array.isArray(item?.done))
    book.done = Array.from({ length: 10 }, (_, i) => i).filter((i) => item.done.includes(i))
  const draft = local('nen-studio-v1')
  if (validDraft(draft)) book.drafts = [draft]
  return { ...book, passed: graduated && book.done.length === 10 }
}
function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
function victories() {
  const data = local('black-whale:arena-profile-v3')
  return arenaIds.filter((id) => data?.bestGrades?.[id] === 'S')
}
export function imported(book: Notebook) {
  const { passed: _, ...guest } = deviceBook()
  guest.arena = [...new Set([...guest.arena, ...victories()])]
  return mergeBooks(guest, book, emptyBook())
}
async function requestBook(): Promise<Snapshot | null> {
  const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(6000) })
  if (!response.ok) throw Error()
  const data = await response.json()
  if (data.id === null) return null
  if (!validBook(data.book)) throw Error()
  return data
}
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
function isNewer(next: Snapshot, remote: Snapshot) {
  return next.revision > remote.revision || next.diploma !== remote.diploma
}
const pendingKey = (id: string) => 'academy-pending:' + id

export function connect(hooks: Hooks) {
  let remote: Snapshot | null = null
  let current = emptyBook(),
    passed = false,
    closed = false,
    waiting = false,
    busy = false
  let timer: ReturnType<typeof setTimeout>
  function deliver() {
    if (!closed) hooks.load({ book: structuredClone(current), passed, id: remote?.id ?? '' })
  }
  async function start() {
    try {
      remote = await requestBook()
      if (remote) {
        const cached = local(pendingKey(remote.id))
        current =
          validBook(cached?.book) && validBook(cached?.base)
            ? mergeBooks(remote.book, cached.book, cached.base)
            : remote.book
        current = withArena(current, remote.id)
        passed = remote.diploma
        if (passed) current = { ...current, done: Array.from({ length: 10 }, (_, i) => i) }
        hooks.state('saved')
      } else guest()
    } catch {
      guest()
      hooks.state('offline')
    }
    deliver()
    schedule()
  }
  function guest() {
    const { passed: graduated, ...book } = deviceBook()
    current = { ...book, arena: [...new Set([...book.arena, ...victories()])] }
    store('academy-arena-seen', null)
    passed = graduated
    hooks.state(store('academy-v1', { ...current, passed }) ? 'guest' : 'memory')
  }
  function change(book: Notebook, diploma: boolean) {
    if (equal(current, book) && passed === diploma) return
    current = structuredClone(book)
    passed = diploma
    if (!remote) {
      if (!store('academy-v1', { ...book, passed })) hooks.state('memory')
      return
    }
    schedule()
  }
  function schedule() {
    if (!remote) return
    if (!busy && equal(remote.book, current)) {
      clearTimeout(timer)
      waiting = false
      store(pendingKey(remote.id), null)
      hooks.state('saved')
      return
    }
    store(pendingKey(remote.id), { base: remote.book, book: current })
    waiting = true
    hooks.state('saving')
    clearTimeout(timer)
    timer = setTimeout(() => void flush(), 280)
  }
  function reconcile(next: Snapshot) {
    if (!remote || remote.id !== next.id) throw Error()
    current = mergeBooks(next.book, current, remote.book)
    if (next.diploma) current.done = Array.from({ length: 10 }, (_, i) => i)
    remote = next
    passed = passed || next.diploma
    deliver()
  }
  async function flush() {
    if (!remote || busy || !waiting) return
    const { id, revision } = remote,
      book = current
    busy = true
    waiting = false
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, revision, book }),
      })
      if (response.status === 409) {
        const next = await requestBook()
        if (!next) throw Error()
        reconcile(next)
      } else {
        if (!response.ok) throw Error()
        remote = { ...remote, revision: (await response.json()).revision, book }
      }
      busy = false
      schedule()
    } catch {
      waiting = true
      hooks.state('offline')
      busy = false
    }
  }
  async function refresh() {
    if (!remote || busy) return
    if (waiting) return flush()
    try {
      const next = await requestBook()
      if (!next || remote.id !== next.id) {
        location.reload()
        return
      }
      if (busy || waiting) return
      if (isNewer(next, remote)) {
        reconcile(next)
        schedule()
      } else hooks.state('saved')
    } catch {
      hooks.state('offline')
    }
  }
  const push = () => void flush()
  window.addEventListener('pagehide', push)
  window.addEventListener('online', refresh)
  window.addEventListener('focus', refresh)
  void start()
  return {
    change,
    retry: () => (remote ? refresh() : location.reload()),
    close() {
      closed = true
      clearTimeout(timer)
      push()
      window.removeEventListener('pagehide', push)
      window.removeEventListener('online', refresh)
      window.removeEventListener('focus', refresh)
    },
  }
}

function withArena(book: Notebook, id: string) {
  const wins = victories()
  const previous = local('academy-arena-seen')
  store('academy-arena-seen', { id, wins })
  if (previous?.id !== id || !Array.isArray(previous.wins)) return book
  const earned = wins.filter((win) => !previous.wins.includes(win))
  return earned.length ? { ...book, arena: [...new Set([...book.arena, ...earned])] } : book
}
