import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'
export const witnessSounds: Record<string, (g: Graph, at: number) => void> = {
  borksen(g, at) {
    for (const i of [0, 1, 2])
      rush(g, at + 0.24 + i * 0.16, {
        cutoff: 1520,
        sweepTo: 5500,
        attack: 0.035,
        duration: 0.131,
        peak: 0.22,
      })
    swept(g, at + 0.9, {
      type: 'triangle',
      from: 189,
      to: 670,
      attack: 0.23,
      peak: 0.116,
      duration: 0.54,
    })
    swept(g, at + 1.42, {
      type: 'sine',
      from: 770,
      to: 492,
      peak: 0.12,
      duration: 0.14,
      release: 0.42,
    })
  },
  izunavi(g, at) {
    rush(g, at + 0.18, { cutoff: 840, sweepTo: 4400, attack: 0.18, peak: 0.26, duration: 0.43 })
    for (const i of [0, 1, 2])
      swept(g, at + 0.69 + i * 0.31, {
        type: 'sine',
        from: 219 + 97 * i,
        to: 776 + 154 * i,
        peak: 0.127,
        duration: 0.132,
        release: 0.19,
      })
    swept(g, at + 1.57, { type: 'triangle', from: 372, to: 97, peak: 0.145, duration: 0.102 })
  },
  'balsamilco-might'(g, at) {
    rush(g, at + 0.4, { cutoff: 790, sweepTo: 6200, peak: 0.44, attack: 0.15, duration: 0.33 })
    impact(g, at + 0.635)
    for (const i of [0, 1])
      swept(g, at + 0.72, {
        type: 'sine',
        from: i ? 720 : 157,
        to: i ? 157 : 720,
        peak: 0.093,
        wobble: 5,
        duration: 1.04,
      })
  },
  sarahell(g, at) {
    for (const hz of [73, 107, 153])
      swept(g, at + 0.25, {
        type: 'triangle',
        from: hz * 1.52,
        to: hz,
        attack: 0.6,
        peak: 0.081,
        wobble: 7,
        duration: 1.69,
      })
    for (let i = 0; i < 12; i++)
      rush(g, at + 0.18 + i * 0.063, {
        cutoff: 3870,
        sweepTo: 550,
        peak: 0.106,
        attack: 0.014,
        duration: 0.093,
      })
  },
  coventoba(g, at) {
    for (const hz of [1245, 2120, 3270])
      swept(g, at + 0.51, {
        type: 'sine',
        from: hz,
        to: hz * 0.99,
        peak: 0.053,
        duration: 0.086,
        release: 0.53,
      })
    swept(g, at + 0.64, {
      type: 'sine',
      from: 140,
      to: 525,
      attack: 0.38,
      duration: 0.61,
      peak: 0.091,
    })
    swept(g, at + 1.25, { type: 'triangle', from: 1350, to: 407, peak: 0.098, duration: 0.061 })
  },
  belerainte(g, at) {
    for (const i of [0, 1, 2])
      swept(g, at + 0.71 + i * 0.146, {
        type: 'sine',
        from: 585 + i * 147,
        to: 220,
        peak: 0.122,
        duration: 0.221,
        release: 0.31,
      })
    rush(g, at + 0.71, { cutoff: 2810, sweepTo: 145, peak: 0.42, attack: 0.016, duration: 0.49 })
  },
  salkov(g, at) {
    for (const when of [0.44, 1.53])
      rush(g, at + when, { cutoff: 5500, sweepTo: 670, attack: 0.003, peak: 0.31, duration: 0.081 })
    for (let i = 0; i < 10; i++)
      swept(g, at + 0.46 + i * 0.106, {
        type: 'triangle',
        from: i % 2 ? 1240 : 937,
        to: 530,
        peak: 0.077,
        duration: 0.033,
      })
    swept(g, at + 1.54, { type: 'sine', from: 920, peak: 0.077, duration: 0.11, release: 0.24 })
  },
  'cheadle-yorkshire'(g, at) {
    for (const i of [0, 1, 2]) {
      const when = at + 0.31 + 0.8 * i
      swept(g, when, { type: 'sine', from: 880, peak: 0.1, duration: 0.082 })
      for (const beat of [0, 0.14])
        swept(g, when + beat, { type: 'sine', from: 127, to: 48, peak: 0.196, duration: 0.115 })
    }
  },
}
