import { getContext, setContext } from 'svelte'
import { listen } from './live'
import { account, Failure, read, send } from './api'
import { linked, sync, unlink, type Choice } from './sync'
import type { Account, Boards, Command, Dashboard } from './platform'

const context = Symbol.for('black-whale.games.club')
export function createClub() {
  return setContext(context, new Club())
}
export function club() {
  return getContext<Club>(context)
}
export function status(error: unknown) {
  return error instanceof Failure ? error.status : 503
}

class Club {
  user = $state<Account | null>(null)
  dashboard = $state<Dashboard | null>(null)
  boards = $state<Boards>()
  pending = $state(true)
  issue = $state(0)
  busy = $state(false)
  cloud = $state<'off' | 'busy' | 'synced' | 'conflict' | 'failed'>('off')
  revision = $state(0)
  cloudError = $state(0)
  unread = $derived(
    this.dashboard
      ? this.dashboard.invitations.length +
          this.dashboard.friends.reduce((n, f) => n + (f.state === 'received' ? 1 : f.unread), 0)
      : 0,
  )
  private stopped = false
  private lastBeat = 0
  private generation = 0

  private close = () => {}
  private connect() {
    this.close()
    if (this.stopped || !this.user) return
    this.close = listen(this.user.id, () => {
      if (document.hidden) return
      window.dispatchEvent(new Event('bw:inbox'))
      void this.refresh()
    })
  }
  start() {
    this.stopped = false
    const online = () => {
      if (!this.pending && !this.busy) void this.init()
    }
    window.addEventListener('online', online)
    void this.init()
    const poll = () => {
      if (!document.hidden && !this.pending && !this.busy) void this.refresh()
    }
    const timer = setInterval(poll, 8000)
    document.addEventListener('visibilitychange', poll)
    return () => {
      this.stopped = true
      this.close()
      window.removeEventListener('online', online)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', poll)
    }
  }
  async init() {
    this.pending = true
    this.issue = 0
    try {
      const user = await account()
      if (this.stopped) return
      if (this.user?.id !== user?.id) {
        this.generation++
        this.dashboard = null
        this.lastBeat = 0
        this.cloud = 'off'
      }
      this.user = user
      await this.refresh()
      this.connect()
      if (this.user && linked(this.user.id)) await this.synchronize(undefined, true)
      await this.loadBoards()
    } catch (e) {
      this.issue = status(e)
    } finally {
      this.pending = false
    }
  }
  async loadBoards() {
    this.boards = await read<Boards>('boards')
  }
  async refresh() {
    if (!this.user || this.stopped) return
    const id = this.user.id
    const request = ++this.generation
    try {
      if (Date.now() - this.lastBeat >= 20000) {
        await send(id, { action: 'pulse', game: null })
        this.lastBeat = Date.now()
      }
      const data = await read<Dashboard>('dashboard', { id })
      if (request !== this.generation || this.stopped) return
      this.dashboard = data
      if (this.issue >= 500) this.issue = 0
      this.checkRevision(data.backup?.revision ?? 0)
    } catch (e) {
      this.fail(e)
    }
  }
  private checkRevision(revision: number) {
    if (this.cloud === 'synced' && this.revision !== revision)
      void this.synchronize(undefined, true)
  }
  fail(e: unknown) {
    this.issue = status(e)
    if (this.issue === 401) {
      this.close()
      this.user = null
      this.dashboard = null
      this.cloud = 'off'
    }
  }
  async run<T = { ok: boolean }>(command: Command): Promise<T | undefined> {
    if (this.busy || !this.user) return
    this.busy = true
    this.issue = 0
    try {
      const result = await send<T>(this.user.id, command)
      await this.refresh()
      return result
    } catch (e) {
      this.fail(e)
    } finally {
      this.busy = false
    }
  }
  disable() {
    if (!this.user) return
    unlink(this.user.id)
    this.cloud = 'off'
  }
  async synchronize(choice?: Choice, automatic = false) {
    if (!this.user || this.stopped || this.cloud === 'busy') return
    this.cloud = 'busy'
    try {
      const outcome = await sync(this.user.id, choice, automatic)
      this.revision = outcome.revision
      this.cloud = outcome.state
      if (this.cloud === 'synced') await this.refresh()
    } catch (e) {
      this.cloudError = status(e)
      this.cloud = 'failed'
    }
  }
  changed() {
    if (this.cloud === 'synced') void this.synchronize(undefined, true)
  }
}
