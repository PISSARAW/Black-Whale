export type TourCharacter = {
  id: string
  name: string
  model: string
}

export const tourCharacters = [
  { id: 'biscuit-krueger', name: 'Biscuit Krueger', model: 'biscuit-tour.glb' },
  { id: 'gon-freecss', name: 'Gon Freecss', model: 'gon-tour.glb' },
  { id: 'kurapika', name: 'Kurapika', model: 'kurapika-tour.glb' },
  { id: 'leorio-paradinight', name: 'Leorio Paradinight', model: 'leorio-tour.glb' },
  { id: 'melody', name: 'Melody', model: 'melody-tour.glb' },
] as const satisfies readonly TourCharacter[]

export type TourCharacterId = (typeof tourCharacters)[number]['id']

export const opponent = { id: 'hanzo', name: 'Hanzo', model: 'hanzo-tour.glb' }
export const genthruOpponent = { id: 'genthru-boomer', name: 'Genthru', model: 'genthru-tour.glb' }
