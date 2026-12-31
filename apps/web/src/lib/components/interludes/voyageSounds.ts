import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'

export const voyageSounds: Record<string, (g: Graph, at: number) => void> = {
  kanzai(g, at) {
    rush(g, at + 0.27, { cutoff: 820, sweepTo: 3400, attack: 0.23, duration: 0.58, peak: 0.31 })
    for (const when of [0.87, 1.08]) {
      swept(g, at + when, { type: 'triangle', from: 345, to: 73, peak: 0.207, duration: 0.117 })
      for (const hz of [1290, 2310])
        swept(g, at + when, { type: 'sine', from: hz, peak: 0.054, duration: 0.073, release: 0.39 })
    }
  },
  kaiser(g, at) {
    for (let i = 0; i < 3; i++)
      for (const offset of [0.19, 0.36]) {
        const when = at + 0.8 * i + offset
        swept(g, when, {
          type: 'sine',
          from: offset < 0.3 ? 138 : 111,
          to: 49,
          peak: offset < 0.3 ? 0.29 : 0.21,
          duration: 0.147,
        })
        rush(g, when, { cutoff: 430, sweepTo: 108, attack: 0.013, peak: 0.21, duration: 0.115 })
      }
  },
  danjin(g, at) {
    for (const i of [0, 1, 2])
      swept(g, at + 0.31 + i * 0.195, {
        type: 'sine',
        from: 452 + i * 96,
        to: 1510 + i * 160,
        wobble: 16,
        peak: 0.089,
        duration: 0.156,
      })
    for (const i of [0, 1, 2, 3])
      swept(g, at + 1.06 + i * 0.196, {
        type: 'sine',
        from: 240 + i * 47,
        to: 661 + i * 52,
        peak: 0.107,
        duration: 0.074,
        release: 0.108,
      })
  },
  myuhan(g, at) {
    for (let i = 0; i < 4; i++) {
      rush(g, at + 0.19 + i * 0.157, {
        cutoff: 1760,
        sweepTo: 7560,
        attack: 0.31,
        duration: 0.61,
        peak: 0.164,
      })
      swept(g, at + 0.97 + i * 0.115, {
        type: 'triangle',
        from: 379,
        to: 57,
        peak: 0.154,
        duration: 0.108,
      })
    }
  },
  'keni-wang'(g, at) {
    for (const hz of [104, 156, 214])
      swept(g, at + 0.18, {
        type: 'triangle',
        from: hz * 2.7,
        to: hz * 0.63,
        peak: 0.073,
        attack: 0.35,
        duration: 1.55,
        wobble: 5,
      })
    rush(g, at + 0.22, { cutoff: 3000, sweepTo: 160, attack: 0.47, peak: 0.35, duration: 1.18 })
    for (let i = 0; i < 4; i++)
      rush(g, at + 0.79 + i * 0.15, {
        cutoff: 1740,
        sweepTo: 220,
        attack: 0.005,
        peak: 0.19,
        duration: 0.08,
      })
  },
  hanal(g, at) {
    rush(g, at + 0.42, { cutoff: 230, sweepTo: 2700, attack: 0.15, peak: 0.31, duration: 0.22 })
    impact(g, at + 0.68)
    for (const [i, hz] of [162, 213, 167, 119].entries())
      for (const h of [1, 2, 4])
        swept(g, at + 0.86 + i * 0.207, {
          type: 'triangle',
          from: hz * h,
          to: hz * h * 0.77,
          attack: 0.04,
          duration: 0.176,
          peak: 0.117 / h,
          release: 0.126,
        })
  },
  'botobai-gigante'(g, at) {
    rush(g, at + 0.68, { cutoff: 340, sweepTo: 1920, attack: 0.16, peak: 0.21, duration: 0.23 })
    for (const delay of [0, 0.136, 0.286]) {
      const peak = 0.29 * Math.exp(-delay * 9)
      swept(g, at + 0.91 + delay, { type: 'triangle', from: 425, to: 113, peak, duration: 0.093 })
      rush(g, at + 0.91 + delay, {
        cutoff: 2760,
        sweepTo: 263,
        attack: 0.003,
        peak: peak * 1.7,
        duration: 0.122,
      })
    }
  },
  keeney(g, at) {
    for (const hz of [54, 108, 162])
      swept(g, at + 0.13, {
        type: 'sawtooth',
        from: hz,
        to: hz * 1.62,
        peak: 0.036,
        wobble: 11,
        duration: 2.08,
      })
    for (let i = 0; i < 3; i++)
      rush(g, at + 0.22 + i * 0.645, {
        cutoff: 2610,
        sweepTo: 456,
        peak: 0.32,
        attack: 0.19,
        duration: 0.69,
      })
  },
}
