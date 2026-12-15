const french = [
  [
    'À débit constant, que double une réserve deux fois plus grande ?',
    'La durée disponible',
    'Le débit instantané',
  ],
  ['Tu augmentes le débit avant une divination. Quel principe appliques-tu ?', 'Ren', 'Zetsu'],
  [
    'Tu suspectes un objet dissimulé par In. Où concentrer Gyo ?',
    'Dans les yeux',
    'Dans les pieds',
  ],
  [
    'Une aura qui reste attachée prend une propriété élastique. Quel apprentissage viser ?',
    'Transformation',
    'Émission',
  ],
  [
    'Deux élèves ont le même degré de maîtrise. Leur réserve est-elle identique ?',
    'Impossible à déduire',
    'Oui, par définition',
  ],
  [
    'Pour renforcer un pouvoir, tu acceptes de perdre ton Nen en cas de transgression. Que décris-tu ?',
    'La sanction d’un serment',
    'La portée de l’effet',
  ],
  [
    'Gon choisit de donner une forme tranchante à son aura. Quelle variante prépare-t-il ?',
    'Ciseaux',
    'Feuille',
  ],
  [
    'La créature consomme l’aura de son hôte. Quelle relation est attestée ?',
    'Parasitisme',
    'Coopération volontaire',
  ],
  [
    'Une alarme s’éteint au départ du garde. Quel test distingue distance et ligne de vue ?',
    'Masquer le garde sans le déplacer',
    'Répéter le départ à l’identique',
  ],
  [
    'La copie de Kastro existe, mais ne suit plus ses ordres. Quelle opération suspecter ?',
    'Manipulation',
    'Matérialisation',
  ],
]
const english = [
  [
    'At a fixed output rate, what doubles with twice the reserves?',
    'Available duration',
    'Instantaneous output',
  ],
  ['You increase output before divination. Which principle applies?', 'Ren', 'Zetsu'],
  ['You suspect an object hidden with In. Where should you focus Gyo?', 'Eyes', 'Feet'],
  ['Attached aura gains elasticity. What should you practise?', 'Transmutation', 'Emission'],
  [
    'Do two students of the same rank have identical reserves?',
    'Cannot infer',
    'Yes, by definition',
  ],
  [
    'You accept losing Nen if you break a rule. What does this describe?',
    'A vow’s penalty',
    'The effect’s range',
  ],
  ['Gon gives his aura a cutting edge. Which branch is he preparing?', 'Scissors', 'Paper'],
  [
    'A creature drains its host’s aura. Which relationship is confirmed?',
    'Parasitism',
    'Voluntary cooperation',
  ],
  [
    'An alarm ends when a guard leaves. How can you distinguish range from line of sight?',
    'Hide the guard without moving them',
    'Repeat the same departure',
  ],
  [
    'Kastro’s copy still exists but ignores orders. Which operation should you investigate?',
    'Manipulation',
    'Conjuration',
  ],
]
export const examFor = (fr: boolean) =>
  (fr ? french : english).map(([question, right, wrong]) => ({ question, right, wrong }))
