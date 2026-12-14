export type TourCharacter = {
  id: string
  name: string
  model: string
}

export const genthruOpponent = {
  id: 'genthru-boomer',
  name: 'Genthru',
  model: 'genthru-tour.glb',
} as const

export const tourCharacters = [
  { id: 'biscuit-krueger', name: 'Biscuit Krueger', model: 'biscuit-tour.glb' },
  { id: 'gon-freecss', name: 'Gon Freecss', model: 'gon-tour.glb' },
  { id: 'kirua-zoldyck-killua', name: 'Kirua Zoldyck', model: 'kirua-tour.glb' },
  { id: 'goreinu', name: 'Goreinu', model: 'goreinu-tour.glb' },
  { id: 'hisoka-morow', name: 'Hisoka Morow', model: 'hisoka-tour.glb' },
  { id: 'abengane', name: 'Abengane', model: 'abengane-tour.glb' },
  { id: 'tsezguerra-tsezugera', name: 'Tsezguerra', model: 'tsezguerra-tour.glb' },
  { id: 'razor', name: 'Razor', model: 'razor-tour.glb' },
  genthruOpponent,
  { id: 'bara', name: 'Bara', model: 'bara-tour.glb' },
  { id: 'sub', name: 'Sub', model: 'sub-tour.glb' },
  { id: 'kurapika', name: 'Kurapika', model: 'kurapika-tour.glb' },
  { id: 'leorio-paradinight', name: 'Leorio Paradinight', model: 'leorio-tour.glb' },
  { id: 'melody', name: 'Melody', model: 'melody-tour.glb' },
] as const satisfies readonly TourCharacter[]

export type TourCharacterId = (typeof tourCharacters)[number]['id']

export const opponent = { id: 'hanzo', name: 'Hanzo', model: 'hanzo-tour.glb' }
