import { recovery } from './automaticPhases'
import type { Phase } from './scenePositions'
const lynch = 'lynch-fullbokko',
  zakuro = 'zakuro-custard',
  hin = 'hinrigh-biganduffno'
const at3 = (people: string[], detail: string): Phase => ({
  people,
  detail,
  kind: 'sighting',
  place: 'tier-3',
})
export const offensePhases: Record<string, Phase[]> = {
  '390.4': [
    at3(['bille', zakuro], 'Au restaurant, Bille entaille le cou de Zakuro par-derrière.'),
    at3(
      [zakuro, 'bille'],
      'Zakuro immobilise Bille avec le sang de sa blessure puis le projette au sol.',
    ),
    at3(
      [lynch, 'perigord'],
      'Lynch frappe Perigord pour l’interroger avec Body and Soul. Seuls les deux intéressés entendent la réponse.',
    ),
  ],
  '390.5': [
    at3(
      [hin, lynch, zakuro],
      'Hinrigh rejoint Lynch et Zakuro puis touche les armes des deux soldats au moment de proposer de l’argent.',
    ),
    at3(
      [hin, lynch, zakuro],
      'Le trio s’éloigne au N3. Les canons transformés en serpents tirent sur leurs porteurs restés en arrière.',
    ),
  ],
  '392.0': [
    at3(
      [lynch, 'hanal'],
      'Lynch frappe Hanal au ventre dans la galerie. Sa réponse écarte cette piste.',
    ),
    ...recovery,
  ],
  '392.1': [
    at3(
      [lynch, 'bonolenov-ndongo'],
      'Lynch atteint le faux Hisoka puis subit le contre. Bonolenov est identifié rétrospectivement.',
    ),
    at3(
      [zakuro, 'bonolenov-ndongo', lynch],
      'Zakuro fait face au faux Hisoka près de Lynch à terre. Il n’a pas entendu la réponse de Body and Soul.',
    ),
  ],
}
