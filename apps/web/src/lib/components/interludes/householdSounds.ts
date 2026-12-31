import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'

export const householdSounds: Record<string, (g: Graph, at: number) => void> = {
  'unma-hui-guo-rou'(g, at) {
    for (const hz of [73, 98, 147])
      swept(g, at + 0.19, {
        type: 'triangle',
        from: hz * 1.41,
        to: hz,
        attack: 0.47,
        peak: 0.092,
        wobble: 9,
        duration: 1.75,
      })
    for (let i = 0; i < 3; i++)
      rush(g, at + 0.34 + i * 0.54, {
        cutoff: 2300,
        sweepTo: 190,
        attack: 0.071,
        duration: 0.36,
        peak: 0.31,
      })
  },
  'duazul-hui-guo-rou'(g, at) {
    for (let i = 0; i < 11; i++)
      swept(g, at + 0.29 + i * 0.143, {
        type: 'sine',
        from: 211 + i * 29,
        to: 515 + i * 46,
        peak: 0.074,
        duration: 0.11,
        release: 0.17,
      })
    rush(g, at + 0.23, { cutoff: 315, sweepTo: 1270, attack: 0.52, duration: 1.6, peak: 0.182 })
  },
  'tang-zhao-li-hui-guo-rou'(g, at) {
    for (let i = 0; i < 8; i++)
      swept(g, at + 0.25 + i * 0.098, {
        type: 'triangle',
        from: 653,
        to: 321,
        duration: 0.046,
        peak: 0.092,
      })
    for (const hz of [1300, 2077, 3190])
      swept(g, at + 1.41, {
        type: 'sine',
        from: hz,
        to: hz * 0.98,
        peak: 0.062,
        duration: 0.08,
        release: 0.56,
      })
  },
  'katrono-hui-guo-rou'(g, at) {
    for (let i = 0; i < 5; i++)
      rush(g, at + 0.37 + i * 0.31, {
        cutoff: 1830,
        sweepTo: 495,
        attack: 0.052,
        peak: 0.179,
        duration: 0.18,
      })
    for (const i of [0, 1])
      for (const h of [1, 2])
        swept(g, at + 0.71 + i * 0.23, {
          type: 'sine',
          from: 265 * h,
          to: (659 + 220 * i) * h,
          peak: 0.107 / h,
          duration: 0.22,
          release: 0.31,
        })
  },
  'swinko-swinko-hui-guo-rou'(g, at) {
    for (const i of [0, 1, 2]) {
      rush(g, at + 0.29 + i * 0.47, {
        cutoff: 288,
        sweepTo: 2110,
        peak: 0.3,
        attack: 0.23,
        duration: 0.71,
      })
      swept(g, at + 0.34 + i * 0.47, {
        type: 'sine',
        from: 147,
        to: 62,
        wobble: 11,
        duration: 0.33,
        peak: 0.112,
      })
    }
    rush(g, at + 1.13, { cutoff: 3800, sweepTo: 210, attack: 0.1, duration: 0.44, peak: 0.27 })
  },
  'seiko-hui-guo-rou'(g, at) {
    swept(g, at + 0.28, {
      type: 'triangle',
      from: 139,
      to: 330,
      wobble: 12,
      peak: 0.074,
      duration: 0.64,
    })
    for (const [i, hz] of [784, 587].entries())
      swept(g, at + 0.76 + i * 0.24, {
        type: 'sine',
        from: hz,
        peak: 0.112,
        duration: 0.19,
        release: 0.65,
      })
    rush(g, at + 2.09, { cutoff: 1590, sweepTo: 147, peak: 0.347, attack: 0.05, duration: 0.19 })
  },
  'sevanti-hui-guo-rou'(g, at) {
    swept(g, at + 0.27, {
      type: 'triangle',
      from: 164,
      to: 62,
      peak: 0.143,
      wobble: 13,
      attack: 0.18,
      duration: 0.97,
    })
    for (let i = 0; i < 11; i++)
      swept(g, at + 0.67 + i * 0.046, {
        type: 'sine',
        from: 362 + i * 43,
        to: 254 + i * 25,
        peak: 0.053,
        duration: 0.132,
        release: 0.19,
      })
    impact(g, at + 1.79)
  },
  shimanu(g, at) {
    for (let i = 0; i < 3; i++)
      for (const hz of [622, 830])
        swept(g, at + 0.16 + i * 0.272, {
          type: 'sine',
          from: hz + i * 68,
          peak: 0.083,
          wobble: 19,
          duration: 0.158,
        })
    rush(g, at + 1.15, { cutoff: 2760, sweepTo: 190, peak: 0.32, attack: 0.004, duration: 0.084 })
    swept(g, at + 1.44, { type: 'sine', from: 490, peak: 0.066, duration: 0.25 })
  },
}
