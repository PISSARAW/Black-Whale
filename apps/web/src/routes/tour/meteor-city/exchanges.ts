import { placeLines, scene, type Exchange } from './placeLines'
export type { Exchange } from './placeLines'

export const exchanges: Record<string, Exchange[]> = {
  ...placeLines,
  run: [
    scene(
      [
        'Hé, tu fais la course ?',
        'J’ai même pas entendu le départ !',
        'Essaie de me rattraper !',
        'Tu vas voir au prochain virage !',
      ],
      [
        'Hey, are we racing?',
        'I didn’t even hear the start!',
        'Catch me if you can!',
        'Just wait for the next turn!',
      ],
    ),
    scene(
      [
        'Tu peux tenir cette allure longtemps ?',
        'Moi, je garde du souffle pour le retour.',
        'Jusqu’au prochain virage !',
        'Alors je cours avec toi !',
      ],
      [
        'Can you keep that pace up?',
        'I’m saving some breath for the way back.',
        'Until the next turn!',
        'Then I’ll race you there!',
      ],
    ),
  ],
  jump: [
    scene(
      [
        'Tu as vu la hauteur de ce saut ?',
        'Je parie que je peux faire pareil.',
        'À ton tour !',
        'Je vais prendre de l’élan !',
      ],
      [
        'Did you see how high that jump was?',
        'Bet I can do that too.',
        'Your turn!',
        'I’ll get a running start!',
      ],
    ),
    scene(
      [
        'Comment tu fais pour sauter si haut ?',
        'Il faut plier les genoux avant.',
        'Je prends de l’élan.',
        'Ah ! Je partais de trop près.',
      ],
      [
        'How do you jump so high?',
        'Bend your knees first.',
        'I take a running start.',
        'Oh! I was too close.',
      ],
    ),
  ],
  climb: [
    scene(
      [
        'Tu vois une prise au-dessus ?',
        'Il y a un rebord, juste là !',
        'Suis mes mains.',
        'Ça y est, je la vois !',
      ],
      [
        'See a handhold up there?',
        'There’s a ledge right there!',
        'Watch my hands.',
        'There, I see it!',
      ],
    ),
    scene(
      [
        'Tu me gardes une place là-haut ?',
        'Il faut se serrer un peu.',
        'Passe de mon côté.',
        'Merci, ça tient mieux ici.',
      ],
      [
        'Save me a spot up there?',
        'We’ll have to squeeze in.',
        'Come up on my side.',
        'Thanks, it’s steadier here.',
      ],
    ),
  ],
  heap: [
    scene(
      [
        'Ça tient, ce tas de ferraille ?',
        'La tôle bouge un peu sous les pieds.',
        'Prends le bord du tas.',
        'Oui, là ça ne bouge plus !',
      ],
      [
        'Is that scrap heap steady?',
        'The sheet metal shifts a bit.',
        'Try the edge of the pile.',
        'Yes, that’s much steadier!',
      ],
    ),
    scene(
      [
        'On voit la forêt du haut du tas ?',
        'Je vois déjà la cime des arbres !',
        'Grimpe voir !',
        'J’arrive, laisse-moi une prise !',
      ],
      [
        'Can you see the woods from the heap?',
        'I can see the treetops already!',
        'Climb up and see!',
        'Coming, save me a handhold!',
      ],
    ),
  ],
  walk: [
    scene(
      [
        'On va où après ?',
        'Moi, je veux retourner à l’église.',
        'Choisis le chemin !',
        'Alors on prend le prochain tournant.',
      ],
      [
        'Where to next?',
        'I want to go back to church.',
        'You pick the way!',
        'Let’s take the next turn.',
      ],
    ),
    scene(
      [
        'Ça te dit de marcher en rythme ?',
        'Un, deux… un, deux…',
        'Je donne le tempo !',
        'D’accord, je cale mes pas sur les tiens.',
      ],
      [
        'Want to walk in time?',
        'One, two… one, two…',
        'I’ll set the pace!',
        'Okay, I’ll match your steps.',
      ],
    ),
  ],
}
