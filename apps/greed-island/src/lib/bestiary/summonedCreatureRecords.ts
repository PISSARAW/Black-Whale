import type { Creature } from './creatureProfiles'
import {
  ref,
  officialEpisode,
  chapter,
  cards,
  dodgeball,
  cue,
  actionCue,
} from './creatureReferences'

export const summonedCreatureRecords: Creature[] = [
  {
    id: 'angel',
    name: 'Archange',
    category: 'carte',
    habitat: 'Manifestation du Souffle de l’Archange',
    card: '017',
    personality: 'Calme, direct et entièrement attentif à la personne à soigner.',
    canon:
      'Chaque carte permet à l’Archange d’apparaître une fois pour rendre la santé à une personne. La carte est utilisée après le combat contre Genthru.',
    references: [chapter(182), ref('OAV 91', 'Episode_91_(1999)'), officialEpisode(74), ...cards],
    cues: [
      actionCue('healing-breath', {
        label: 'Désigner une personne blessée',
        result: 'Le souffle de l’Archange soigne ses blessures et disparaît.',
        motion: 'heal',
        voice: 'Respirez doucement. Votre souffle reprend.',
      }),
    ],
  },
  {
    id: 'galgaida',
    name: 'Galgaida',
    category: 'carte',
    habitat: 'Spécialité servie à Antokiba',
    card: '1217',
    personality: 'Poisson discret dans l’eau, avec un air obstiné.',
    canon:
      'L’une des spécialités culinaires de l’île. Sa carte est le prix du défi d’Antokiba. Ses œufs sont réputés prolonger la vie.',
    references: [ref('Récompense d’Antokiba · Ch. 129, OAV 74, ép. 61', 'Cat_Diner_NPC'), ...cards],
    cues: [
      cue({
        label: 'Observer le poisson',
        result: 'Aperçu interprété du Galgaida en train de nager.',
        motion: 'swim',
      }),
      cue({
        label: 'Terminer le défi du restaurant',
        result: 'Le cuisinier remet la carte Galgaida.',
        motion: 'still',
      }),
    ],
  },
  {
    id: 'genie',
    name: 'Génie capricieux',
    category: 'carte',
    habitat: 'Manifestation de la carte 015',
    card: '015',
    personality: 'Volontiers théâtral. Les listes redondantes l’ennuient.',
    canon:
      'Le génie choisit et réalise trois des mille vœux distincts qui lui sont proposés. Les variantes d’un même montant ne comptent pas.',
    references: cards,
    cues: [
      cue({
        label: 'Présenter des variantes du même vœu',
        result: 'Les variantes ne comptent pas comme des vœux distincts.',
        motion: 'gesture',
      }),
      cue({
        label: 'Proposer mille vœux distincts',
        result: 'Le génie en choisit trois de son propre chef.',
        motion: 'gesture',
        voice: 'Mille vœux, enfin. Voyons lesquels me plaisent.',
      }),
    ],
  },
  {
    id: 'fairyKing',
    name: 'Roi des fées',
    category: 'carte',
    habitat: 'Manifestation de la carte 016',
    card: '016',
    personality: 'Pédagogue posé, particulièrement attentif aux hésitations.',
    canon:
      'Le roi des fées donne des conseils précis sur les lacunes du bénéficiaire et peut intervenir spontanément.',
    references: cards,
    cues: [
      cue({
        label: 'Accueillir son intervention',
        result: 'Le roi des fées indique un point précis à travailler.',
        motion: 'hover',
        voice: 'Reprends ce geste lentement. Tu verras où ton mouvement se brise.',
      }),
    ],
  },
  {
    id: 'imp',
    name: 'Diablotin',
    category: 'carte',
    habitat: 'Manifestation de la carte 018',
    card: '018',
    personality: 'Moqueur et très conscient de l’effet qu’il produit.',
    canon:
      'Le clin d’œil du diablotin provoque une euphorie extrême. L’effet est décrit comme susceptible de créer une dépendance.',
    references: cards,
    cues: [
      actionCue('wink', {
        label: 'Croiser son regard',
        result: 'Le diablotin fait un clin d’œil qui déclenche l’euphorie.',
        motion: 'gesture',
      }),
    ],
  },
  {
    id: 'mermaid',
    name: 'Sirène miniature',
    category: 'carte',
    habitat: 'Bassin domestique adapté',
    card: '049',
    personality: 'Réservée au début, expressive une fois installée dans son bassin.',
    canon: 'Elle tient dans la main et chante volontiers lorsque le milieu de vie lui convient.',
    references: cards,
    cues: [
      cue({
        label: 'Laisser le bassin sans aménagement',
        result: 'La sirène reste discrète.',
        motion: 'swim',
      }),
      cue({
        label: 'Aménager un bassin qui lui convient',
        result: 'La sirène se met à chanter.',
        motion: 'sing',
      }),
    ],
  },
  {
    id: 'dino',
    name: 'Dinosaure miniature',
    category: 'carte',
    habitat: 'Élevage miniature',
    card: '050',
    personality: 'Curieux, il inspecte chaque surface avant d’avancer.',
    canon:
      'Ce dinosaure tient dans la main. Des espèces différentes apparaissent d’une génération à l’autre.',
    references: cards,
    cues: [
      actionCue('generation-shift', {
        label: 'Observer une nouvelle génération',
        result: 'Le nouveau dinosaure présente une morphologie différente.',
        motion: 'hop',
      }),
    ],
  },
  {
    id: 'dragon',
    name: 'Dragon miniature',
    category: 'carte',
    habitat: 'Élevage miniature',
    card: '051',
    personality: 'Sociable avec qui lui consacre du temps, fier de ses premiers mots.',
    canon:
      'Ce dragon tient dans la main. Il peut apprendre à obéir et à parler lorsqu’on s’occupe de lui avec attention.',
    references: cards,
    cues: [
      cue({
        label: 'Passer du temps avec le dragon',
        result: 'Le dragon se rapproche et répond à une consigne simple.',
        motion: 'flap',
      }),
      cue({
        label: 'Lui parler après son apprentissage',
        result: 'Le dragon répond en quelques mots.',
        motion: 'gesture',
        voice: 'J’ai compris. On recommence ?',
      }),
    ],
  },
  {
    id: 'locust',
    name: 'Criquet à perle',
    category: 'carte',
    habitat: 'Colonies de criquets de Greed Island',
    card: '052',
    personality: 'Nerveux à l’approche et prompt à bondir avec ses congénères.',
    canon:
      'Chaque criquet porte une perle dans l’abdomen. Les pullulations sont décrites comme revenant environ tous les douze ans.',
    references: cards,
    cues: [
      cue({
        label: 'Approcher un criquet',
        result: 'Il bondit. Une perle est visible dans son abdomen.',
        motion: 'hop',
      }),
    ],
  },
  {
    id: 'butterfly',
    name: 'Papillon millénaire',
    category: 'carte',
    habitat: 'Faune rare de Greed Island',
    card: '054',
    personality: 'Léger, imprévisible et presque silencieux.',
    canon:
      'La famille de la personne qui le capture est censée prospérer pendant plusieurs générations.',
    references: cards,
    cues: [
      cue({
        label: 'Observer avant de le capturer',
        result: 'Le papillon bat des ailes. Sa capture est associée à la prospérité familiale.',
        motion: 'flap',
      }),
    ],
  },
  {
    id: 'silverDog',
    name: 'Chien d’argent',
    category: 'carte',
    habitat: 'Compagnon rare de Greed Island',
    card: '098',
    personality: 'Doux, attentif et très attaché à son heure de repas.',
    canon:
      'Ce chien possède un pelage argenté. Cinq grammes d’or mélangés à sa nourriture lui font produire environ un kilo d’argent.',
    references: cards,
    cues: [
      cue({
        label: 'Mélanger 5 g d’or à sa ration',
        result: 'Cette ration lui fait produire environ un kilo d’argent.',
        motion: 'gesture',
      }),
    ],
  },
  {
    id: 'panda',
    name: 'Panda domestique',
    category: 'carte',
    habitat: 'Maison et jardin',
    card: '099',
    personality: 'Appliqué, méthodique, et de bonne humeur quand on lui confie une tâche.',
    canon:
      'Cet animal menacé sait cuisiner, s’occuper d’une maison et garder les enfants. Selon l’individu, il peut préférer la couture ou le jardinage.',
    references: cards,
    cues: [
      cue({
        label: 'Lui confier la cuisine',
        result: 'Le panda s’occupe de préparer le repas.',
        motion: 'gesture',
      }),
      cue({
        label: 'Observer son passe-temps',
        result: 'Selon l’individu, le panda coud ou s’occupe du jardin.',
        motion: 'gesture',
      }),
    ],
  },
  {
    id: 'exorcismBeast',
    name: 'Bête d’exorcisme d’Abengane',
    category: 'nen',
    habitat: 'Forêt de Greed Island',
    personality: 'Vorace envers le Nen et obstinément collée à l’exorciste.',
    canon:
      'Créée lors du rituel d’Abengane, elle avale la bombe de Nen et s’accroche à lui jusqu’à ce qu’il remplisse la condition qui annule la technique.',
    references: [chapter(147), ref('OAV 80', 'Episode_80_(1999)'), officialEpisode(65)],
    cues: [
      actionCue('exorcise', {
        label: 'Observer le rituel',
        result: 'La bête surgit et dévore la bombe de Nen.',
        motion: 'lunge',
      }),
      cue({
        label: 'Suivre Abengane après l’exorcisme',
        result: 'La bête reste agrippée à lui.',
        motion: 'still',
      }),
    ],
  },
  {
    id: 'whiteGorilla',
    name: 'Gorille blanc de Goreinu',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Vigilant, toujours prêt à servir de point de repli.',
    canon:
      'White Goreinu permet à Goreinu d’échanger sa propre position avec celle du gorille blanc.',
    references: [ref('Techniques de Goreinu', 'Goreinu'), ...dodgeball],
    cues: [
      actionCue('teleport-self', {
        label: 'Déclencher l’échange de Goreinu',
        result: 'Goreinu et son gorille blanc échangent leurs positions.',
        motion: 'hide',
      }),
    ],
  },
  {
    id: 'blackGorilla',
    name: 'Gorille noir de Goreinu',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Immobile à l’affût, puis soudain impossible à suivre du regard.',
    canon:
      'Black Goreinu permet à Goreinu d’échanger la position d’une autre cible avec celle du gorille noir.',
    references: [ref('Techniques de Goreinu', 'Goreinu'), ...dodgeball],
    cues: [
      actionCue('teleport-target', {
        label: 'Désigner une autre cible',
        result: 'La cible et le gorille noir échangent leurs positions.',
        motion: 'hide',
      }),
    ],
  },
  {
    id: 'razorDevils',
    name: 'Diables de Razor',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Coordonnés et disciplinés, avec des déplacements de joueurs entraînés.',
    canon:
      'Razor émet des silhouettes numérotées pour le match. Elles jouent en équipe et peuvent fusionner pour gagner en puissance.',
    references: [...dodgeball, chapter(163)],
    cues: [
      actionCue('dodgeball-throw', {
        label: 'Lancer la balle dans leur zone',
        result: 'Les diables se placent pour intercepter la balle.',
        motion: 'pack',
      }),
      actionCue('fuse-devils', {
        label: 'Observer une fusion',
        result: 'Les diables 6 et 7 fusionnent pour former le 13 et retenir la balle.',
        motion: 'gesture',
      }),
    ],
  },
  {
    id: 'cookie',
    name: 'Cookie',
    category: 'nen',
    habitat: 'Camp d’entraînement de Biscuit',
    personality: 'Soigneuse et précise, comme une professionnelle habituée aux sportifs épuisés.',
    canon:
      'Biscuit invoque cette masseuse. Ses massages et sa lotion de Nen réduisent la fatigue et accélèrent la récupération.',
    references: [chapter(171), ref('OAV 87', 'Episode_87_(1999)'), officialEpisode(72)],
    cues: [
      actionCue('massage', {
        label: 'Demander une séance de récupération',
        result: 'Cookie commence un massage qui allège la fatigue.',
        motion: 'heal',
      }),
    ],
  },
]
