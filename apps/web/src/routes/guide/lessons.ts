import type { Locale } from '$lib/i18n/config'
import { base } from '$app/paths'
import voyage from './voyage.webp'
import hatsu from './hatsu.webp'

export function lessons(locale: Locale) {
  const tr = (fr: string, en: string) => (locale === 'fr' ? fr : en)
  return [
    {
      id: 'voyage',
      title: tr('Suivre le voyage', 'Follow the voyage'),
      photo: voyage,
      related: 'timeline',
      steps: [
        {
          title: tr('Repérer le Black Whale', 'Locate the Black Whale'),
          body: tr(
            'Ouvre Hunter Earth et sélectionne le Black Whale sur le globe. Les îles et les côtes te donnent des points de repère.',
            'Open Hunter Earth and select the Black Whale on the globe. Use the islands and coastlines to get your bearings.',
          ),
          path: '/earth',
          label: 'Hunter Earth',
        },
        {
          title: tr('Choisir un chapitre', 'Pick a chapter'),
          body: tr(
            'Dans la chronologie, choisis un chapitre que tu as lu. Ouvre un événement pour retrouver sa référence dans le manga.',
            'In the timeline, select a chapter you have read. Open an event to find the corresponding manga reference.',
          ),
          path: '/timeline',
          label: tr('Chronologie', 'Timeline'),
        },
        {
          title: tr('Retrouver les passagers', 'Find the passengers'),
          body: tr(
            'Ouvre la reconstitution et avance d’un événement à l’autre pour suivre les positions documentées des passagers à bord.',
            'Open the reconstruction and go from event to event to follow passengers’ documented positions on board.',
          ),
          path: '/reconstruction',
          label: tr('Reconstitution', 'Reconstruction'),
        },
      ],
    },
    {
      id: 'visit',
      title: tr('Explorer le navire', 'Explore the ship'),
      photo: base + '/voyage/la-traversee-affiche.webp',
      related: 'tour',
      steps: [
        {
          title: tr('Choisir un pont', 'Choose a deck'),
          body: tr(
            'Sur la carte de Ship, sélectionne l’un des cinq ponts. Zoome puis choisis une pièce pour en consulter la fiche.',
            'Choose one of the five decks on the Ship map. Zoom in and select a room to inspect it.',
          ),
          path: '/ship',
          label: 'Ship',
        },
        {
          title: tr('Entrer dans une pièce', 'Enter a room'),
          body: tr(
            'Dans Tour, choisis la pièce dans l’index. Utilise Z, Q, S et D ou les flèches pour marcher. Sur mobile, déplace le manche à gauche et glisse à droite pour regarder autour de toi.',
            'Select the room in Tour. Move with the arrow keys. On mobile, use the left stick and swipe on the right to look around.',
          ),
          path: '/tour',
          label: tr('Visite virtuelle', 'Virtual Tour'),
        },
        {
          title: tr('Vérifier la reconstitution', 'Check the reconstruction'),
          body: tr(
            'Appuie sur L dans Tour pour afficher les preuves. Le registre des sources indique les pièces et les angles de vue tirés du manga.',
            'Press L in Tour to show evidence. The source register identifies the rooms and viewing angles that come from the manga.',
          ),
          path: '/tour/sources',
          label: tr('Sources', 'Sources'),
        },
      ],
    },
    {
      id: 'use-nen',
      title: tr('Utiliser un Hatsu', 'Use a Hatsu'),
      photo: hatsu,
      related: 'hatsu',
      steps: [
        {
          title: tr('Choisir une capacité', 'Choose an ability'),
          body: tr(
            'Ouvre les pouvoirs de Nen. Cherche une capacité par nom ou par utilisateur, puis active son Hatsu depuis la fiche.',
            'Open the Nen abilities catalogue. Look up an ability or its user, then activate the Hatsu from its entry.',
          ),
          path: '/abilities',
          label: tr('Pouvoirs de Nen', 'Nen abilities'),
        },
        {
          title: tr('Trouver une cible compatible', 'Find a compatible target'),
          body: tr(
            'Sur Ship, ouvre le menu NEN. Si la technique exige un personnage, sélectionne son marqueur sur la carte. Vérifie le coût et les conditions du pouvoir.',
            'Open NEN on Ship. For techniques that require a character, select their marker on the map. Check the cost and conditions.',
          ),
          path: '/ship',
          label: 'Ship',
        },
        {
          title: tr('Déclencher le Hatsu', 'Trigger the Hatsu'),
          body: tr(
            'Dans Tour, vise la cible avec le réticule. Relâche rapidement H ou clique pour déclencher le Hatsu. Les commandes dépendent de la technique active.',
            'In Tour, aim at a target with the reticle. Tap H briefly or click to trigger the Hatsu. Controls depend on the active technique.',
          ),
          path: '/tour',
          label: tr('Visite virtuelle', 'Virtual Tour'),
        },
      ],
    },
  ] as const
}
export type Lesson = ReturnType<typeof lessons>[number]
