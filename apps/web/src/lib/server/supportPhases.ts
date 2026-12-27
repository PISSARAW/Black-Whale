import type { Phase } from './scenePositions'

const suite = (n: number) => 'tier-1-royal-residential-sector-room-' + n
const lesson = (people: string[], detail: string): Phase => ({
  people,
  detail,
  place: suite(1014),
  kind: 'sighting',
})
const test = (student: string, detail: string) => lesson(['bill', 'kurapika', student], detail)
const fight = (people: string[], detail: string): Phase => ({
  people,
  detail,
  place: 'tier-2-heilly-secret-hideout',
  kind: 'deduction',
})
export const supportPhases: Record<string, Phase[]> = {
  '388.0': [
    test(
      'ladiolus',
      'Ladiolus passe seul avec Bill et Kurapika dans la chambre. Bill approche les mains de la graine.',
    ),
    lesson(
      ['ladiolus', 'furykov', 'satobi'],
      'Furykov observe Ladiolus à sa sortie depuis la salle où attend Satobi.',
    ),
    test('maor', 'Maor entre à son tour dans la chambre pour le test d’Erigeron.'),
    lesson(['maor', 'furykov', 'satobi'], 'Furykov évalue Maor à sa sortie devant Satobi.'),
    test('yuri', 'Yuri entoure le verre de ses mains. L’eau déborde et la graine germe.'),
    test('satobi', 'Plus tard le même jour, Satobi emprunte Erigeron dans la chambre.'),
    {
      people: ['satobi'],
      place: suite(1007),
      kind: 'sighting',
      detail: 'Satobi regagne la 1007 après son apprentissage.',
    },
  ],
  '399.0': [
    fight(
      ['terebellum', 'souffle'],
      'Après le premier couteau, Soufflé saisit le bras gauche de Terebellum. Il la repousse.',
    ),
    fight(
      ['orarge', 'perigord'],
      'Orarge interpose un magazine devant Perigord contre le second couteau.',
    ),
    fight(
      ['terebellum', 'yokotani'],
      'Au coup de sabre de Nobunaga, Terebellum touche l’épaule de Yokotani de la main droite et saigne du bras gauche.',
    ),
  ],
  '402.0': [
    {
      people: ['basho', 'prince-fugetsu', 'kaiser'],
      place: suite(1007),
      kind: 'sighting',
      detail: 'Au seuil de la 1007, Basho remet son haïku à Fugetsu devant Kaiser.',
    },
    {
      people: ['basho', 'scairt'],
      place: suite(1007),
      kind: 'sighting',
      detail: 'Basho rejoint Scairt à l’entrée de la 1007 sous les yeux de Kaiser.',
    },
  ],
}
