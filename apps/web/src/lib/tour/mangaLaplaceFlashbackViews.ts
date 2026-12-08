import { mangaView as view, type MangaCastStaging, type MangaView } from './mangaViewModel'

const prince: MangaCastStaging = {
  characterId: 'prince-tserriednich',
  at: [1.02, 3.75],
  heading: Math.PI / 2,
  pose: 'zetsu',
  unmasked: true,
}
const theta: MangaCastStaging = {
  characterId: 'theta',
  at: [2.45, 3.75],
  heading: -Math.PI / 2,
  pose: 'attack',
}
const room = {
  hideCastAura: true,
  beastStaging: [{ ownerId: 'prince-tserriednich', omit: true }],
}
const thetaCamera = {
  ...room,
  spaceId: 'tier-1-royal-residential-sector-room-1004-living',
  chapter: 387,
  eventSequence: 1,
  volume: 37,
  at: [1.75, 0.65],
  target: [1.75, 4.02],
  eyeHeight: 2.15,
  pitch: -0.29,
} as const

const benjamin: MangaCastStaging = {
  characterId: 'prince-benjamin',
  at: [-2.35, 8.55],
  heading: -Math.PI / 2,
  pose: 'attack',
}
const benjaminDouble: MangaCastStaging = {
  ...prince,
  at: [-3.28, 8.5],
  pose: 'fallen',
}
const benjaminCamera = {
  ...room,
  spaceId: 'tier-1-royal-residential-sector-room-1004-bedroom',
  at: [-3.02, 5.99],
  target: [-3, 8.65],
  eyeHeight: 2.18,
  pitch: -0.34,
} as const

export const MANGA_LAPLACE_FLASHBACK_VIEWS: MangaView[] = [
  view({
    ...thetaCamera,
    id: 'laplace-flashback-theta-vision',
    staging: [theta, { ...prince, pose: 'fallen' }],
    label: 'Theta’s shot as seen in the forecast (reconstructed blocking)',
    labelFr: 'Le tir de Theta dans la prévision (positions reconstituées)',
  }),
  view({
    ...thetaCamera,
    id: 'laplace-flashback-theta-present',
    staging: [theta, { ...prince, at: [1.02, 4.72], pose: 'brace' }],
    label: 'The same shot with the prince out of the line of fire',
    labelFr: 'Le même tir avec le prince sorti de la ligne de tir',
  }),
  view({
    ...benjaminCamera,
    id: 'laplace-flashback-benjamin-witness',
    chapter: 417,
    eventSequence: 1,
    staging: [benjamin, benjaminDouble],
    label: 'The apparent execution as witnessed by Benjamin',
    labelFr: 'L’exécution apparente du point de vue de Benjamin',
  }),
  view({
    ...benjaminCamera,
    id: 'laplace-flashback-benjamin-reveal',
    chapter: 418,
    eventSequence: 2,
    staging: [
      benjamin,
      { ...benjaminDouble, projection: true },
      { ...prince, at: [-3.95, 9.55], heading: 2.35, pose: 'idle' },
    ],
    label: 'The same apparent execution with the real prince standing beside it',
    labelFr: 'La même exécution apparente avec le vrai prince debout à côté',
  }),
]
