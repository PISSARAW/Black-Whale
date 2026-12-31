import { scene } from './scene.server'
import { point } from '../define.server'
import type { Entry } from '../types'

// Keep the atlas unlocks independent of the order in which the team travelled.
export function fieldwork(): Entry[] {
  return [
    { ...point(82, 188), sourceChapter: 187 },
    {
      ...scene(132, 188, {
        en: 'Balsa is the regional search area.',
        fr: 'Balsa est la région des recherches.',
      }),
      kind: 'context',
    },
    scene(89, 189, {
      en: 'The team passes the NGL checkpoint.',
      fr: 'Le groupe franchit le poste-frontière de NGL.',
    }),
    { ...point(84, 190), sourceChapter: 189 },
  ]
}

export function withdrawal(): Entry[] {
  return [
    scene(92, 198, {
      en: 'Pitou separates the two boys from Kite.',
      fr: 'Pitou sépare les deux garçons de Kaito.',
    }),
    scene(89, 199, {
      en: 'Killua carries Gon back to the checkpoint.',
      fr: 'Kirua ramène Gon au poste-frontière en le portant.',
    }),
    scene(133, 199, {
      en: 'The boys regroup in Doli, outside NGL.',
      fr: 'Les garçons se regroupent à Doli, hors de NGL.',
    }),
  ]
}

export function infiltration(actor: 'gon' | 'killua'): Entry[] {
  const crossing = scene(88, 230, {
    en: 'Gon and Killua enter East Gorteau by river, then split up.',
    fr: 'Gon et Kirua entrent au Gorutô Est par la rivière puis se séparent.',
  })
  if (actor === 'gon') return [crossing]
  return [
    crossing,
    scene(146, 237, {
      en: 'Killua encounters Ikalgo below ground.',
      fr: 'Kirua rencontre Ikalgo sous terre.',
    }),
    scene(147, 255, {
      en: 'Killua wakes in the clinic with Ikalgo nearby.',
      fr: 'Kirua se réveille à la clinique près d’Ikalgo.',
    }),
  ]
}

export function assault(): Entry[] {
  return [
    { ...point(98, 318), sourceChapter: 264 },
    scene(100, 267, {
      en: 'Gon and Killua get past Youpi on the stairs.',
      fr: 'Gon et Kirua passent Youpi dans l’escalier.',
    }),
  ]
}
