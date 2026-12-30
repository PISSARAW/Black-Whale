import type { PanelPower } from '$lib/nen/panelPowers'
import type { Cast } from './catalogue'

type Exercise = (
  cast: Cast,
  targets: number,
  words: number,
) => { label: [string, string]; run: () => void }

export const exercises: Record<PanelPower, Exercise> = {
  'bungee-gum': (c) => ({
    label:
      c.metres > 10
        ? ['Rattacher', 'Reattach']
        : c.contracted
          ? ['Étirer', 'Stretch']
          : ['Rétracter', 'Retract'],
    run() {
      c.contracted = c.metres <= 10 && !c.contracted
      c.metres = c.contracted ? 3 : 7
    },
  }),
  'skill-hunter': (c) => ({
    label: c.stolen ? ['Restituer', 'Return'] : ['Voler', 'Steal'],
    run() {
      c.stolen = c.stolen ? null : 'favorites'
    },
  }),
  'texture-surprise': (c) => ({
    label: ['Changer', 'Change'],
    run() {
      c.surface = (c.surface + 1) % 4
    },
  }),
  'emperor-time': (c) => ({
    label: ['Réinitialiser', 'Reset'],
    run() {
      c.seconds = 1
    },
  }),
  contagion: (c, targets) => ({
    label: c.count >= targets ? ['Recommencer', 'Restart'] : ['Propager', 'Spread'],
    run() {
      c.count = c.count >= targets ? 1 : c.count + 1
    },
  }),
  'double-machine-gun': (c) => ({
    label: ['Tirer', 'Fire'],
    run() {
      c.hit++
    },
  }),
  'chain-jail': (c) => ({
    label: ['Autre cible', 'Next target'],
    run() {
      c.target = 1 - c.target
    },
  }),
  'ripper-cyclotron': (c) => ({
    label: ['Frapper', 'Punch'],
    run() {
      c.hit++
    },
  }),
  'indoor-fish': (c, _, words) => ({
    label: c.count * 3 >= words ? ['Rétablir', 'Restore'] : ['Dévorer', 'Devour'],
    run() {
      c.count = c.count * 3 >= words ? 0 : c.count + 1
    },
  }),
  'melody-enchanting-music': (c) => ({
    label: c.playing ? ['Libérer', 'Release'] : ['Captiver', 'Captivate'],
    run() {
      c.playing = !c.playing
    },
  }),
}
