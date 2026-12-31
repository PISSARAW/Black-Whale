import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'
export const centenarySounds: Record<string, (g: Graph, at: number) => void> = {
  loberry(g, at) {
    for (const hz of [214, 326, 444])
      swept(g, at + 0.19, {
        type: 'sine',
        from: hz * 0.52,
        to: hz,
        attack: 0.37,
        peak: 0.075,
        duration: 1.55,
        wobble: 6,
      })
    for (const i of [0, 1, 2])
      rush(g, at + 0.59 + i * 0.31, {
        cutoff: 3700,
        sweepTo: 340,
        attack: 0.004,
        duration: 0.093,
        peak: 0.239,
      })
  },
  barrigen(g, at) {
    for (let i = 0; i < 4; i++) {
      rush(g, at + 0.21 + i * 0.149, {
        cutoff: 1400,
        sweepTo: 6500,
        attack: 0.27,
        peak: 0.183,
        duration: 0.49,
      })
      swept(g, at + 0.69 + i * 0.149, {
        type: 'triangle',
        from: 323,
        to: 58,
        peak: 0.154,
        duration: 0.126,
      })
    }
    swept(g, at + 1.26, { type: 'sine', from: 118, to: 44, peak: 0.166, duration: 0.63 })
  },
  shedule(g, at) {
    rush(g, at + 0.18, { cutoff: 340, sweepTo: 3880, attack: 0.43, peak: 0.31, duration: 0.61 })
    for (const i of [0, 1, 2])
      swept(g, at + 0.71 + i * 0.236, {
        type: 'sine',
        from: 390 + i * 98,
        to: 587 + i * 147,
        peak: 0.111,
        duration: 0.21,
        release: 0.42,
      })
  },
  tenftory(g, at) {
    for (const hz of [1440, 2210, 3420])
      swept(g, at + 1.11, {
        type: 'sine',
        from: hz,
        to: hz * 0.97,
        peak: 0.059,
        duration: 0.077,
        release: 0.55,
      })
    for (let i = 0; i < 4; i++)
      rush(g, at + 0.32 + i * 0.26, {
        cutoff: 2650,
        sweepTo: 510,
        attack: 0.03,
        peak: 0.176,
        duration: 0.134,
      })
  },
  maor(g, at) {
    swept(g, at + 0.24, {
      type: 'triangle',
      from: 155,
      to: 63,
      wobble: 21,
      peak: 0.089,
      duration: 0.53,
    })
    for (let i = 0; i < 12; i++)
      swept(g, at + 0.45 + i * 0.087, {
        type: 'sine',
        from: 218 + i * 17,
        to: 721 + (i % 4) * 156,
        peak: 0.103,
        duration: 0.076,
        release: 0.09,
      })
  },
  vergei(g, at) {
    swept(g, at + 0.2, {
      type: 'triangle',
      from: 173,
      to: 61,
      wobble: 13,
      attack: 0.29,
      peak: 0.136,
      duration: 1.03,
    })
    rush(g, at + 0.69, { cutoff: 238, sweepTo: 2310, attack: 0.35, duration: 0.54, peak: 0.317 })
    impact(g, at + 1.26)
  },
  gelato(g, at) {
    for (const [i, hz] of [330, 392, 494, 587, 659, 784, 988].entries())
      swept(g, at + 0.36 + i * 0.153, { type: 'square', from: hz, peak: 0.046, duration: 0.072 })
    for (const hz of [659, 988, 1318])
      swept(g, at + 1.45, {
        type: 'triangle',
        from: hz,
        peak: 0.063,
        duration: 0.211,
        release: 0.28,
      })
  },
  'kakin-announcer'(g, at) {
    for (const [i, hz] of [392, 494, 587, 784].entries())
      for (const h of [1, 2])
        swept(g, at + 0.28 + i * 0.16, {
          type: 'triangle',
          from: hz * h * 0.975,
          to: hz * h,
          peak: 0.114 / h,
          duration: i === 3 ? 0.67 : 0.131,
          release: 0.23,
        })
    rush(g, at + 0.76, { cutoff: 4770, sweepTo: 480, attack: 0.009, peak: 0.42, duration: 0.36 })
    for (let i = 0; i < 9; i++)
      swept(g, at + 0.88 + i * 0.115, {
        type: 'sine',
        from: 1320 + (i % 4) * 220,
        peak: 0.035,
        duration: 0.071,
        release: 0.22,
      })
  },
}
