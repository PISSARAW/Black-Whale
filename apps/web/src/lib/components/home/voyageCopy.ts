import type { Locale } from '$lib/i18n/config'

export const voyageCopy = {
  fr: {
    title: 'La Traversée',
    watch: 'Voir La Traversée',
    duration: '2 min 28',
    hatsu: 'Utiliser un Hatsu',
    close: 'Fermer',
    controls: 'Commandes du Hatsu',
    change: 'Changer de Hatsu',
    sealed: 'Votre Nen est scellé pour le moment.',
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
    change: 'Change Hatsu',
    sealed: 'Your Nen is currently sealed.',
    unavailable: 'The interactive sequence is temporarily unavailable.',
    frenchCaptions: 'Français',
    englishCaptions: 'English',
  },
} satisfies Record<Locale, Record<string, string>>
