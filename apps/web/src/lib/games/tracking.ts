import { account, Failure, read, send } from './api'
import type { GameId } from './library'
import { uploadDuringPlay } from './sync'
import { explore } from './explore'
import { listen } from './live'
import { achievementsVisible } from './badges'
import { accountBook, collects, localBook, localTime, metricData, observe } from './journal'
import type { Account, Dashboard } from './platform'

function inbox(id: string) {
  let closed = false
  let pending = false
  async function refresh() {
    if (closed || pending || document.hidden) return
    pending = true
    try {
      const data = await read<Dashboard>('dashboard', { id })
      if (closed) return
      const messages = data.friends.reduce((n, f) => n + f.unread, 0)
      const friends = data.friends.filter((c) => c.state === 'received').length
      const invitations = data.invitations.length
      window.dispatchEvent(
        new CustomEvent('bw:mail', { detail: { messages, friends, invitations } }),
      )
    } catch {
      /* The activity pulse handles expired sessions. */
    } finally {
      pending = false
    }
  }
  const close = listen(id, refresh)
  const timer = setInterval(refresh, 45000)
  void refresh()
  return () => {
    closed = true
    clearInterval(timer)
    close()
  }
}

function session(game: GameId) {
  let player: Account | null | undefined
  let stop = () => {}
  let stopped = false
  let busy = false
  function reset() {
    stop()
    player = undefined
    window.dispatchEvent(
      new CustomEvent('bw:mail', { detail: { messages: 0, friends: 0, invitations: 0 } }),
    )
  }
  async function play(active: boolean) {
    if (player === undefined) player = await account()
    if (!player || stopped) return
    const current = player
    await send(current.id, { action: 'pulse', game: active ? game : null })
    if (stopped || player !== current) return
    if (!connected) {
      stop = inbox(current.id)
      connected = true
    }
    await uploadDuringPlay(current.id)
  }
  async function beat(active: boolean) {
    if (busy || stopped || document.hidden) return
    busy = true
    try {
      await play(active)
    } catch (e) {
      if (e instanceof Failure && e.status === 401) {
        reset()
        connected = false
      }
    } finally {
      busy = false
    }
  }
  let connected = false
  return {
    beat,
    id: () => player?.id,
    reconnect: () => {
      reset()
      connected = false
      void beat(true)
    },
    close: () => {
      stopped = true
      stop()
    },
  }
}

function journal(game: GameId, limit: number | null) {
  let sent = ''
  let running = false
  let closed = false
  async function update(id?: string) {
    if (running || closed || document.hidden || !achievementsVisible(game, limit)) return
    running = true
    try {
      const { playerProgress } = await import('../../routes/tour/modes/progress')
      if (closed) return
      const progress = metricData(playerProgress(limit))
      const local = localBook(observe(progress, [game]))
      const keys = local.awards.filter((s) => s.game === game).map((s) => s.badge)
      const signature = id + keys.join()
      if (!id || !collects(id) || sent === signature) return
      await accountBook(id, local, [game])
      sent = signature
    } catch {
      /* Retry on the next active tick, including after offline play. */
    } finally {
      running = false
    }
  }
  return {
    update,
    close: () => {
      closed = true
    },
  }
}

export function track(id: GameId, limit: number | null) {
  const remote = session(id)
  const badges = journal(id, limit)
  let active = Date.now(),
    last = active
  const touch = () => {
    active = Date.now()
  }
  const playing = () => !document.hidden && Date.now() - active < 90000
  function tick() {
    const now = Date.now()
    if (playing()) {
      explore(id, new URL(location.href))
      localTime(id, Math.floor((now - last) / 1000))
      void badges.update(remote.id())
    }
    last = now
  }
  function visibility() {
    last = Date.now()
    if (!document.hidden) {
      touch()
      void remote.beat(true)
    }
  }
  const events = ['pointerdown', 'keydown', 'touchstart', 'input', 'bw:pad']
  for (const name of events) window.addEventListener(name, touch, { passive: true })
  window.addEventListener('online', remote.reconnect)
  document.addEventListener('visibilitychange', visibility)
  explore(id, new URL(location.href))
  const timer = setInterval(() => remote.beat(playing()), 20000)
  const progress = setInterval(tick, 10000)
  const first = setTimeout(tick, 3200)
  void remote.beat(true)
  return () => {
    badges.close()
    remote.close()
    clearInterval(timer)
    clearInterval(progress)
    clearTimeout(first)
    window.removeEventListener('online', remote.reconnect)
    document.removeEventListener('visibilitychange', visibility)
    for (const name of events) window.removeEventListener(name, touch)
  }
}
