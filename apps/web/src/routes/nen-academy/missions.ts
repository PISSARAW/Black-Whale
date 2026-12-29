type Option = { id: string | null; note: string; pose: string }
type Script = [number, string, string][]
const french: Record<number, Script> = {
  0: [
    [
      0,
      'Un guetteur cherche ta signature. Fais disparaître ton aura.',
      'Ton aura reste perceptible. Le guetteur te repère.',
    ],
    [
      1,
      'Tu es à découvert. Rétablis une fine protection sans accélérer le débit.',
      'Le guetteur approche. Garde juste une enveloppe au contact de la peau.',
    ],
  ],
  1: [
    [1, 'Suis ta cible sans laisser de trace d’aura.', 'Une trace d’aura trahit ta position.'],
    [
      3,
      'La cible tourne au coin. Accroche-la avec une aura élastique.',
      'La cible s’échappe. Il faut donner une propriété à ton aura.',
    ],
  ],
  4: [
    [
      0,
      'Le coup arrive. Répète le geste défensif avant de riposter.',
      'Tu frappes trop tôt et ta garde s’ouvre.',
    ],
    [
      1,
      'L’ouverture dure une seconde. Montre la précision du geste acquis.',
      'La garde tient, mais tu laisses passer l’ouverture.',
    ],
  ],
  5: [
    [
      0,
      'Avant de lancer Chain Jail, vérifie qui tu as le droit de viser.',
      'Le prix à payer ne te dit pas qui tu peux viser.',
    ],
    [
      1,
      'Tu t’es trompé de cible. Identifie ce qui met ta vie en jeu.',
      'Tu connais la restriction. Examine maintenant sa sanction.',
    ],
  ],
  8: [
    [
      0,
      'La poignée tourne. Commence par isoler ce qui a été vu.',
      'Tu as déjà lancé un test. Reviens au témoignage.',
    ],
    [
      1,
      'La silhouette a disparu. Sonde le couloir au-delà de ton champ de vision.',
      'Un témoignage ne te permet pas de localiser la silhouette.',
    ],
  ],
  9: [
    [
      1,
      'Tu n’as le temps que pour une seule attaque après la charge. Choisis la capacité adaptée.',
      'Créer puis piloter une copie demande deux opérations.',
    ],
    [
      0,
      'Il te faut maintenant un leurre qui reproduise chacun de tes gestes.',
      'Une seule frappe ne permet pas de guider un leurre.',
    ],
  ],
}
const english: Record<number, Script> = {
  0: [
    [
      0,
      'A lookout is tracking your aura. Hide your presence.',
      'Your aura is still detectable. The lookout spots you.',
    ],
    [
      1,
      'You are exposed. Restore a thin protective layer without increasing output.',
      'The lookout is closing in. Keep just a thin layer against your skin.',
    ],
  ],
  1: [
    [
      1,
      'Follow your target without leaving a trace of aura.',
      'Your aura gives away your position.',
    ],
    [
      3,
      'Your target turns a corner. Attach an elastic strand of aura.',
      'They slip away. Give your aura a property.',
    ],
  ],
  4: [
    [
      0,
      'A blow is coming. Rehearse your defensive move first.',
      'You strike early and leave your guard open.',
    ],
    [
      1,
      'The opening lasts a second. Show the accuracy of your practised strike.',
      'Your guard holds but the opportunity is gone.',
    ],
  ],
  5: [
    [
      0,
      'Before you use Chain Jail, check who you may target.',
      'The penalty does not tell you whom you may target.',
    ],
    [
      1,
      'You chose the wrong target. Identify what puts your life at risk.',
      'You know the restriction. Now check the penalty.',
    ],
  ],
  8: [
    [
      0,
      'The handle turns. First establish what was actually seen.',
      'You already ran a test. Go back to the witness.',
    ],
    [
      1,
      'The figure has vanished. Search the corridor beyond your line of sight.',
      'A testimony alone cannot locate the figure.',
    ],
  ],
  9: [
    [
      1,
      'You only have time for one attack after charging. Pick a suitable ability.',
      'Creating and controlling a copy takes two operations.',
    ],
    [
      0,
      'Now you need a decoy that mirrors your movements.',
      'A single strike cannot control a decoy.',
    ],
  ],
}
export function mission(index: number, options: Option[], fr: boolean): Script {
  if (index === 3) return affinity(options, fr)
  if (index === 7) return collective(options, fr)
  if (index === 9 && !options[0].id)
    return fr
      ? [
          [0, 'Fais apparaître un leurre.', 'Il n’y a encore rien à diriger.'],
          [1, 'Fais bouger le leurre.', 'La copie reste immobile.'],
        ]
      : [
          [0, 'Create a decoy.', 'There is nothing to control yet.'],
          [1, 'Move it.', 'The copy is motionless.'],
        ]
  return (fr ? french : english)[index] ?? []
}
function affinity(options: Option[], fr: boolean): Script {
  if (!options[0].id)
    return [
      [
        0,
        fr
          ? 'La feuille a bougé sur l’eau. Quel aspect du Nen viens-tu de tester ?'
          : 'A leaf moved on the water. What did you test?',
        fr ? 'Tu n’as encore créé aucune capacité.' : 'You have not designed an ability yet.',
      ],
    ]
  const i = Math.max(
    0,
    options.findIndex((o) => o.id === 'hisoka'),
  )
  const type = options[i].note.split(' · ')[0]
  return [
    [
      i,
      fr
        ? 'Retrouve le combattant qui illustre cette catégorie · ' + type
        : 'Find the fighter who demonstrates this category · ' + type,
      fr
        ? 'Observe sa technique et essaie un autre portrait.'
        : 'Study the technique and try another portrait.',
    ],
  ]
}

function collective(options: Option[], fr: boolean): Script {
  if (options[0].id === 'camilla' && options.length === 1)
    return [
      [
        0,
        fr
          ? 'Le pouvoir se déclenche au dernier souffle. Repère le moment décisif.'
          : 'This ability triggers at the last breath. Find the decisive moment.',
        fr ? 'Observe le déclencheur.' : 'Look for the trigger.',
      ],
    ]
  const target = options.findIndex((o) => o.id === 'halkenburg' || o.pose === 'group')
  if (target >= 0)
    return [
      [
        target,
        fr
          ? 'Le pouvoir faiblit quand les alliés se dispersent. Quelle piste tester ?'
          : 'The power fades as allies disperse. What should you test?',
        fr ? 'La source dépend de plusieurs personnes.' : 'Several people provide the aura.',
      ],
    ]
  return [
    [
      0,
      fr
        ? 'Le prince s’épuise pendant que la bête agit. Repère la source de son aura.'
        : 'The prince tires as the beast acts. Identify the source of its aura.',
      fr ? 'Cherche l’hôte.' : 'Look for the host.',
    ],
  ]
}
