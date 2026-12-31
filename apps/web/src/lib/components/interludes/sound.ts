import { centenarySounds } from './centenarySounds'
import { deckSounds } from './deckSounds'
import { householdSounds } from './householdSounds'
import { voyageSounds } from './voyageSounds'
import { witnessSounds } from './witnessSounds'
import { watchSounds } from './watchSounds'
import { passengerSounds } from './passengerSounds'
import { expeditionSounds } from './expeditionSounds'
import { techniqueSounds } from './techniqueSounds'
import { hatsuAudioGraph, type Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { audioLevel } from '@black-whale/scene-kit/audio/output'

// A shared two-note entrance, then the sounds of the gesture on the 2.4 s timeline.
export function score(g: Graph, slug: string, at: number) {
  rush(g, at, { cutoff: 360, sweepTo: 2800, attack: 0.065, duration: 0.18, peak: 0.26 })
  for (const [delay, hz] of [
    [0, 440],
    [0.09, 659],
  ]) {
    swept(g, at + delay, { type: 'triangle', from: hz, peak: 0.105, duration: 0.14, release: 0.38 })
  }
  const extra = accents[slug]
  if (extra) return extra(g, at)
  switch (slug) {
    case 'kurapika':
      chain(g, at)
      break
    case 'hisoka':
      texture(g, at)
      break
    case 'illumi':
      needles(g, at)
      break
    case 'bonolenov-ndongo':
      dance(g, at)
      break
    case 'prince-woble':
      for (const [i, hz] of [539, 492, 518].entries()) sob(g, at + i * 0.8, hz)
  }
}

// Breath and a vibrating vowel, rising and breaking as the mouth opens.
function sob(g: Graph, at: number, hz: number) {
  rush(g, at, { cutoff: 1400, sweepTo: 3100, peak: 0.14, attack: 0.09, duration: 0.24 })
  for (const [i, level] of [0.085, 0.065, 0.028, 0.032, 0.018, 0.009].entries()) {
    const n = i + 1
    const osc = g.context.createOscillator()
    g.registerSource?.(osc)
    const gain = g.context.createGain()
    osc.connect(gain)
    gain.connect(g.oneShotTarget ?? g.muffle)
    for (let k = 0; k <= 32; k++) {
      const p = k / 32
      const time = at + 0.08 + p * 0.65
      const pitch = hz * (0.78 + 0.31 * Math.sin(Math.PI * p) - 0.09 * p + 0.022 * Math.sin(p * 32))
      osc.frequency.linearRampToValueAtTime(n * pitch, time)
      gain.gain.linearRampToValueAtTime(
        level * Math.sin(Math.PI * p) ** 1.5 * (0.86 + 0.14 * Math.cos(p * 33)),
        time,
      )
    }
    osc.start(at + 0.08)
    osc.stop(at + 0.74)
  }
}

export function playSound(slug: string, signal: AbortSignal, start: number) {
  if (signal.aborted || !audioLevel('effects')) return
  const graph = hatsuAudioGraph()
  if (!graph) return
  const { context } = graph
  const gate = context.createGain()
  gate.connect(graph.muffle)
  const sources: AudioScheduledSourceNode[] = []
  const stop = () => {
    const now = context.currentTime
    gate.gain.setTargetAtTime(0, now, 0.008)
    for (const source of sources) source.stop(now + 0.04)
    window.setTimeout(() => gate.disconnect(), 60)
  }
  signal.addEventListener('abort', stop, { once: true })
  const at = context.currentTime + Math.max(0, (start - performance.now()) / 1000)
  score(
    { ...graph, oneShotTarget: gate, registerSource: (source) => sources.push(source) },
    slug,
    at,
  )
}

function chain(g: Graph, at: number) {
  for (let i = 0; i < 6; i++) {
    const when = at + 0.21 + i * 0.057
    for (const partial of [1550, 2370, 3280]) {
      swept(g, when, {
        type: 'sine',
        from: partial + i * 67,
        peak: 0.033,
        attack: 0.001,
        duration: 0.035,
        release: 0.17,
      })
    }
  }
  rush(g, at + 0.24, {
    cutoff: 230,
    sweepTo: 3400,
    attack: 0.31,
    duration: 0.52,
    peak: 0.35,
    release: 0.51,
  })
  swept(g, at + 0.52, {
    type: 'sine',
    from: 184,
    to: 55,
    peak: 0.28,
    duration: 0.46,
    release: 0.68,
  })
  swept(g, at + 0.55, { type: 'sine', from: 1318, peak: 0.063, duration: 0.31, release: 1.26 })
}

function texture(g: Graph, at: number) {
  rush(g, at + 0.15, { cutoff: 5900, sweepTo: 650, attack: 0.2, duration: 0.63, peak: 0.27 })
  swept(g, at + 0.17, {
    type: 'triangle',
    from: 212,
    to: 820,
    attack: 0.18,
    duration: 0.54,
    peak: 0.14,
    wobble: 12,
  })
  for (const [i, hz] of [784, 988, 1175, 1568].entries()) {
    swept(g, at + 0.61 + i * 0.078, {
      type: 'sine',
      from: hz,
      peak: 0.092,
      duration: 0.13,
      release: 0.84,
    })
  }
}

function needles(g: Graph, at: number) {
  for (let i = 0; i < 9; i++) {
    const when = at + 0.26 + i * 0.049
    rush(g, when, { cutoff: 4600, sweepTo: 1800, peak: 0.22, duration: 0.054, attack: 0.002 })
    swept(g, when, {
      type: 'sine',
      from: 1380 + i * 146,
      to: 980 + i * 123,
      peak: 0.061,
      duration: 0.065,
      release: 0.16,
    })
  }
  swept(g, at + 0.54, {
    type: 'triangle',
    from: 320,
    to: 73,
    peak: 0.2,
    duration: 0.37,
    release: 0.69,
  })
  rush(g, at + 0.53, { cutoff: 1350, sweepTo: 190, peak: 0.3, duration: 0.38, release: 0.65 })
}

function dance(g: Graph, at: number) {
  for (const [i, hz] of [110, 165, 220, 330, 440, 660].entries()) {
    const when = at + 0.12 + i * 0.116
    swept(g, when, {
      type: 'sine',
      from: hz * 1.9,
      to: hz,
      peak: 0.19,
      duration: 0.1,
      release: 0.71,
    })
    rush(g, when, { cutoff: hz * 3, sweepTo: hz * 5, peak: 0.29, duration: 0.15, q: 3 })
  }
  rush(g, at + 0.18, {
    cutoff: 2300,
    sweepTo: 240,
    attack: 0.29,
    peak: 0.34,
    duration: 0.72,
    release: 0.52,
  })
}

const accents: Record<string, (g: Graph, at: number) => void> = {
  ...techniqueSounds,
  ...expeditionSounds,
  ...passengerSounds,
  ...watchSounds,
  ...witnessSounds,
  ...voyageSounds,
  ...householdSounds,
  ...deckSounds,
  ...centenarySounds,
  melody(g, at) {
    for (const [i, hz] of [659, 784, 880, 1175, 988].entries()) {
      const when = at + 0.13 + i * 0.36
      const duration = i === 4 ? 0.65 : 0.42
      rush(g, when, { cutoff: hz * 2.7, peak: 0.047, attack: 0.038, duration })
      for (const n of [1, 2, 3]) {
        const osc = g.context.createOscillator()
        const gain = g.context.createGain()
        g.registerSource?.(osc)
        osc.connect(gain)
        gain.connect(g.oneShotTarget ?? g.muffle)
        const peak = 0.14 / n ** 3
        gain.gain.setValueAtTime(0, when)
        gain.gain.linearRampToValueAtTime(peak, when + 0.05)
        gain.gain.linearRampToValueAtTime(peak * 0.73, when + duration - 0.12)
        gain.gain.linearRampToValueAtTime(0, when + duration)
        osc.frequency.setValueAtTime(hz * n * 0.978, when)
        for (let k = 1; k <= 20; k++)
          osc.frequency.linearRampToValueAtTime(
            hz * n * (1 + 0.004 * Math.sin(k * duration * 1.72)),
            when + (k * duration) / 20,
          )
        osc.start(when)
        osc.stop(when + duration)
      }
    }
  },
  'prince-kacho'(g, at) {
    for (const hz of [246, 251, 369])
      swept(g, at + 0.08, {
        type: 'sine',
        from: hz,
        to: hz * 0.38,
        attack: 0.35,
        duration: 1.9,
        peak: 0.09,
        wobble: 4,
      })
    for (const offset of [0.21, 0.38, 1.02, 1.21])
      swept(g, at + offset, { type: 'sine', from: 125, to: 51, peak: 0.24, duration: 0.19 })
    rush(g, at + 0.15, { cutoff: 3500, sweepTo: 340, attack: 0.42, duration: 1.75, peak: 0.25 })
  },
  'without-you'(g, at) {
    rush(g, at + 0.16, { cutoff: 1300, peak: 0.38, duration: 0.07 })
    swept(g, at + 0.18, {
      type: 'triangle',
      from: 328,
      to: 163,
      peak: 0.085,
      wobble: 17,
      wobbleHz: 19,
      duration: 0.66,
    })
    for (const [i, hz] of [523, 784, 1047, 1318].entries())
      swept(g, at + 0.48 + i * 0.13, {
        type: 'sine',
        from: hz,
        peak: 0.098,
        duration: 0.52,
        release: 0.84,
      })
  },
  'feitan-portor'(g, at) {
    for (const offset of [0.32, 0.58, 0.86]) {
      rush(g, at + offset - 0.12, {
        cutoff: 450,
        sweepTo: 6100,
        attack: 0.1,
        duration: 0.19,
        peak: 0.49,
      })
      swept(g, at + offset, {
        type: 'sine',
        from: 2350,
        to: 1510,
        peak: 0.077,
        duration: 0.13,
        release: 0.58,
      })
      swept(g, at + offset, { type: 'triangle', from: 215, to: 59, peak: 0.22, duration: 0.15 })
    }
  },
  'shizuku-murasaki'(g, at) {
    for (const hz of [116, 232, 348])
      swept(g, at + 0.05, {
        type: 'triangle',
        from: hz,
        to: hz * 1.75,
        attack: 0.28,
        duration: 2.1,
        peak: 0.11,
        wobble: 5,
      })
    for (let i = 0; i < 8; i++) {
      rush(g, at + i * 0.26, {
        cutoff: 430,
        sweepTo: 1950,
        attack: 0.18,
        duration: 0.45,
        peak: 0.24,
      })
      swept(g, at + 0.18 + i * 0.26, {
        type: 'sine',
        from: 712,
        to: 173,
        peak: 0.056,
        duration: 0.098,
      })
    }
  },
}
