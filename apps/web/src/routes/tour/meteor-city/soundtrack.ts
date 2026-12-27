import { blend, musicDirector, type Theme } from './score'
import type { ListenerFrame } from './footfalls'

interface Stem {
  source: AudioBufferSourceNode
  gain: GainNode
  origin: number
  retire: number
}
function fade(stem: Stem, to: number, seconds: number) {
  const param = stem.gain.gain
  const now = stem.gain.context.currentTime
  const start = param.value
  param.cancelScheduledValues(now)
  param.setValueAtTime(start, now)
  for (let i = 1; i <= 48; i++)
    param.linearRampToValueAtTime(blend(start, to, i / 48), now + (seconds * i) / 48)
  stem.retire = to ? Infinity : now + seconds
}

export function soundtrack(ctx: AudioContext) {
  const director = musicDirector()
  const output = ctx.createGain()
  output.gain.value = 0.18
  output.connect(ctx.destination)
  const playing = new Map<Theme, Stem>()
  const positions = new Map<Theme, number>()
  let desired: Theme | undefined
  let request: AbortController | undefined
  let retry = 0,
    ducked = false

  function release(id: Theme, stem: Stem) {
    positions.set(id, (ctx.currentTime - stem.origin) % stem.source.buffer!.duration)
    stem.source.stop()
    stem.source.disconnect()
    stem.gain.disconnect()
    playing.delete(id)
  }
  function crossfade(id: Theme, buffer?: AudioBuffer) {
    if (buffer) {
      const source = ctx.createBufferSource(),
        gain = ctx.createGain()
      source.buffer = buffer
      source.loop = true
      gain.gain.value = 0
      source.connect(gain).connect(output)
      const offset = positions.get(id) ?? 0
      playing.set(id, { source, gain, origin: ctx.currentTime - offset, retire: Infinity })
      source.start(0, offset)
    }
    for (const [name, stem] of playing) fade(stem, name === id ? 1 : 0, 2.8)
  }
  async function select(id: Theme) {
    desired = id
    request?.abort()
    const controller = (request = new AbortController())
    if (playing.has(id)) return crossfade(id)
    try {
      const response = await fetch('/audio/meteor-score/' + id + '.mp3', {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error('Music ' + response.status)
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
      if (!controller.signal.aborted) crossfade(id, buffer)
    } catch (error) {
      if (controller.signal.aborted) return
      console.warn('Meteor City · musique', error)
      desired = undefined
      retry = ctx.currentTime + 5
    }
  }
  function update(v: ListenerFrame, speaking: boolean) {
    if (speaking !== ducked) {
      ducked = speaking
      output.gain.setTargetAtTime(speaking ? 0.067 : 0.18, ctx.currentTime, speaking ? 0.08 : 0.6)
    }
    for (const [id, stem] of playing) if (ctx.currentTime >= stem.retire) release(id, stem)
    const theme = director(v, ctx.currentTime)
    if (theme && theme !== desired && ctx.currentTime >= retry) void select(theme)
  }
  function stop() {
    request?.abort()
    desired = undefined
    for (const [id, stem] of playing) release(id, stem)
  }
  return { update, stop }
}
