import type { Phase } from './scenePositions'
const base = 'tier-2-heilly-secret-hideout'
export const hideoutPhases: Record<string, Phase[]> = {
  '394.1': [
    {
      people: ['tassi', 'terebellum', 'chiffon-toto', 'montblanc-toto'],
      place: base,
      kind: 'deduction',
      detail:
        'Terebellum remet le corps de Tassi aux sœurs Toto dans la laverie · ch. 394, 398–400',
    },
    {
      people: [
        'morena-prudo',
        'matvere',
        'sodom',
        'orarge',
        'yokotani',
        'souffle',
        'notre',
        'dogman',
      ],
      place: base,
      kind: 'deduction',
      detail:
        'Morena donne ses ordres. Notre décrit à Soufflé le retour vers la 3131, puis Dogman reçoit sa mission. Aucun départ pour la 3131 n’est montré.',
    },
    {
      people: ['bille', 'tassi'],
      place: base,
      kind: 'deduction',
      detail:
        'Devant la porte intérieure du repaire, Bille frappe Tassi au cou par-derrière après son passage depuis la 3101. Le coup précède le transport du corps.',
    },
  ],
  '398.2': [
    {
      people: ['nobunaga-hazama'],
      place: base,
      kind: 'deduction',
      moving: ['nobunaga-hazama'],
      simultaneous: [
        {
          people: ['hinrigh-biganduffno'],
          place: base,
          kind: 'deduction',
          detail: 'Hinrigh se retourne à l’arrivée de Nobunaga dans la salle aux sept portes.',
        },
      ],
      detail:
        'Nobunaga franchit à son tour le seuil de la 3101 et rejoint Hinrigh dans la salle aux sept portes. Phinks et Feitan gardent le récepteur au N3.',
    },
  ],
  // At the answer they can still hear Morena and turn to see Borksen.
  // They close in only once she is accused. No door crossing is shown.
  '410.0': [
    {
      people: ['yokotani', 'voconte', 'orarge', 'gelato'],
      place: base,
      kind: 'deduction',
      detail: 'Les quatre témoins identifiés reviennent entourer Borksen après sa réponse',
      simultaneous: [
        {
          people: ['borksen', 'morena-prudo'],
          place: base,
          kind: 'deduction',
          detail: 'Morena contourne la table et rejoint Borksen',
        },
      ],
    },
    {
      people: ['borksen', 'morena-prudo'],
      place: base,
      moving: ['borksen'],
      kind: 'deduction',
      detail:
        'Borksen se lève, s’éloigne de la table et se retourne pour demander une visite à Morena. Aucun franchissement du seuil n’est visible.',
    },
  ],
}
