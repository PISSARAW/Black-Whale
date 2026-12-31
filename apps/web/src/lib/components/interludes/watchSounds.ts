import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'
import { impact } from './techniqueSounds'
export const watchSounds: Record<string, (g: Graph, at: number) => void> = {
  'nobunaga-hazama'(g, at) {
    swept(g, at + 0.15, {
      type: 'sine',
      from: 97,
      to: 262,
      attack: 0.21,
      duration: 0.55,
      peak: 0.123,
    })
    rush(g, at + 0.74, { cutoff: 520, sweepTo: 6150, attack: 0.105, duration: 0.28, peak: 0.49 })
    for (const hz of [1280, 2060, 3310])
      swept(g, at + 0.85, {
        type: 'sine',
        from: hz * 1.14,
        to: hz,
        peak: 0.056,
        duration: 0.14,
        release: 0.73,
      })
    rush(g, at + 2.14, { cutoff: 3400, sweepTo: 230, attack: 0.005, duration: 0.084, peak: 0.28 })
  },
  'queen-oito'(g, at) {
    for (let i = 0; i < 16; i++)
      rush(g, at + 0.51 + i * 0.076, {
        cutoff: 5800,
        sweepTo: 1540,
        attack: 0.004,
        duration: 0.044,
        peak: 0.13,
      })
    for (const hz of [550, 825])
      swept(g, at + 0.31, {
        type: 'sine',
        from: hz * 0.5,
        to: hz,
        attack: 0.19,
        duration: 0.32,
        peak: 0.072,
        release: 0.39,
      })
    swept(g, at + 1.69, {
      type: 'sine',
      from: 890,
      to: 1450,
      peak: 0.072,
      duration: 0.089,
      release: 0.32,
    })
  },
  dogman(g, at) {
    for (const i of [0, 1, 2])
      rush(g, at + 0.19 + i * 0.395, {
        cutoff: 400,
        sweepTo: 2750,
        peak: 0.37,
        attack: 0.147,
        duration: 0.207,
      })
    for (const hz of [174, 349])
      swept(g, at + 1.43, {
        type: 'triangle',
        from: hz * 1.8,
        to: hz,
        peak: 0.113,
        duration: 0.135,
        release: 0.29,
      })
  },
  shikaku(g, at) {
    impact(g, at + 0.56)
    for (let i = 0; i < 7; i++)
      rush(g, at + 0.56 + i * 0.054, {
        cutoff: 6350,
        sweepTo: 803,
        attack: 0.002,
        duration: 0.04,
        peak: 0.253,
      })
    swept(g, at + 0.64, {
      type: 'triangle',
      from: 1012,
      to: 116,
      peak: 0.11,
      duration: 0.53,
      wobble: 9,
    })
  },
  vincent(g, at) {
    swept(g, at + 0.21, { type: 'sine', from: 60, to: 174, peak: 0.151, duration: 0.43 })
    for (let i = 0; i < 4; i++)
      rush(g, at + 0.62 + i * 0.113, {
        cutoff: 3200,
        sweepTo: 134,
        attack: 0.038,
        peak: 0.49 / (1 + 0.38 * i),
        duration: 0.54,
      })
    swept(g, at + 0.69, { type: 'triangle', from: 191, to: 46, peak: 0.182, duration: 0.39 })
  },
  tokarine(g, at) {
    for (const when of [0.79, 1.46]) {
      swept(g, at + when, { type: 'triangle', from: 231, to: 92, peak: 0.16, duration: 0.084 })
      swept(g, at + when + 0.04, {
        type: 'sine',
        from: when < 1 ? 660 : 990,
        peak: 0.091,
        duration: 0.104,
        release: 0.28,
      })
    }
    rush(g, at + 0.44, { cutoff: 386, sweepTo: 1360, attack: 0.57, peak: 0.21, duration: 1.41 })
  },
  'nasubi-hui-guo-rou'(g, at) {
    for (const hz of [73, 110, 146, 219])
      swept(g, at + 0.14, {
        type: 'triangle',
        from: hz * 0.68,
        to: hz,
        attack: 0.56,
        duration: 1.67,
        peak: 0.073,
        wobble: 4,
      })
    rush(g, at + 0.45, { cutoff: 1930, sweepTo: 140, attack: 0.29, peak: 0.33, duration: 1.12 })
    swept(g, at + 1.37, { type: 'sine', from: 193, to: 55, peak: 0.19, duration: 0.38 })
  },
  babimyna(g, at) {
    swept(g, at + 0.21, { type: 'sine', from: 123, to: 65, peak: 0.095, duration: 1.69 })
    for (const i of [0, 1, 2]) {
      const hz = i === 2 ? 1230 : 784
      swept(g, at + 0.62 + i * 0.46, {
        type: 'sine',
        from: hz,
        to: hz * 0.91,
        peak: 0.113,
        duration: 0.077,
        release: 0.27,
      })
      swept(g, at + 0.72 + i * 0.46, {
        type: 'sine',
        from: hz * 0.91,
        peak: 0.049,
        duration: 0.068,
        release: 0.21,
      })
    }
  },
}
