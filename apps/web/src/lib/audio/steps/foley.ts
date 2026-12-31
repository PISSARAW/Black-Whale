import { earLocal, type Facing, type Offset } from '@black-whale/scene-kit/audio/ears'
import type { Footing } from '../../tour/footing'
import { renderFootstep } from './voices'

export interface WalkBus {
  context: BaseAudioContext
  dry: AudioNode
  send: AudioNode
  grit: AudioBuffer
}
export type Cue =
  | { kind: 'step'; offset: Offset; index: number; floor: Footing; blocked: boolean }
  | { kind: 'open' | 'close' | 'depart' | 'arrive'; offset: Offset }

function spatial(bus: WalkBus, cue: Cue, facing: Facing) {
  const ctx = bus.context
  const source = ctx.createGain()
  const blocked = cue.kind === 'step' && cue.blocked
  source.gain.value = blocked ? 0.12 : cue.kind === 'step' ? 0.48 : 0.72
  const low = ctx.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = blocked ? 520 : Math.min(16000, ctx.sampleRate * 0.45)
  low.Q.value = 0.45
  const panner = ctx.createPanner()
  panner.panningModel = 'HRTF'
  panner.distanceModel = 'inverse'
  panner.refDistance = 1.6
  panner.rolloffFactor = 0.88
  const p = earLocal(cue.offset, facing)
  panner.setPosition(p.x, p.y, p.z)
  source.connect(low)
  low.connect(panner)
  panner.connect(bus.dry)
  const reflection = ctx.createGain()
  reflection.gain.value = 0.38
  panner.connect(reflection)
  reflection.connect(bus.send)
  return source
}

function tone(
  target: AudioNode,
  at: number,
  note: { hz: number; end: number; level: number; duration: number },
) {
  const ctx = target.context
  const voice = ctx.createOscillator()
  const gain = ctx.createGain()
  voice.frequency.setValueAtTime(note.hz, at)
  voice.frequency.exponentialRampToValueAtTime(note.end, at + note.duration)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(note.level, at + 0.009)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + note.duration)
  voice.connect(gain)
  gain.connect(target)
  voice.start(at)
  voice.stop(at + note.duration)
}

function mechanism(bus: WalkBus, target: AudioNode, closing: boolean) {
  const at = bus.context.currentTime + 0.005
  const friction = bus.context.createBufferSource()
  friction.buffer = bus.grit
  const band = bus.context.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.setValueAtTime(closing ? 850 : 420, at)
  band.frequency.exponentialRampToValueAtTime(closing ? 340 : 900, at + 0.23)
  const level = bus.context.createGain()
  level.gain.setValueAtTime(0, at)
  level.gain.linearRampToValueAtTime(0.082, at + 0.065)
  level.gain.linearRampToValueAtTime(0, at + 0.28)
  friction.connect(band)
  band.connect(level)
  level.connect(target)
  friction.start(at, 0, 0.29)
  tone(target, at + (closing ? 0.23 : 0), {
    hz: closing ? 158 : 295,
    end: 79,
    level: 0.105,
    duration: 0.15,
  })
}

/** Every voice ends on the audio clock. No timers or looping sources survive a trip. */
export function renderCue(bus: WalkBus, cue: Cue, facing: Facing) {
  const dry = spatial(bus, cue, facing)
  if (cue.kind === 'step')
    return renderFootstep({ context: bus.context, grit: bus.grit, dry }, cue.index, {
      floor: cue.floor,
    })
  const at = bus.context.currentTime + 0.005
  if (cue.kind === 'arrive') {
    tone(dry, at, { hz: 784, end: 784, level: 0.064, duration: 0.43 })
    tone(dry, at + 0.14, { hz: 1046, end: 1046, level: 0.042, duration: 0.46 })
    return
  }
  if (cue.kind === 'depart') tone(dry, at, { hz: 74, end: 118, level: 0.08, duration: 0.55 })
  mechanism(bus, dry, cue.kind !== 'open')
}
