import { CASINO_SPACE } from './casinoLayout'
import {
  casinoHisokaOnFloor,
  casinoHisokaPerched,
  casinoImpactCamera,
  casinoPrince,
  casinoPrinceClear,
} from './casinoEncounterBlocking'
import { mangaView as view, type MangaCastStaging, type MangaView } from './mangaViewModel'

const casino = {
  spaceId: CASINO_SPACE,
  chapter: 420,
  eventSequence: 3,
  hideCastAura: true,
  beastStaging: [{ ownerId: 'prince-tserriednich', omit: true }],
}
const fall: MangaCastStaging = { ...casinoPrince, pose: 'fallen', unmasked: true }

export const MANGA_CASINO_LAPLACE_VIEWS: MangaView[] = [
  view({
    ...casino,
    id: 'casino-420-laplace-activation',
    at: [-50.62, 31.47],
    target: casinoPrince.at,
    eyeHeight: 1.65,
    pitch: 0.04,
    staging: [{ ...casinoPrince, pose: 'zetsu' }],
    label: 'Close-up of Tserriednich activating Laplace’s Devil after being surprised',
    labelFr: 'Gros plan sur Tserriednich qui déclenche le Démon de Laplace après la surprise',
  }),
  view({
    ...casino,
    id: 'casino-420-laplace-approach',
    at: [-50.15, 29.68],
    target: [-52.57, 30.39],
    eyeHeight: 1.65,
    pitch: 0.33,
    staging: [casinoPrince, casinoHisokaPerched],
    label: 'Hisoka speaks from the cabinet in the predicted future',
    labelFr: 'Hisoka interpelle le prince du haut de la borne dans le futur prédit',
  }),
  view({
    ...casino,
    ...casinoImpactCamera,
    id: 'casino-420-laplace-disappearance',
    staging: [{ ...casinoPrince, pose: 'brace' }],
    label: 'Hisoka vanishes from the prince’s field of view in the forecast',
    labelFr: 'Hisoka disparaît du champ de vision du prince dans la prévision',
  }),
  view({
    ...casino,
    ...casinoImpactCamera,
    id: 'casino-420-laplace-kneel',
    staging: [{ ...casinoPrince, pose: 'kneeling' }, casinoHisokaOnFloor],
    label: 'The prince drops to his knees with Hisoka already behind him in the forecast',
    labelFr: 'Le prince tombe à genoux, Hisoka déjà dans son dos dans la prévision',
  }),
  view({
    ...casino,
    ...casinoImpactCamera,
    id: 'casino-420-laplace-corpse',
    staging: [fall, casinoHisokaOnFloor],
    label: 'Hisoka sees a fallen prince in the predicted future',
    labelFr: 'Hisoka découvre un prince à terre dans le futur prédit',
  }),
  view({
    ...casino,
    ...casinoImpactCamera,
    id: 'casino-420-laplace-replay',
    staging: [{ ...casinoPrince, pose: 'brace' }, casinoHisokaOnFloor],
    label: 'The same angle at the instant when the real prince dodges',
    labelFr: 'Le même cadrage à l’instant où le vrai prince esquive',
  }),
  view({
    ...casino,
    ...casinoImpactCamera,
    id: 'casino-420-laplace-divergence',
    staging: [{ ...fall, projection: true }, casinoHisokaOnFloor, casinoPrinceClear],
    label: 'The predicted body in Hisoka’s view and the prince alive beside it',
    labelFr: 'Le corps prédit dans le regard d’Hisoka et le prince vivant à côté',
  }),
]
