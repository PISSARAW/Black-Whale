import type { sail } from './sail'
import { TERRITORIAL_WATERS_DAYS, VOYAGE_DURATION_DAYS } from '../../voyageTime'
import type { Sector } from './guide.server'
export const limit = TERRITORIAL_WATERS_DAYS * 24
export const duration = VOYAGE_DURATION_DAYS * 24
export function waters(fr: boolean, stop?: ReturnType<typeof sail>): Sector[] {
  return [
    {
      id: 'sea',
      at: stop?.at,
      chapter: 359,
      scene: 'sea',
      name: fr ? 'Ravitaillement · 21 jours' : 'Resupply · 21 days',
      note:
        (stop ? '≈ ' + Math.round(stop.km) + ' km · ' + stop.knots.toFixed(1) + ' kn · ' : '') +
        (fr
          ? 'Environ trois semaines dans les eaux de Kakin avant le ravitaillement. Le tracé en pointillés signale la portion exposée du trajet prévu. Le cercle bleu du mode Expédition représente la limite lointaine estimée à 52 831 km du centre humain.'
          : 'About three weeks in Kakin waters before refuelling. Dashes indicate the exposed leg of the planned crossing. The blue circle in Expedition mode models the far limit about 52,831 km from the human centre.'),
    },
  ]
}
