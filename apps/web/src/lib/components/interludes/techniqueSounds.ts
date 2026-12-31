import type { Graph } from '@black-whale/scene-kit/audio/ambient/mixer'
import { rush, swept } from '@black-whale/scene-kit/audio/hatsu/synth'

export function impact(g: Graph, at: number) {
  swept(g, at, { type: 'sine', from: 227, to: 43, duration: 0.32, peak: 0.34, release: 0.42 })
  rush(g, at, { cutoff: 3700, sweepTo: 125, attack: 0.004, duration: 0.35, peak: 0.5 })
}

export const techniqueSounds: Record<string, (g: Graph, at: number) => void> = {
  'prince-benjamin'(g, at) {
    for (let i = 0; i < 4; i++) {
      const hz = [523, 659, 784, 1046][i]
      swept(g, at + 0.48 + i * 0.21, {
        type: 'triangle',
        from: hz * 1.1,
        to: hz,
        peak: 0.115,
        duration: 0.12,
        release: 0.42,
      })
      swept(g, at + 0.48 + i * 0.21, {
        type: 'sine',
        from: hz * 3,
        peak: 0.037,
        duration: 0.043,
        release: 0.31,
      })
    }
    impact(g, at + 1.16)
  },
  'morena-prudo'(g, at) {
    for (let i = 0; i < 22; i++)
      swept(g, at + 0.28 + i * 0.047, {
        type: 'sine',
        from: 350 + i * 29,
        to: 220 + i * 17,
        peak: 0.064,
        duration: 0.051,
      })
    for (const hz of [110, 164, 233])
      swept(g, at + 0.24, {
        type: 'triangle',
        from: hz,
        to: hz * 1.06,
        attack: 0.67,
        duration: 1.55,
        peak: 0.064,
        wobble: 4,
      })
  },
  saiyu(g, at) {
    for (const offset of [0.21, 0.77, 1.14]) {
      rush(g, at + offset, { cutoff: 310, sweepTo: 3400, attack: 0.18, peak: 0.37, duration: 0.35 })
      swept(g, at + offset + 0.32, {
        type: 'triangle',
        from: 543,
        to: 156,
        duration: 0.074,
        peak: 0.2,
      })
    }
  },
  theta(g, at) {
    swept(g, at + 0.21, {
      type: 'sine',
      from: 250,
      to: 1130,
      attack: 0.54,
      duration: 0.67,
      peak: 0.088,
    })
    swept(g, at + 0.87, { type: 'triangle', from: 1320, to: 104, duration: 0.26, peak: 0.15 })
    rush(g, at + 0.87, { cutoff: 4700, sweepTo: 180, attack: 0.015, duration: 0.42, peak: 0.37 })
  },
  rihan(g, at) {
    rush(g, at + 0.15, { cutoff: 190, sweepTo: 2300, attack: 0.95, duration: 1.18, peak: 0.37 })
    swept(g, at + 0.37, {
      type: 'triangle',
      from: 152,
      to: 49,
      peak: 0.13,
      duration: 0.98,
      wobble: 13,
    })
    impact(g, at + 1.31)
    for (let i = 0; i < 4; i++)
      rush(g, at + 1.32 + i * 0.042, {
        cutoff: 4600,
        sweepTo: 420,
        peak: 0.2,
        attack: 0.002,
        duration: 0.044,
      })
  },
  luini(g, at) {
    for (const offset of [0.39, 1.15]) {
      const inward = offset < 1
      rush(g, at + offset, {
        cutoff: inward ? 2900 : 180,
        sweepTo: inward ? 180 : 2900,
        attack: 0.29,
        peak: 0.34,
        duration: 0.72,
      })
      swept(g, at + offset, {
        type: 'sine',
        from: inward ? 510 : 75,
        to: inward ? 75 : 510,
        peak: 0.13,
        duration: 0.7,
      })
    }
  },
  padaille(g, at) {
    impact(g, at + 0.59)
    for (const hz of [1070, 1780])
      swept(g, at + 0.59, { type: 'sine', from: hz, peak: 0.065, duration: 0.08, release: 0.28 })
    for (const hz of [132, 264, 528])
      swept(g, at + 0.86, {
        type: 'sawtooth',
        from: hz,
        to: hz * 2.7,
        wobble: 24,
        peak: 0.042,
        duration: 0.66,
      })
    rush(g, at + 1.53, { cutoff: 340, sweepTo: 4800, attack: 0.19, duration: 0.29, peak: 0.36 })
    impact(g, at + 1.82)
  },
  'prince-tyson'(g, at) {
    for (let i = 0; i < 5; i++) {
      const hz = [392, 494, 587, 784, 988][i]
      swept(g, at + 0.32 + i * 0.18, {
        type: 'sine',
        from: hz * 0.48,
        to: hz,
        peak: 0.14,
        duration: 0.105,
        release: 0.22,
      })
      swept(g, at + 0.43 + i * 0.18, {
        type: 'sine',
        from: hz * 2,
        peak: 0.042,
        duration: 0.09,
        release: 0.48,
      })
    }
  },
  'biscuit-krueger'(g, at) {
    rush(g, at + 0.1, { cutoff: 160, sweepTo: 3400, attack: 0.37, duration: 0.46, peak: 0.39 })
    impact(g, at + 0.52)
    swept(g, at + 0.54, { type: 'triangle', from: 88, to: 47, duration: 1, peak: 0.15, wobble: 6 })
  },
  'prince-halkenburg'(g, at) {
    for (const hz of [330, 495, 660])
      swept(g, at + 0.18, {
        type: 'sine',
        from: hz * 0.44,
        to: hz,
        attack: 0.63,
        duration: 0.9,
        peak: 0.092,
      })
    swept(g, at + 1.08, { type: 'triangle', from: 780, to: 89, peak: 0.26, duration: 0.18 })
    rush(g, at + 1.08, { cutoff: 6600, sweepTo: 150, peak: 0.52, attack: 0.01, duration: 0.42 })
  },
  'prince-fugetsu'(g, at) {
    swept(g, at + 0.46, { type: 'triangle', from: 810, to: 134, duration: 0.08, peak: 0.19 })
    swept(g, at + 0.48, {
      type: 'triangle',
      from: 204,
      to: 417,
      wobble: 9,
      peak: 0.08,
      duration: 0.75,
    })
    for (let i = 0; i < 4; i++)
      rush(g, at + 0.69 + i * 0.29, {
        cutoff: 1800,
        sweepTo: 185,
        peak: 0.35 / (i + 1),
        attack: 0.11,
        duration: 0.66,
      })
  },
  'hinrigh-biganduffno'(g, at) {
    for (const hz of [1830, 2950, 4300])
      swept(g, at + 0.24, { type: 'sine', from: hz, peak: 0.06, duration: 0.05, release: 0.26 })
    for (let i = 0; i < 7; i++)
      rush(g, at + 0.53 + (i * Math.PI) / 12, {
        cutoff: 2250,
        sweepTo: 325,
        peak: 0.32,
        attack: 0.037,
        duration: 0.18,
      })
  },
  basho(g, at) {
    for (let i = 0; i < 3; i++)
      rush(g, at + 0.17 + i * 0.3, {
        cutoff: 4400,
        sweepTo: 1100,
        peak: 0.19,
        attack: 0.03,
        duration: 0.21,
      })
    rush(g, at + 1.05, { cutoff: 3400, sweepTo: 130, peak: 0.47, attack: 0.09, duration: 1.04 })
    for (let i = 0; i < 9; i++)
      rush(g, at + 1.23 + i * 0.097, {
        cutoff: 5400,
        sweepTo: 570,
        peak: 0.12,
        attack: 0.002,
        duration: 0.033,
      })
  },
  gel(g, at) {
    rush(g, at + 0.22, { cutoff: 2400, sweepTo: 7900, peak: 0.23, attack: 0.45, duration: 1.47 })
    rush(g, at + 1, { cutoff: 330, sweepTo: 5100, peak: 0.47, attack: 0.13, duration: 0.23 })
    swept(g, at + 1.19, { type: 'triangle', from: 437, to: 66, peak: 0.17, duration: 0.09 })
  },
  'zakuro-custard'(g, at) {
    for (let i = 0; i < 7; i++)
      swept(g, at + 0.29 + i * 0.115, {
        type: 'sine',
        from: 160 + 32 * i,
        to: 690 + i * 87,
        peak: 0.16,
        duration: 0.1,
        release: 0.06,
      })
  },
  'prince-zhanglei'(g, at) {
    for (const offset of [0.42, 1.64])
      for (const hz of [1370, 2350, 3710])
        swept(g, at + offset, {
          type: 'sine',
          from: hz,
          to: hz * 0.99,
          peak: 0.064,
          duration: 0.07,
          release: 0.51,
        })
    for (let i = 0; i < 4; i++)
      rush(g, at + 0.52 + i * 0.305, {
        cutoff: 3700,
        sweepTo: 1060,
        peak: 0.12,
        attack: 0.04,
        duration: 0.12,
      })
  },
  'kalluto-zoldyck'(g, at) {
    rush(g, at + 0.18, { cutoff: 730, sweepTo: 5500, attack: 0.21, duration: 0.65, peak: 0.32 })
    for (let i = 0; i < 18; i++)
      rush(g, at + 0.36 + 0.085 * i, {
        cutoff: 3100 + i * 140,
        sweepTo: 1200,
        attack: 0.006,
        duration: 0.082,
        peak: 0.145,
      })
  },
  'franklin-bordeau'(g, at) {
    for (let i = 0; i < 21; i++) {
      const when = at + 0.31 + i * 0.075
      swept(g, when, {
        type: 'triangle',
        from: 345 + (i % 3) * 80,
        to: 56,
        peak: 0.165,
        duration: 0.09,
      })
      rush(g, when, { cutoff: 2800, sweepTo: 530, peak: 0.29, attack: 0.002, duration: 0.078 })
    }
  },
  hanzo(g, at) {
    rush(g, at + 0.1, { cutoff: 220, sweepTo: 2950, attack: 0.38, duration: 1.04, peak: 0.29 })
    for (const hz of [330, 494, 660])
      swept(g, at + 0.25, {
        type: 'sine',
        from: hz * 0.5,
        to: hz,
        attack: 0.375,
        duration: 1.45,
        peak: 0.079,
        wobble: 3,
      })
    rush(g, at + 1.84, { cutoff: 2550, sweepTo: 360, duration: 0.44, peak: 0.2 })
  },
  'mizaistom-nana'(g, at) {
    for (const t of [0.22, 0.39, 0.61])
      rush(g, at + t, { cutoff: 3960, sweepTo: 810, peak: 0.29, duration: 0.158 })
    impact(g, at + 0.86)
    for (const hz of [660, 990])
      swept(g, at + 0.89, { type: 'sine', from: hz, peak: 0.079, duration: 0.39, release: 0.84 })
  },
  'chrollo-lucilfer'(g, at) {
    for (let i = 0; i < 8; i++) {
      rush(g, at + 0.31 + i * 0.147, {
        cutoff: 5800,
        sweepTo: 810,
        attack: 0.027,
        peak: 0.2,
        duration: 0.129,
        q: 0.75,
      })
    }
    swept(g, at + 1.65, {
      type: 'triangle',
      from: 392,
      to: 196,
      peak: 0.1,
      duration: 0.22,
      release: 0.62,
    })
  },
  'phinks-magcub'(g, at) {
    for (const [i, t] of [0.16, 0.54, 0.87].entries()) {
      rush(g, at + t, {
        cutoff: 220,
        sweepTo: 1600 + i * 500,
        peak: 0.31,
        attack: 0.129,
        duration: 0.32,
      })
      swept(g, at + t, {
        type: 'triangle',
        from: 92 + i * 45,
        to: 317 + i * 95,
        peak: 0.13,
        attack: 0.08,
        duration: 0.3,
      })
    }
    impact(g, at + 1.39)
  },
  'prince-camilla'(g, at) {
    for (const hz of [73, 109, 146])
      swept(g, at + 0.12, {
        type: 'triangle',
        from: hz,
        to: hz * 0.68,
        attack: 0.32,
        peak: 0.117,
        duration: 1.82,
        wobble: 9,
        wobbleHz: 22,
      })
    rush(g, at + 0.27, { cutoff: 710, sweepTo: 163, attack: 0.21, duration: 1.55, peak: 0.32 })
    for (const hz of [588, 631])
      swept(g, at + 0.72, {
        type: 'sine',
        from: hz,
        to: hz * 0.63,
        peak: 0.055,
        duration: 0.69,
        wobble: 12,
      })
  },
  bill(g, at) {
    for (const [i, hz] of [392, 494, 587, 784, 988, 1175].entries()) {
      const time = at + 0.47 + i * 0.164
      swept(g, time, {
        type: 'sine',
        from: hz * 0.78,
        to: hz,
        duration: 0.069,
        release: 0.54,
        peak: 0.132,
      })
      rush(g, time, { cutoff: 3200, sweepTo: 800, duration: 0.14, peak: 0.093 })
    }
  },
  'rising-sun'(g, at) {
    for (const hz of [710, 1120, 1750])
      swept(g, at + 0.045, {
        type: 'sine',
        from: hz,
        to: hz * 0.87,
        peak: 0.059,
        duration: 0.09,
        release: 0.17,
      })
    rush(g, at + 0.07, {
      cutoff: 170,
      sweepTo: 2270,
      peak: 0.45,
      attack: 0.5,
      duration: 1.89,
      release: 0.32,
    })
    for (const hz of [55, 82, 110])
      swept(g, at + 0.08, {
        type: 'triangle',
        from: hz,
        to: hz * 1.93,
        peak: 0.136,
        attack: 0.49,
        duration: 2.08,
      })
    for (let i = 0; i < 15; i++)
      rush(g, at + 0.39 + i * 0.095, {
        cutoff: 2350 + i * 119,
        attack: 0.001,
        duration: 0.031,
        peak: 0.117,
      })
  },
  'prince-tserriednich'(g, at) {
    for (let i = 0; i < 10; i++) {
      const time = at + 0.14 + i * 0.115
      swept(g, time, {
        type: 'sine',
        from: i % 2 ? 1240 : 1870,
        to: 660,
        duration: 0.028,
        release: 0.03,
        peak: 0.082,
      })
    }
    rush(g, at + 1.14, { cutoff: 3450, sweepTo: 196, attack: 0.31, duration: 0.78, peak: 0.33 })
    swept(g, at + 1.28, {
      type: 'triangle',
      from: 966,
      to: 108,
      duration: 0.74,
      peak: 0.12,
      attack: 0.22,
    })
  },
  'machi-komacine'(g, at) {
    for (const [i, hz] of [880, 660, 988, 784, 1175, 988, 1319].entries()) {
      const time = at + 0.27 + i * 0.176
      swept(g, time, {
        type: 'triangle',
        from: hz,
        to: hz * 0.95,
        duration: 0.055,
        release: 0.24,
        peak: 0.085,
      })
      rush(g, time, { cutoff: 4810, sweepTo: 740, peak: 0.16, duration: 0.103 })
    }
  },
  'leorio-paradinight'(g, at) {
    impact(g, at + 0.35)
    swept(g, at + 0.405, {
      type: 'sine',
      from: 184,
      to: 1130,
      attack: 0.16,
      peak: 0.105,
      duration: 0.33,
    })
    impact(g, at + 0.79)
    for (const hz of [1790, 2430, 3180])
      swept(g, at + 0.825, {
        type: 'sine',
        from: hz,
        to: hz * 0.89,
        duration: 0.12,
        release: 0.42,
        peak: 0.035,
      })
  },
}
