import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'

import { impact } from './techniqueSounds'
export const expeditionSounds: Record<string, (g: Graph, at: number) => void> = {
  'beyond-netero'(g, at) {
    for (const hz of [82, 123, 169])
      swept(g, at + 0.12, {
        type: 'triangle',
        from: hz,
        to: hz * 1.52,
        attack: 0.71,
        duration: 0.94,
        peak: 0.08,
        wobble: 5,
      })
    impact(g, at + 1.05)
    swept(g, at + 1.06, {
      type: 'sine',
      from: 871,
      to: 414,
      peak: 0.083,
      duration: 0.41,
      release: 0.64,
    })
  },
  cluck(g, at) {
    for (let i = 0; i < 7; i++)
      rush(g, at + 0.23 + i * 0.2618, {
        cutoff: 3100,
        sweepTo: 340,
        attack: 0.042,
        duration: 0.17,
        peak: 0.27,
      })
    for (const offset of [0.31, 0.53, 1.36])
      swept(g, at + offset, {
        type: 'sine',
        from: 525,
        to: 318,
        peak: 0.093,
        duration: 0.17,
        wobble: 11,
      })
  },
  musse(g, at) {
    for (let i = 0; i < 3; i++) {
      const when = at + 0.58 + i * 0.34
      swept(g, when, {
        type: 'sine',
        from: 480 - i * 36,
        to: 315 - i * 23,
        attack: 0.041,
        peak: 0.145,
        duration: 0.23,
        release: 0.13,
        wobble: 7,
      })
      swept(g, when + 0.041, {
        type: 'sine',
        from: 1280,
        to: 1150,
        peak: 0.044,
        duration: 0.08,
        release: 0.37,
      })
    }
  },
  sayird(g, at) {
    for (let i = 0; i < 9; i++)
      rush(g, at + 0.1 + i * 0.072, {
        cutoff: 5600,
        sweepTo: 1730,
        attack: 0.004,
        duration: 0.04,
        peak: 0.13,
      })
    swept(g, at + 0.4, {
      type: 'sine',
      from: 310,
      to: 1230,
      attack: 0.27,
      peak: 0.085,
      duration: 0.46,
    })
    swept(g, at + 0.86, { type: 'triangle', from: 920, to: 177, peak: 0.16, duration: 0.12 })
    swept(g, at + 0.95, {
      type: 'sine',
      from: 186,
      to: 318,
      peak: 0.065,
      duration: 0.83,
      wobble: 15,
    })
  },
  longhi(g, at) {
    rush(g, at + 0.17, { cutoff: 1100, sweepTo: 4700, attack: 0.12, duration: 0.4, peak: 0.23 })
    for (let i = 0; i < 6; i++)
      rush(g, at + 0.47 + i * 0.1, {
        cutoff: 4300,
        sweepTo: 1600,
        attack: 0.012,
        duration: 0.078,
        peak: 0.155,
      })
    impact(g, at + 1.32)
    swept(g, at + 1.33, { type: 'sine', from: 1174, peak: 0.068, duration: 0.12, release: 0.54 })
  },
  'prince-momoze'(g, at) {
    for (const when of [0.48, 1.15]) {
      for (const i of [1, 2, 3]) {
        swept(g, at + when, {
          type: 'sine',
          from: 508 * i,
          to: 420 * i,
          peak: 0.096 / i,
          duration: 0.13,
        })
        swept(g, at + when + 0.16, {
          type: 'sine',
          from: 415 * i,
          to: 752 * i,
          peak: 0.11 / i,
          duration: 0.23,
          wobble: 9,
        })
      }
    }
  },
  'prince-luzurus'(g, at) {
    for (const hz of [988, 1480, 1976])
      swept(g, at + 0.22, { type: 'sine', from: hz, peak: 0.052, duration: 0.15, release: 0.55 })
    for (let i = 0; i < 11; i++)
      rush(g, at + 0.52 + 0.055 * i, {
        cutoff: 4700,
        sweepTo: 580,
        attack: 0.003,
        duration: 0.048,
        peak: 0.21,
      })
    impact(g, at + 1.16)
    swept(g, at + 1.18, {
      type: 'triangle',
      from: 168,
      to: 59,
      peak: 0.12,
      duration: 0.47,
      wobble: 16,
    })
  },
  'prince-salesale'(g, at) {
    for (let i = 0; i < 3; i++) {
      const when = at + 0.47 + i * 0.45
      rush(g, when, { cutoff: 470, sweepTo: 2200, peak: 0.31, attack: 0.19, duration: 0.66 })
      swept(g, when, {
        type: 'sine',
        from: 121 + i * 18,
        to: 65,
        peak: 0.11,
        duration: 0.39,
        wobble: 8,
      })
    }
  },
}
