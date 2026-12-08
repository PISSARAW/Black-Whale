import type { Locale } from '$lib/i18n/config'
import type { VoyageReaction } from './voyageReactions'

type Copy = {
  title: string
  watch: string
  duration: string
  hatsu: string
  close: string
  controls: string
  instructions: string
  cast: (technique: string) => string
  change: string
  subject: string
  boat: string
  sealed: string
  reactions: Record<VoyageReaction, string>
  replay: string
  play: string
  pause: string
  unavailable: string
  frenchCaptions: string
  englishCaptions: string
}

export const voyageCopy = {
  fr: {
    title: 'La Traversée',
    watch: 'Voir La Traversée',
    duration: '2 min 28',
    hatsu: 'Utiliser un Hatsu',
    close: 'Fermer',
    controls: 'Commandes du Hatsu',
    instructions: 'Visez la cible à l’image ou utilisez le bouton pour déclencher votre Hatsu.',
    cast: (technique) => `Lancer ${technique}`,
    change: 'Changer de Hatsu',
    subject: 'Cible',
    boat: 'Canot',
    sealed: 'Votre Nen est scellé pour le moment.',
    reactions: {
      pull: 'Le lien se tend et tire sur la cible.',
      bind: 'Les liens se referment et retiennent la cible.',
      impact: 'L’impact fait vibrer la cible et l’eau autour.',
      portal: 'Un passage s’ouvre sur la cible et déforme ses contours.',
      smoke: 'La fumée couvre la cible puis dérive dans le vent.',
      scan: 'La cible est suivie au ralenti.',
      resonance: 'L’onde se propage autour de la cible. La houle s’entend moins fort.',
      mark: 'La marque de votre Hatsu suit la cible.',
    },
    replay: 'Rejouer',
    play: 'Lire la séquence',
    pause: 'Mettre en pause',
    unavailable: 'La séquence interactive est momentanément indisponible.',
    frenchCaptions: 'Français',
    englishCaptions: 'English',
  },
  en: {
    title: 'The Crossing',
    watch: 'Watch The Crossing',
    duration: '2 min 28 sec',
    hatsu: 'Use a Hatsu',
    close: 'Close',
    controls: 'Hatsu controls',
    instructions: 'Aim at the target in the frame or press the button to use your Hatsu.',
    cast: (technique) => `Cast ${technique}`,
    change: 'Change Hatsu',
    subject: 'Target',
    boat: 'Lifeboat',
    sealed: 'Your Nen is currently sealed.',
    reactions: {
      pull: 'The tether tightens and pulls on the target.',
      bind: 'The restraints close around the target.',
      impact: 'The impact shakes the target and the water around it.',
      portal: 'A passage opens and bends the outline of the target.',
      smoke: 'Smoke covers the target and drifts with the wind.',
      scan: 'The target is tracked in slow motion.',
      resonance: 'A wave moves away from the target and the sound of the sea softens.',
      mark: 'Your Hatsu’s mark follows the target.',
    },
    replay: 'Replay',
    play: 'Play the sequence',
    pause: 'Pause',
    unavailable: 'The interactive sequence is temporarily unavailable.',
    frenchCaptions: 'Français',
    englishCaptions: 'English',
  },
} satisfies Record<Locale, Copy>
