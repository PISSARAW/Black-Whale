// Opening line, another child's answer, optional player response, acknowledgement.
type Lines = [string, string, string, string]
export type Exchange = { fr: Lines; en: Lines }
export function scene(fr: Lines, en: Lines): Exchange {
  return { fr, en }
}

export const placeLines: Record<string, Exchange[]> = {
  quartier: [
    scene(
      [
        'Tu sens cette odeur de pain chaud ?',
        'Ça vient de la rue du marché.',
        'On en partage un ?',
        'Je prends le quignon !',
      ],
      [
        'Smell that fresh bread?',
        'It’s coming from the market.',
        'Want to split a loaf?',
        'I call the crust!',
      ],
    ),
    scene(
      [
        'Qui a dessiné sur le mur de l’atelier ?',
        'Moi. C’est une carte du quartier.',
        'Et la grosse tache ?',
        'C’est nous. On est ici !',
      ],
      [
        'Who drew on the workshop wall?',
        'Me. It’s a map of the neighbourhood.',
        'What’s the big blot?',
        'That’s us. We’re here!',
      ],
    ),
  ],
  decharge: [
    scene(
      [
        'Tu cherches quoi dans tous ces tas ?',
        'Une télé avec les deux boutons !',
        'Une cassette qui marche.',
        'Alors garde les yeux ouverts, je fouille de ce côté.',
      ],
      [
        'What are you looking for in all this junk?',
        'A TV with both knobs!',
        'A tape that still plays.',
        'Keep looking, I’ll search this side.',
      ],
    ),
    scene(
      [
        'Tu entends ce cliquetis dans la ferraille ?',
        'Ça fait comme un petit tambour.',
        'On le met dans notre spectacle ?',
        'Oui ! Pour les pas du géant.',
      ],
      [
        'Hear that rattle in the scrap?',
        'Sounds like a tiny drum.',
        'Use it in our show?',
        'Yes! For the giant’s footsteps.',
      ],
    ),
  ],
  foret: [
    scene(
      [
        'Tu as vu les traces entre les arbres ?',
        'Elles tournent autour de cette racine.',
        'On les suit ?',
        'D’accord. Marque le chemin du retour.',
      ],
      [
        'See the tracks between the trees?',
        'They go round that root.',
        'Shall we follow them?',
        'Okay. Mark the way back.',
      ],
    ),
    scene(
      [
        'Si on se perd dans les bois, on fait quel cri ?',
        'Le hibou. Je sais faire le hibou.',
        'Trois petits sifflements.',
        'Vas-y, je vais essayer de t’imiter.',
      ],
      [
        'What’s our call if we get lost?',
        'An owl. I can do an owl.',
        'Three short whistles.',
        'Go on, I’ll try to copy you.',
      ],
    ),
  ],
  abords: [
    scene(
      [
        'Qui ouvre les portes de l’église ce soir ?',
        'Je veux bien. Vous ferez entrer les petits.',
        'Je m’en occupe.',
        'Alors je garde les places du premier rang.',
      ],
      [
        'Who’s opening the church doors tonight?',
        'I will. You help the little ones in.',
        'I’ll do it.',
        'Then I’ll save the front row.',
      ],
    ),
    scene(
      [
        'Le parvis ferait une sacrée scène, hein ?',
        'Avec tout le quartier pour public !',
        'On répète ici ?',
        'D’accord. Tu annonces le spectacle !',
      ],
      [
        'The square would make a great stage, wouldn’t it?',
        'With the whole neighbourhood watching!',
        'Rehearse here?',
        'Sure. You announce the show!',
      ],
    ),
  ],
  eglise: [
    scene(
      [
        'Tu crois que ma voix porte jusqu’au fond ?',
        'Même en chuchotant, on t’entend.',
        'Je vais au fond écouter.',
        'Lève la main si tu m’entends !',
      ],
      [
        'Does my voice reach the back?',
        'I can even hear you whisper.',
        'I’ll listen from the back.',
        'Raise your hand if you hear me!',
      ],
    ),
    scene(
      [
        'On s’assoit où cette fois ?',
        'Près de l’allée, pour filer en coulisses.',
        'Devant !',
        'Alors garde-moi une place près de toi.',
      ],
      [
        'Where are we sitting this time?',
        'On the aisle, near the wings.',
        'Up front!',
        'Save me a seat next to you.',
      ],
    ),
  ],
  audiovisuel: [
    scene(
      [
        'Qui a rembobiné la cassette ?',
        'Pas moi. J’ai peur de casser la bande.',
        'Je le fais.',
        'Doucement sur le bouton, il coince.',
      ],
      [
        'Who rewound the tape?',
        'Not me. I’m afraid I’ll break it.',
        'I’ll do it.',
        'Easy on the button, it sticks.',
      ],
    ),
    scene(
      [
        'On regarde la fin en premier ?',
        'Et gâcher la surprise ?',
        'Juste le générique.',
        'Bonne idée. Je veux apprendre la chanson.',
      ],
      [
        'Watch the ending first?',
        'And ruin the surprise?',
        'Just the credits.',
        'Good idea. I want to learn the song.',
      ],
    ),
  ],
  auditorium: [
    scene(
      [
        'Tu vois bien la scène, de là ?',
        'Oui, sauf quand un grand est devant.',
        'On change de place ?',
        'Viens, au milieu on verra tout.',
      ],
      [
        'Can you see the stage from there?',
        'Yes, unless someone tall sits in front.',
        'Want to switch seats?',
        'Come on, we’ll see everything from the middle.',
      ],
    ),
    scene(
      [
        'Tu sais imiter une foule qui applaudit ?',
        'À deux, peut-être.',
        'Je tape des pieds !',
        'Parfait, moi je tape dans les mains.',
      ],
      [
        'Can you sound like a cheering crowd?',
        'Maybe with two of us.',
        'I’ll stomp my feet!',
        'Perfect, I’ll clap.',
      ],
    ),
  ],
  repetition: [
    scene(
      [
        'Qui fait le méchant aujourd’hui ?',
        'Moi ! J’ai travaillé mon rire.',
        'Je prends le rôle.',
        'Alors fais-moi ton rire le plus terrible.',
      ],
      [
        'Who’s playing the villain today?',
        'Me! I’ve been practising my laugh.',
        'I’ll take the part.',
        'Give me your most evil laugh, then.',
      ],
    ),
    scene(
      [
        'Je bloque toujours sur la dernière phrase.',
        'Je peux te souffler le premier mot.',
        'On reprend ensemble ?',
        'Oui. À trois, depuis le début !',
      ],
      [
        'I keep forgetting the last line.',
        'I can give you the first word.',
        'Try it together?',
        'Yes. From the top on three!',
      ],
    ),
  ],
  usine: [
    scene(
      [
        'Tu entends comme ça résonne ici ?',
        'On dirait que les machines répondent.',
        'Je tape deux fois ?',
        'Vas-y, je compte les échos.',
      ],
      [
        'Hear that echo in here?',
        'Sounds like the machines are talking back.',
        'Shall I knock twice?',
        'Go ahead, I’ll count the echoes.',
      ],
    ),
    scene(
      [
        'Tu crois qu’on fabriquait quoi ici ?',
        'Des pièces pour des camions, peut-être.',
        'Des robots géants !',
        'Alors on cherche les pieds en premier.',
      ],
      [
        'What did they make here?',
        'Truck parts, maybe.',
        'Giant robots!',
        'Let’s look for the feet first.',
      ],
    ),
  ],
  cimetiere: [
    scene(
      [
        'On peut ralentir un peu ici ?',
        'Oui. On a tout le temps.',
        'Je reste avec toi.',
        'Merci. On marche encore un peu ?',
      ],
      [
        'Can we slow down here?',
        'Yes. We’ve got time.',
        'I’ll stay with you.',
        'Thanks. Shall we walk a little farther?',
      ],
    ),
    scene(
      [
        'Tu connais les noms sur ces pierres ?',
        'Quelques-uns. Je les lis quand je passe.',
        'On les lit ensemble ?',
        'Oui. Tout doucement.',
      ],
      [
        'Do you know the names on these stones?',
        'Some. I read them when I pass.',
        'Read them together?',
        'Yes. Very softly.',
      ],
    ),
  ],
  'vallee-brumeuse': [
    scene(
      [
        'Tu vois encore les arbres derrière nous ?',
        'À peine. La brume monte vite.',
        'Reste près de moi.',
        'Je te suis au bruit de tes pas.',
      ],
      [
        'Can you still see the trees behind us?',
        'Barely. The mist is rising fast.',
        'Stay close.',
        'I’ll follow your footsteps.',
      ],
    ),
    scene(
      [
        'C’était ton ombre dans la brume ?',
        'J’espère bien que oui.',
        'Tu as eu peur ?',
        'Un tout petit peu. Ne le répète pas.',
      ],
      [
        'Was that your shadow in the mist?',
        'I sure hope so.',
        'Were you scared?',
        'A tiny bit. Don’t tell anyone.',
      ],
    ),
  ],
  decombres: [
    scene(
      [
        'Tu arrives à imaginer la rue avant ?',
        'Là, ça devait être une maison.',
        'Je vois une boutique.',
        'Avec une grande vitrine, juste ici.',
      ],
      [
        'Can you picture the street before?',
        'That must have been a house.',
        'I see a shop.',
        'With a big window, right here.',
      ],
    ),
    scene(
      [
        'On fait demi-tour après les décombres ?',
        'Oui, avant que la brume revienne.',
        'Encore un petit tour.',
        'D’accord, mais on reste ensemble.',
      ],
      [
        'Turn back after the ruins?',
        'Yes, before the mist comes back.',
        'One more look around.',
        'Okay, but let’s stick together.',
      ],
    ),
  ],
}
