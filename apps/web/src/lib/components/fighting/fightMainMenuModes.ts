const versusModes = (fr: boolean) => [
  {
    id: 'versus-ai' as const,
    number: '01',
    name: fr ? 'Contre l’IA' : 'Versus AI',
    tag: fr ? 'SOLO' : 'SOLO',
    description: fr
      ? 'Choisis ton rival. Fais parler ton Nen.'
      : 'Choose your rival. Let your Nen do the talking.',
  },
  {
    id: 'versus-local' as const,
    number: '02',
    name: fr ? 'Versus local' : 'Local versus',
    tag: fr ? '2 JOUEURS' : '2 PLAYERS',
    description: fr
      ? 'Un écran. Deux combattants. Aucun détour.'
      : 'One screen. Two fighters. Settle the score.',
  },
]

export const fightMainMenuModes = (fr: boolean) => [
  ...versusModes(fr),
  {
    id: 'versus-rayxie' as const,
    number: '03',
    name: fr ? 'Affronter Rayxie' : 'Challenge Rayxie',
    tag: 'IA / AI',
    description: fr
      ? 'Tu joues. Le réseau Rayxie guide ton adversaire. Repli local si indisponible.'
      : 'You play. The Rayxie network guides your rival. Local fallback when unavailable.',
  },
  {
    id: 'training' as const,
    number: '04',
    name: fr ? 'Entraînement' : 'Training',
    tag: fr ? 'LIBRE' : 'FREE PLAY',
    description: fr
      ? 'Travaille tes combos et maîtrise tes techniques.'
      : 'Practice your combos. Master your techniques.',
  },
]
