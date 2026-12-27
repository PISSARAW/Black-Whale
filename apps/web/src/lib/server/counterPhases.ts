import type { Phase } from './scenePositions'
const camilla = 'prince-camilla',
  benjamin = 'prince-benjamin'
const royal = 'tier-1-royal-residential-sector'
const suite = (n: number) => royal + '-room-' + n
const vvip = 'tier-1-vvip-living-quarters'
export const counterPhases: Record<string, Phase[]> = {
  '373.1': [
    {
      before: true,
      people: [camilla, 'musse'],
      place: suite(1002),
      kind: 'deduction',
      detail:
        'Musse vérifie au contact la mort de Camilla. Le chat surgit derrière lui près du bureau, probablement en 1002.',
    },
    {
      people: [camilla, 'duazul-hui-guo-rou'],
      place: suite(1002),
      kind: 'deduction',
      detail:
        'Après le réveil de Camilla, Duazul demande aux gardes de la laisser partir. La continuité du décor suggère la 1002.',
    },
  ],
  '373.2': [
    {
      people: [camilla],
      place: royal,
      detail: 'Camilla gagne le couloir après sa résurrection',
      moving: [camilla],
      before: true,
    },
    {
      before: true,
      people: [camilla, 'furykov', 'wolfe'],
      place: suite(1001),
      kind: 'sighting',
      detail:
        'À l’entrée de la 1001, Wolfe et Furykov ont ordre de ne pas tirer. Camilla abat Wolfe et blesse Furykov, protégé par le Ken.',
    },
    {
      people: [camilla, 'furykov', benjamin],
      place: suite(1001),
      kind: 'sighting',
      detail:
        'Dans le salon, Benjamin encaisse la salve sans tuer Camilla. Furykov lui immobilise le bras.',
    },
  ],
  '416.0': [
    {
      before: true,
      people: ['mozbe', 'taler', benjamin, 'furykov', 'butch'],
      place: vvip,
      kind: 'sighting',
      detail:
        'Mozbe et Taler ouvrent la porte de la 302 après la sommation. Le poste des gardes est distinct de la pièce du massage.',
    },
    {
      people: [camilla, benjamin, 'fukataki'],
      place: vvip,
      kind: 'sighting',
      detail:
        'Dans la 302, Benjamin résiste aux tirs de Camilla et tue Fukataki et une autre servante. Camilla reste en vie.',
    },
  ],
  '416.1': [
    {
      people: [benjamin, camilla],
      place: vvip,
      kind: 'sighting',
      detail:
        'Après la malédiction de Moswana, Benjamin expose Camilla au TSK-17 dans la 302. Aucune seconde résurrection n’est observée.',
    },
    {
      people: [benjamin, 'furykov', 'butch'],
      place: 'tier-1',
      moving: [benjamin, 'furykov', 'butch'],
      kind: 'deduction',
      detail:
        'Benjamin, Furykov et Butch quittent la 302 pour la 1004. Le rapport en chemin ne fixe pas leur couloir.',
    },
  ],
}
