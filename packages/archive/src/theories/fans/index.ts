import { fanTheory } from './entry'
import { silentMajority } from './silentMajority'
import { beyond } from './beyond'
import { woble } from './woble'
import { kurta } from './kurta'
import { troupe } from './troupe'
import { morena } from './morena'
import { succession } from './succession'
import { fugetsu } from './fugetsu'
import { tserriednich } from './tserriednich'
import { ship } from './ship'
import { princes } from './princes'

export const fanTheories = [
  ...silentMajority.map((entry) =>
    fanTheory(entry, { fr: 'Silent Majority', en: 'Silent Majority' }),
  ),
  ...beyond.map((entry) =>
    fanTheory(entry, { fr: 'Beyond et les lignées', en: 'Beyond and the royal bloodlines' }),
  ),
  ...woble.map((entry) => fanTheory(entry, { fr: 'Woble et Oito', en: 'Woble and Oito' })),
  ...kurta.map((entry) =>
    fanTheory(entry, { fr: 'Kurapika et les Kurta', en: 'Kurapika and the Kurta' }),
  ),
  ...troupe.map((entry) =>
    fanTheory(entry, { fr: 'Brigade et Hisoka', en: 'The Phantom Troupe and Hisoka' }),
  ),
  ...morena.map((entry) =>
    fanTheory(entry, { fr: 'Morena et les Hei-Ly', en: 'Morena and the Heil-Ly' }),
  ),
  ...succession.map((entry) =>
    fanTheory(entry, { fr: 'Halkenburg et Benjamin', en: 'Halkenburg and Benjamin' }),
  ),
  ...fugetsu.map((entry) =>
    fanTheory(entry, { fr: 'Fugetsu et Kaiser', en: 'Fugetsu and Kaiser' }),
  ),
  ...tserriednich.map((entry) =>
    fanTheory(entry, { fr: 'Tserriednich et Theta', en: 'Tserriednich and Theta' }),
  ),
  ...ship.map((entry) =>
    fanTheory(entry, { fr: 'Navire et rituel', en: 'The ship and the ritual' }),
  ),
  ...princes.map((entry) =>
    fanTheory(entry, { fr: 'Princes et bêtes de Nen', en: 'Princes and guardian beasts' }),
  ),
]
