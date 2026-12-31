import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'
export const deckSounds: Record<string, (g: Graph, at: number) => void> = {
  'misha-hao'(g, at) {
    for (const hz of [137, 204, 276])
      swept(g, at + 0.18, {
        type: 'sine',
        from: hz * 1.8,
        to: hz * 0.55,
        attack: 0.42,
        duration: 1.81,
        wobble: 7,
        peak: 0.092,
      })
    rush(g, at + 0.21, { cutoff: 180, sweepTo: 2900, attack: 1.19, peak: 0.27, duration: 1.9 })
  },
  ginta(g, at) {
    for (let i = 0; i < 14; i++)
      rush(g, at + 0.21 + i * 0.068, {
        cutoff: 4100 + i * 64,
        sweepTo: 920,
        attack: 0.014,
        duration: 0.103,
        peak: 0.152,
      })
    swept(g, at + 1.39, {
      type: 'sine',
      from: 430,
      to: 1027,
      duration: 0.13,
      release: 0.38,
      peak: 0.081,
    })
  },
  'saccho-kobayakawa'(g, at) {
    for (const i of [0, 1, 2]) {
      const when = at + 0.75 + i * 0.58
      rush(g, when, { cutoff: 2130, sweepTo: 180, attack: 0.004, duration: 0.09, peak: 0.28 })
      swept(g, when, {
        type: 'triangle',
        from: 731 + i * 132,
        to: 460 + i * 112,
        duration: 0.104,
        peak: 0.11,
        release: 0.19,
      })
    }
  },
  'sanbica-norton'(g, at) {
    for (let i = 0; i < 9; i++)
      rush(g, at + 0.58 + i * 0.105, {
        cutoff: 3700,
        sweepTo: 570,
        attack: 0.003,
        duration: 0.036,
        peak: 0.153,
      })
    for (const i of [0, 1])
      swept(g, at + 1.46 + i * 0.106, {
        type: 'sine',
        from: 784 + i * 392,
        peak: 0.095,
        duration: 0.088,
        release: 0.25,
      })
  },
  'onior-longbao'(g, at) {
    swept(g, at + 0.23, {
      type: 'triangle',
      from: 139,
      to: 339,
      peak: 0.084,
      wobble: 11,
      duration: 0.38,
    })
    rush(g, at + 0.61, { cutoff: 2311, sweepTo: 205, attack: 0.006, peak: 0.29, duration: 0.119 })
    for (const hz of [1220, 2440, 3260])
      swept(g, at + 1.26, {
        type: 'sine',
        from: hz,
        to: hz * 0.98,
        duration: 0.111,
        release: 0.57,
        peak: 0.058,
      })
  },
  'brocco-li'(g, at) {
    for (let i = 0; i < 11; i++)
      rush(g, at + 0.38 + i * 0.085, {
        cutoff: 4100,
        sweepTo: 330,
        attack: 0.004,
        duration: 0.064,
        peak: 0.197,
      })
    swept(g, at + 0.47, {
      type: 'triangle',
      from: 174,
      to: 75,
      wobble: 14,
      peak: 0.115,
      duration: 0.89,
    })
    impact(g, at + 1.43)
  },
  otocin(g, at) {
    for (let i = 0; i < 3; i++)
      swept(g, at + 0.34 + i * 0.25, {
        type: 'sine',
        from: 660,
        to: 924,
        peak: 0.101,
        duration: 0.128,
      })
    for (let i = 0; i < 2; i++)
      swept(g, at + 1.27 + i * 0.32, {
        type: 'triangle',
        from: 336,
        to: 227,
        peak: 0.126,
        duration: 0.19,
      })
  },
  tsudonke(g, at) {
    rush(g, at + 0.25, { cutoff: 650, sweepTo: 4360, attack: 0.19, peak: 0.287, duration: 0.41 })
    for (const [i, hz] of [587, 740, 880, 1175, 1480, 1760].entries())
      swept(g, at + 0.59 + i * 0.197, {
        type: 'sine',
        from: hz * 1.05,
        to: hz,
        peak: 0.084,
        duration: 0.09,
        release: 0.41,
      })
  },
}
