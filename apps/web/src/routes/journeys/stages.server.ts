import type { Locale } from '$lib/i18n/config'
import type { Journey } from '$lib/server/journeyCatalog'
import { stagePlace, type Stop } from './stagePlaces.server'
import { viewpoints } from './viewpoints.server'
import { shotFor } from './itinerary.server'

// One chapter can contain several distinct observations of the same event.
// Use its public Timeline anchor unless a beat has a more specific one.
type Text = [heading: string, description: string]
interface Beat {
  shot: string
  fr: Text
  en: Text
  event?: string
  stop?: Stop
  beforeReveal?: string
}

const sequences: Record<string, Beat[]> = {
  'suite-1014': [
    {
      shot: '/voyage/black-whale-at-sea.jpg',
      event: 'ship-departs',
      stop: 'departure',
      fr: [
        'Midi, au large de Kakin',
        'Le Black Whale quitte le port. La corne de brume donne le signal du départ.',
      ],
      en: ['Noon, off the coast of Kakin', 'The foghorn sounds as the Black Whale leaves port.'],
    },
    {
      shot: 'woble-bathroom',
      fr: [
        'La salle de bains',
        'Woody meurt entre 12 h 15 et 12 h 30. Kurapika et les gardes le retrouvent vidé de son sang.',
      ],
      en: [
        'The bathroom',
        'Woody dies between 12:15 and 12:30. Kurapika and the guards find him drained of blood.',
      ],
    },
    {
      shot: 'woble-threshold',
      event: 'four-more-guards-are-found-exsanguinated',
      stop: 'corridor',
      fr: [
        'Au retour du banquet',
        'En raccompagnant Oito et l’enfant, Kurapika découvre quatre autres gardes dans le couloir.',
      ],
      en: [
        'After the banquet',
        'On the way back with Oito and the child, Kurapika finds four more guards in the corridor.',
      ],
    },
  ],
  'nen-lessons': [
    {
      shot: 'woble-wide',
      fr: [
        'Seize délégués',
        'Les princes envoient des gardes et des domestiques dans la chambre 1014. Chacun a ses consignes.',
      ],
      en: [
        'Sixteen delegates',
        'The princes send guards and servants to room 1014, each with their own orders.',
      ],
    },
    {
      shot: 'woble-floor',
      event: 'kurapika-lays-down-the-rules-of-the-nen-class',
      fr: ['La ligne blanche', 'Kurapika trace au sol la limite que personne ne doit franchir.'],
      en: ['The white line', 'Kurapika draws a line on the floor that no one may cross.'],
    },
    {
      shot: 'woble-reverse',
      event: 'kurapika-asks-who-already-knows-nen',
      fr: [
        'Deux mains levées',
        'Furykov et Belerainte sont les seuls à déclarer qu’ils connaissent déjà le Nen.',
      ],
      en: ['Two hands go up', 'Only Furykov and Belerainte admit to knowing Nen.'],
    },
  ],
  'silent-majority': [
    {
      shot: '/cinema-media/silent-majority.jpg',
      fr: [
        'Ce que voit Loberry',
        'Loberry montre du doigt une poupée masquée que les autres élèves ne voient pas.',
      ],
      en: ['What Loberry sees', 'Loberry points to a masked doll the other students cannot see.'],
    },
    {
      shot: 'woble-wide',
      fr: [
        'Autour du cou de Barrigen',
        'Les gardes distinguent quelque chose de blanc. Quatre tsuchibokko se sont fixés sur Barrigen.',
      ],
      en: [
        'Around Barrigen’s neck',
        'The guards notice something white. Four tsuchibokko have latched onto Barrigen.',
      ],
    },
    {
      shot: 'woble-floor',
      fr: [
        'Onze secondes',
        'Les quatre créatures vident Barrigen de son sang. Les élèves découvrent son corps.',
      ],
      en: [
        'Eleven seconds',
        'The four creatures drain Barrigen of blood. The students discover his body.',
      ],
    },
  ],
  camilla: [
    {
      shot: '/photos/rooms/tier-1-royal-residential-approach-1001.webp',
      stop: 'corridor',
      fr: ['Les tirs de Musse', 'Dans le couloir, Musse tire sur Camilla et la tue.'],
      en: ['Musse opens fire', 'Musse shoots and kills Camilla in the corridor.'],
    },
    {
      shot: '/photos/rooms/tier-1-royal-residential-sector-room-1001-entrance.webp',
      stop: 'corridor',
      fr: [
        'Le Nen post mortem',
        'La bête de Camilla tue Musse et puise dans sa force vitale pour ramener la princesse à la vie.',
      ],
      en: [
        'Nen after death',
        'Camilla’s beast kills Musse and uses his life force to bring the prince back to life.',
      ],
    },
    {
      shot: 'benjamin-living-guards',
      event: 'camilla-attacks-benjamin',
      fr: [
        'Face à Benjamin',
        'Camilla entre dans la chambre 1001 et tire sur Benjamin. Furykov l’arrête.',
      ],
      en: [
        'Facing Benjamin',
        'Camilla enters room 1001 and fires at Benjamin. Furykov arrests her.',
      ],
    },
  ],
  luini: [
    {
      shot: 'cha-r-post',
      fr: [
        'Un poste désert',
        'Nobunaga, Phinks et Feitan viennent récupérer leurs armes. Les gardes ont disparu.',
      ],
      en: [
        'An empty post',
        'Nobunaga, Phinks and Feitan arrive to collect their weapons. The guards are gone.',
      ],
    },
    {
      shot: 'cha-r-watch',
      fr: [
        'À l’entrée de l’entrepôt',
        'Une traînée de sang attire leur attention. Luini tue leur escorte des Cha-R.',
      ],
      en: [
        'At the warehouse entrance',
        'They notice a trail of blood. Luini kills their Cha-R escort.',
      ],
    },
    {
      shot: '/photos/rooms/tier-5-warehouse.webp',
      fr: ['Au-dessus du groupe', 'Luini ouvre un passage au-dessus de leurs têtes.'],
      en: ['Overhead', 'Luini opens a portal above their heads.'],
    },
  ],
  melody: [
    {
      shot: '/cinema-media/melodys-concert.jpg',
      event: 'melody-covers-the-twins-escape',
      fr: [
        'Trois minutes de flûte',
        'Melody captive le public pendant que Kacho et Fugetsu gagnent le couloir de secours.',
      ],
      en: [
        'Three minutes of flute',
        'Melody holds the audience’s attention while Kacho and Fugetsu reach the emergency corridor.',
      ],
    },
    {
      shot: '/photos/rooms/tier-1-lifeboats-port-pod-cabin.webp',
      stop: 'boats',
      event: 'melody-covers-the-twins-escape',
      fr: [
        'La capsule',
        'Keeney lance la capsule. Des mains spectrales l’entourent et Kacho pousse Fugetsu dans le passage.',
      ],
      en: [
        'The escape pod',
        'Keeney launches the pod. Spectral hands surround it and Kacho pushes Fugetsu through the gate.',
      ],
    },
    {
      shot: 'magical-worm-heart-door',
      stop: 'tunnel',
      fr: [
        'Le retour de Fugetsu',
        'Kacho meurt dans la capsule. Without You prend son apparence et rejoint Fugetsu dans le tunnel.',
      ],
      en: [
        'Fugetsu’s return',
        'Kacho dies in the pod. Without You takes her form and joins Fugetsu in the tunnel.',
      ],
    },
  ],
  theta: [
    {
      shot: 'tserriednich-clock-panelling',
      event: 'theta-begins-zetsu-drill',
      fr: [
        'Le début de l’exercice',
        'Dans la chambre 1004, Theta demande à Tserriednich de fermer les yeux et de maintenir le Zetsu.',
      ],
      en: [
        'The exercise begins',
        'In room 1004, Theta asks Tserriednich to close his eyes and maintain Zetsu.',
      ],
    },
    {
      shot: 'room-1004-log-training-wide',
      fr: [
        'Le coup de feu',
        'Dès que la bête disparaît, Theta tire. Elle voit le prince tomber, puis entend la flûte.',
      ],
      en: [
        'The shot',
        'Theta fires as the beast disappears. She sees the prince fall, then hears the flute.',
      ],
    },
    {
      shot: 'tserriednich-salon-seating',
      fr: [
        'À l’arrivée des gardes',
        'Le prince se tient debout, indemne. Salkov et les gardes entrent dans le salon.',
      ],
      en: [
        'The guards arrive',
        'The prince stands unharmed. Salkov and the guards enter the room.',
      ],
    },
  ],
  'room-3101': [
    {
      shot: 'room-3101',
      fr: [
        'Le seuil de la 3101',
        'Tassi franchit la porte de la chambre. Le piège l’envoie à l’entrée du repaire.',
      ],
      en: [
        'The threshold of 3101',
        'Tassi crosses the doorway. The trap sends him to the hideout entrance.',
      ],
    },
    {
      shot: '/photos/rooms/tier-2-heilly-secret-hideout-corridor.webp',
      stop: 'hideout',
      beforeReveal: '/photos/rooms/tier-3-residential-room-3101.webp',
      fr: [
        'De l’autre côté',
        'Bille tue Tassi devant la porte du repaire, hors de la vue du couloir de la 3101.',
      ],
      en: [
        'On the other side',
        'Bille kills Tassi at the hideout door, out of sight of the corridor outside 3101.',
      ],
    },
    {
      shot: '/photos/rooms/tier-2-heilly-secret-hideout-laundry.webp',
      stop: 'hideout',
      beforeReveal: '/photos/rooms/tier-3-residential-standard-corridor.webp',
      fr: ['La laverie', 'Terebellum emporte le corps de Tassi à la laverie.'],
      en: ['The laundry', 'Terebellum carries Tassi’s body to the laundry.'],
    },
  ],
  'heil-ly': [
    {
      shot: '/photos/rooms/tier-3-residential-room-3101-bathroom.webp',
      stop: 'threshold',
      fr: ['La brèche', 'Hinrigh et Nobunaga rejoignent la chambre 3101 par la salle de bains.'],
      en: ['The breach', 'Hinrigh and Nobunaga reach room 3101 through the bathroom.'],
    },
    {
      shot: 'room-3101',
      stop: 'threshold',
      fr: [
        'Le signal',
        'Hinrigh avale l’émetteur transformé en huître. Nobunaga vérifie le signal avec Phinks et Feitan avant de le suivre.',
      ],
      en: [
        'The signal',
        'Hinrigh swallows the transmitter disguised as an oyster. Nobunaga checks the signal with Phinks and Feitan before following.',
      ],
    },
    {
      shot: '/photos/rooms/tier-2-heilly-secret-hideout-processing.webp',
      fr: [
        'Les sept portes',
        'Les entailles du sabre de Nobunaga disparaissent du mur. L’auteur du phénomène reste inconnu.',
      ],
      en: [
        'Seven doors',
        'The cuts left by Nobunaga’s sword vanish from the wall. Who is responsible remains unknown.',
      ],
    },
  ],
  longhi: [
    {
      shot: 'woble-statuettes',
      fr: ['La proposition', 'Longhi propose à Kurapika de s’allier à Tubeppa.'],
      en: ['The offer', 'Longhi proposes an alliance between Kurapika and Tubeppa.'],
    },
    {
      shot: 'woble-living-display',
      fr: [
        'Le contrat',
        'Elle révèle Moonlight Act, sa capacité à lier les signataires d’un accord.',
      ],
      en: [
        'The contract',
        'She reveals Moonlight Act, her ability to bind the parties to an agreement.',
      ],
    },
    {
      shot: 'woble-living-phone-wall',
      fr: [
        'La filiation',
        'Longhi explique son lien avec Beyond et cherche à savoir lequel des princes pourrait être son enfant.',
      ],
      en: [
        'The family connection',
        'Longhi explains her connection to Beyond and sets out to identify which prince might be his child.',
      ],
    },
  ],
  hisoka: [
    {
      shot: 'casino-gaming-terraces',
      fr: [
        'Le joueur de Square-X',
        'Hisoka quitte la table de Square-X pour les machines à sous du casino VIP.',
      ],
      en: [
        'The Square-X player',
        'Hisoka leaves the Square-X table for the slot machines in the VIP casino.',
      ],
    },
    {
      shot: 'casino-gaming-floor',
      fr: [
        'Deux visages identiques',
        'Bonolenov, qui a pris les traits d’Hisoka, aperçoit le véritable Hisoka.',
      ],
      en: ['Two identical faces', 'Bonolenov spots the real Hisoka while wearing his likeness.'],
    },
    {
      shot: '/photos/rooms/tier-1-vip-casino-lower-hall.webp',
      fr: [
        'Un nouveau déguisement',
        'Bonolenov prend l’apparence de Hibou dans les toilettes voisines, puis retraverse le casino.',
      ],
      en: [
        'Another disguise',
        'Bonolenov changes into Owl in a nearby restroom and walks back through the casino.',
      ],
    },
  ],
  morena: [
    {
      shot: '/cinema-media/morenas-game.jpg',
      fr: [
        'La carte Retour',
        'Morena soupçonne Borksen d’avoir marqué la carte Retour pendant la vérification.',
      ],
      en: ['The Return card', 'Morena suspects Borksen marked Return during the check.'],
    },
    {
      shot: '/cinema-media/morena-and-me.jpg',
      fr: [
        'Deux réponses possibles',
        'La triche réduit le choix à « oui » ou « non ». Sous l’effet de la manipulation, Borksen répond « oui ».',
      ],
      en: [
        'Two possible answers',
        'Cheating narrows the choice to Yes or No. Under manipulation, Borksen answers Yes.',
      ],
    },
    {
      shot: '/photos/rooms/tier-2-heilly-secret-hideout-communal.webp',
      fr: [
        'Après la partie',
        'Borksen rejoint le groupe au niveau zéro. Elle se lève et demande à Morena de lui faire visiter les lieux.',
      ],
      en: [
        'After the game',
        'Borksen joins at level zero. She steps away from the table and asks Morena for a tour.',
      ],
    },
  ],
  casino: [
    {
      shot: 'casino-gaming-floor',
      event: 'tserriednich-discovers-the-casino-patrols-killed-without-gunfire',
      fr: [
        'Les patrouilles',
        'Tserriednich découvre les soldats morts dans le casino. Rien n’indique qu’ils ont tiré.',
      ],
      en: [
        'The patrols',
        'Tserriednich finds dead soldiers in the casino. There is no sign they fired their guns.',
      ],
    },
    {
      shot: 'casino-gaming-terraces',
      fr: [
        'Le joueur de pachinko',
        'Avant que le prince puisse tirer, Hisoka passe derrière lui. Tserriednich active le Diable de Laplace.',
      ],
      en: [
        'The pachinko player',
        'Hisoka moves behind the prince before he can fire. Tserriednich activates Laplace’s Devil.',
      ],
    },
    {
      shot: '/photos/rooms/tier-1-vip-casino-emergency-stair.webp',
      stop: 'deck',
      event: 'tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck',
      fr: [
        'L’escalier de secours',
        'Après avoir échappé à la mort qu’il avait entrevue, le prince rejoint le pont extérieur par l’escalier en colimaçon.',
      ],
      en: [
        'The emergency stairs',
        'After evading the death he foresaw, the prince takes the spiral staircase to the outside deck.',
      ],
    },
  ],
}

// The trap is shown in chapter 394. Its destination on the map is only
// identified in 398, including in the filenames of the reconstructed rooms.
export function stages(journey: Journey, locale: Locale, limit?: number) {
  return sequences[journey.slug]!.map((beat, index) => {
    const id = beat.event ? 'ch-' + journey.chapter + '-' + beat.event : journey.event
    const hidden = (limit ?? Infinity) < 398 && beat.beforeReveal
    const shot = hidden || beat.shot
    const [title, text] = beat[locale]
    return {
      note: viewpoints(journey.slug, index, locale),
      title,
      text,
      photo: shot.startsWith('/') ? shot : '/photos/timeline/' + shot + '.webp',
      timeline: '/timeline#event-' + id,
      ...shotFor(journey.slug, index, { chapter: journey.chapter, id, masked: !!hidden }),
      ...stagePlace(hidden ? journey.place : (beat.stop ?? journey.place), id, locale),
    }
  })
}
