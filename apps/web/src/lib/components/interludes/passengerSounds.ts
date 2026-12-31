import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'

export const passengerSounds: Record<string, (g: Graph, at: number) => void> = {
  'lynch-fullbokko'(g, at) {
    rush(g, at + 0.49, { cutoff: 370, sweepTo: 3400, attack: 0.16, peak: 0.32, duration: 0.23 })
    impact(g, at + 0.72)
    for (const i of [0, 1, 2, 3])
      for (const harmonic of [1, 2, 4]) {
        const hz = [176, 237, 196, 131][i] * harmonic
        swept(g, at + 0.89 + i * 0.208, {
          type: 'triangle',
          from: hz,
          to: hz * 0.8,
          peak: 0.105 / harmonic,
          attack: 0.029,
          duration: 0.18,
          wobble: 8,
        })
      }
  },
  furykov(g, at) {
    for (let i = 0; i < 6; i++)
      swept(g, at + 0.42 + 0.165 * i, {
        type: 'square',
        from: 330 + i * 66,
        peak: 0.045,
        duration: 0.049,
      })
    for (const hz of [659, 988, 1318])
      swept(g, at + 1.47, { type: 'sine', from: hz, peak: 0.068, duration: 0.17, release: 0.39 })
  },
  'prince-tubeppa'(g, at) {
    swept(g, at + 0.22, {
      type: 'triangle',
      from: 139,
      to: 81,
      wobble: 18,
      peak: 0.104,
      duration: 0.47,
    })
    for (let i = 0; i < 4; i++) {
      const when = at + 0.93 + i * 0.24
      swept(g, when, {
        type: 'sine',
        from: 239 + i * 45,
        to: 967 + i * 99,
        peak: 0.14,
        duration: 0.088,
      })
      swept(g, when + 0.055, {
        type: 'sine',
        from: 1532 + i * 99,
        peak: 0.043,
        duration: 0.09,
        release: 0.21,
      })
    }
  },
  yokotani(g, at) {
    for (let i = 0; i < 3; i++) {
      const when = at + 0.54 + i * 0.27
      swept(g, when, { type: 'triangle', from: 314, to: 61, peak: 0.24, duration: 0.12 })
      rush(g, when, { cutoff: 2550, sweepTo: 165, attack: 0.003, peak: 0.37, duration: 0.135 })
      swept(g, when + 0.053, { type: 'sine', from: 1320, to: 1150, peak: 0.058, duration: 0.074 })
    }
    for (const i of [0, 1, 2])
      swept(g, at + 1.34 + 0.19 * i, {
        type: 'sine',
        from: 180,
        to: 58,
        peak: 0.18,
        duration: 0.13,
      })
  },
  terebellum(g, at) {
    swept(g, at + 0.21, { type: 'sine', from: 1044, to: 182, peak: 0.11, duration: 0.4 })
    impact(g, at + 0.62)
    swept(g, at + 0.63, { type: 'triangle', from: 120, to: 811, peak: 0.11, duration: 0.49 })
    rush(g, at + 1.12, { cutoff: 6300, sweepTo: 210, attack: 0.004, peak: 0.56, duration: 0.39 })
    for (let i = 0; i < 8; i++)
      swept(g, at + 1.14 + i * 0.061, {
        type: 'sine',
        from: 1300 + i * 183,
        to: 770 + i * 95,
        peak: 0.054,
        duration: 0.078,
      })
  },
  voconte(g, at) {
    for (const i of [0, 1]) {
      const when = at + 0.55 + 0.6 * i
      swept(g, when, {
        type: 'triangle',
        from: i ? 141 : 623,
        to: i ? 623 : 141,
        peak: 0.105,
        duration: 0.45,
        wobble: 6,
      })
      rush(g, when, {
        cutoff: i ? 320 : 3300,
        sweepTo: i ? 3300 : 320,
        attack: 0.21,
        peak: 0.32,
        duration: 0.57,
      })
    }
    swept(g, at + 1.76, { type: 'triangle', from: 246, to: 59, peak: 0.22, duration: 0.14 })
  },
  kurton(g, at) {
    impact(g, at + 0.54)
    for (const hz of [52, 104, 156])
      swept(g, at + 0.56, {
        type: 'sawtooth',
        from: hz,
        to: hz * 3.1,
        peak: 0.042,
        wobble: 13,
        duration: 1.26,
      })
    rush(g, at + 1.12, { cutoff: 4350, sweepTo: 420, peak: 0.28, attack: 0.14, duration: 0.81 })
    swept(g, at + 1.14, {
      type: 'triangle',
      from: 1020,
      to: 438,
      peak: 0.073,
      duration: 0.41,
      wobble: 17,
    })
  },
  'prince-marayam'(g, at) {
    for (const hz of [86, 114, 172])
      swept(g, at + 0.52, {
        type: 'triangle',
        from: hz,
        to: hz * 0.51,
        attack: 0.31,
        duration: 0.83,
        wobble: 17,
        peak: 0.098,
      })
    rush(g, at + 0.54, { cutoff: 290, sweepTo: 1710, attack: 0.33, peak: 0.36, duration: 0.82 })
    for (const hz of [392, 587, 784])
      swept(g, at + 1.43, { type: 'sine', from: hz, peak: 0.068, duration: 0.16, release: 0.64 })
  },
}
