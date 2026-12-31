import { foundersKuroro } from '../../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { foundersUvo } from '../../../../src/lib/scenery/meteor-city/cast/foundersUvo'
import { foundersMachi } from '../../../../src/lib/scenery/meteor-city/cast/foundersMachi'
import { namedSupporting } from './namedSupporting'
import { ensembleSupporting } from '../../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { cleanRangers } from './cleanRangers'

export const founders = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
export const supporting = [...namedSupporting, ...ensembleSupporting, ...cleanRangers]

export const castSections = [
  { title: 'Fondateurs', characters: founders },
  { title: 'Amies et adultes', characters: namedSupporting },
  { title: 'Habitants et rôles sans nom', characters: ensembleSupporting },
  { title: 'Clean Rangers', characters: cleanRangers },
] as const
