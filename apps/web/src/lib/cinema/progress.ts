import { YOUTUBE_EMBED_ORIGIN } from './youtube'

type Save = (at: number) => void
export function playbackClock(seconds: number, save: Save) {
  let latest = 0
  let previous = -1
  let lastWrite = 0
  function flush() {
    if (latest === previous || latest < 0) return
    if (latest === 0 && previous < 0) return
    save(latest)
    previous = latest
    lastWrite = Date.now()
  }
  function time(at: number) {
    if (!Number.isFinite(at) || at < 0 || at > seconds + 2) return
    latest = Math.floor(at)
    if (latest < 2) return
    if (Date.now() - lastWrite >= 10000) flush()
  }
  function ended() {
    latest = 0
    previous = 0
    save(0)
  }
  return { time, ended, flush }
}
type Clock = ReturnType<typeof playbackClock>

function onLeave(clock: Clock) {
  const hide = () => {
    if (document.hidden) clock.flush()
  }
  document.addEventListener('visibilitychange', hide)
  window.addEventListener('pagehide', clock.flush)
  return () => {
    document.removeEventListener('visibilitychange', hide)
    window.removeEventListener('pagehide', clock.flush)
    clock.flush()
  }
}

export function nativeProgress(node: HTMLVideoElement, clock: Clock) {
  const leave = onLeave(clock)
  const time = () => {
    if (!node.paused) clock.time(node.currentTime)
  }
  node.addEventListener('timeupdate', time)
  node.addEventListener('pause', clock.flush)
  node.addEventListener('ended', clock.ended)
  return {
    destroy() {
      node.removeEventListener('timeupdate', time)
      node.removeEventListener('pause', clock.flush)
      node.removeEventListener('ended', clock.ended)
      leave()
    },
  }
}

type Info = { currentTime?: number; playerState?: number }
function delivery(event: MessageEvent, node: HTMLIFrameElement): Info | null {
  if (event.origin !== YOUTUBE_EMBED_ORIGIN || event.source !== node.contentWindow) return null
  try {
    const message = JSON.parse(event.data)
    if (message.event === 'onStateChange') return { playerState: message.info }
    if (message.event === 'infoDelivery') return message.info
  } catch {
    return null
  }
  return null
}

// Subscribe directly to the embedded player. No third-party script runs on the site.
export function youtubeProgress(node: HTMLIFrameElement, clock: Clock) {
  const leave = onLeave(clock)
  let playing = false
  function listen() {
    const target = node.contentWindow
    const send = (payload: object) =>
      target?.postMessage(JSON.stringify(payload), YOUTUBE_EMBED_ORIGIN)
    send({ event: 'listening', id: 1, channel: 'widget' })
    send({
      event: 'command',
      func: 'addEventListener',
      args: ['onStateChange'],
      id: 1,
      channel: 'widget',
    })
  }
  function receive(event: MessageEvent) {
    const info = delivery(event, node)
    if (!info) return
    if (info.playerState === 1) playing = true
    if (playing && typeof info.currentTime === 'number') clock.time(info.currentTime)
    if (info.playerState === 2 || info.playerState === 0) {
      playing = false
      if (info.playerState === 0) clock.ended()
      else clock.flush()
    }
  }
  window.addEventListener('message', receive)
  node.addEventListener('load', listen)
  listen()
  return {
    destroy() {
      node.removeEventListener('load', listen)
      window.removeEventListener('message', receive)
      leave()
    },
  }
}
