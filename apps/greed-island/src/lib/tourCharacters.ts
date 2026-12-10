export type TourCharacter = {
  id: string
  name: string
  model: string
}

export const tourCharacters = [
  { id: 'biscuit-krueger', name: 'Biscuit Krueger', model: 'biscuit-tour.glb' },
  { id: 'kurapika', name: 'Kurapika', model: 'kurapika-tour.glb' },
  { id: 'leorio-paradinight', name: 'Leorio Paradinight', model: 'leorio-tour.glb' },
  { id: 'melody', name: 'Melody', model: 'melody-tour.glb' },
] as const satisfies readonly TourCharacter[]

export type TourCharacterId = (typeof tourCharacters)[number]['id']
