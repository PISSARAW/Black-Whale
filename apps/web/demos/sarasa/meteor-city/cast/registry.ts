import { foundersKuroro } from './foundersKuroro'
import { foundersUvo } from './foundersUvo'
import { foundersMachi } from './foundersMachi'
import { namedSupporting } from './namedSupporting'
import { ensembleSupporting } from './ensembleSupporting'
import { cleanRangers } from './cleanRangers'

export const founders = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
export const supporting = [...namedSupporting, ...ensembleSupporting, ...cleanRangers]

export const castSections = [
  { title: 'Fondateurs', characters: founders },
  { title: 'Amies et adultes', characters: namedSupporting },
  { title: 'Habitants et rôles sans nom', characters: ensembleSupporting },
  { title: 'Clean Rangers', characters: cleanRangers },
] as const
