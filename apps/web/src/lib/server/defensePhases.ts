import { camera } from './automaticPhases'
import type { Phase } from './scenePositions'
const base = 'tier-2-heilly-secret-hideout'
const hin = 'hinrigh-biganduffno'
const nobu = 'nobunaga-hazama'
export const defensePhases: Record<string, Phase[]> = {
  '382.2': [
    {
      people: ['shikaku', 'prince-halkenburg'],
      place: 'tier-1-royal-residential-sector',
      kind: 'sighting',
      detail:
        'Shikaku déploie Culdcept face à Halkenburg près de la 1009. La flèche traverse son écran.',
    },
  ],
  '391.0': [
    {
      people: [hin, 'padaille'],
      place: 'tier-3',
      kind: 'sighting',
      detail:
        'Padaille arrive par-derrière. Un pigeon de Hinrigh lui menotte les poignets dans le passage public.',
    },
    {
      people: [hin, 'quorolle', 'tevelares'],
      place: 'tier-3',
      kind: 'sighting',
      detail:
        'Quorolle et Tevelares tirent sur Hinrigh et ses pigeons renforcés. Les balles ne percent pas les menottes.',
    },
    {
      people: [hin, 'padaille'],
      place: 'tier-3',
      kind: 'sighting',
      detail:
        'La perceuse traverse la main gauche de Hinrigh. Un autre pigeon entrave la cheville et le poignet gauches de Padaille.',
    },
    camera,
  ],
  '399.1': [
    // Preserve the established ID of the return. The predecessor orders the retreat first.
    {
      people: [hin],
      place: 'tier-3-residential-room-3101',
      detail: 'Hinrigh revient en 3101 sans l’émetteur, laissé sous un meuble de la laverie',
      moving: [hin],
    },
    {
      people: [hin],
      place: base,
      kind: 'deduction',
      detail:
        'Hinrigh ferme la porte de la laverie. Les gardes de LSDF frappent de l’autre côté pendant qu’il cache la balise.',
      simultaneous: [
        {
          people: [nobu],
          place: 'tier-3-residential-room-3101',
          kind: 'sighting',
          detail: 'Déjà expulsé, Nobunaga examine la porte de la 3101 avant le retour de Hinrigh.',
        },
      ],
    },
  ],
}
