import { getContext, setContext } from 'svelte'
import { emptyLibrary, readLibrary, updateLibrary, type Change } from './library'

const scope = Symbol('cinema')
const storage = 'black-whale.cinema.v1'
const endpoint = '/hunter/cinema'

export class CinemaSession {
  data = $state(emptyLibrary())
  id = $state<string | null>(null)
  ready = $state(false)
  failed = $state(false)
  private pending: Change[] = []
  private sending = false

  async load() {
    this.failed = false
    this.ready = false
    try {
      const response = await fetch(endpoint, { cache: 'no-store' })
      if (!response.ok) throw new Error()
      const { id, library } = await response.json()
      this.id = id
      this.data = id ? readLibrary(library) : this.device()
      this.ready = true
    } catch {
      this.failed = true
    }
  }

  private device() {
    try {
      return readLibrary(JSON.parse(localStorage.getItem(storage) ?? '{}'))
    } catch {
      return emptyLibrary()
    }
  }

  change(change: Change) {
    if (!this.ready) return
    this.data = updateLibrary(this.data, change)
    if (this.id) {
      this.pending.push(change)
      void this.sync()
      return
    }
    try {
      localStorage.setItem(storage, JSON.stringify(this.data))
      this.failed = false
    } catch {
      this.failed = true
    }
  }

  async sync() {
    if (this.sending) return
    this.sending = true
    try {
      while (this.pending.length) {
        const response = await fetch(endpoint, {
          method: 'POST',
          keepalive: true,
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ id: this.id, change: this.pending[0] }),
        })
        if (response.status === 401 || response.status === 400) {
          this.pending = []
          await this.load()
          this.failed = true
          return
        }
        if (!response.ok) throw new Error()
        const { library } = await response.json()
        this.pending.shift()
        if (!this.pending.length) this.data = readLibrary(library)
        this.failed = false
      }
    } catch {
      this.failed = true
    } finally {
      this.sending = false
    }
  }

  retry() {
    if (this.pending.length) void this.sync()
    else if (!this.ready || this.id) void this.load()
    else {
      try {
        localStorage.setItem(storage, JSON.stringify(this.data))
        this.failed = false
      } catch {
        this.failed = true
      }
    }
  }
}
export const createCinemaSession = () => setContext(scope, new CinemaSession())
export const cinemaSession = () => getContext<CinemaSession>(scope) ?? new CinemaSession()
