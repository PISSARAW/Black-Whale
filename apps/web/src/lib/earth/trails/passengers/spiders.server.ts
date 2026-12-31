import { scene } from '../audit/scene.server'
import { archive } from '../audit/archive.server'
import { trip } from '../define.server'
import { fourthDay } from './manifest.server'
const york = scene(47, 71, {
  en: 'The Troupe regroups in Yorknew for the auction.',
  fr: 'La Brigade se rassemble à York Shin pour les enchères.',
})
const nest = [
  scene(60, 224, {
    en: 'A detachment investigates the colony in Meteor City.',
    fr: 'Un détachement enquête sur la colonie à Meteor City.',
  }),
  scene(162, 225, {
    en: 'The detachment splits up in Zazan’s nest.',
    fr: 'Le groupe se sépare dans le repaire de Zazan.',
  }),
]
const interrogation = archive(115, 'ch-371-the-phantom-troupe-subdues-the-buor-men', {
  en: 'Four Spiders question the mafia aboard the ship.',
  fr: 'Quatre membres de la Brigade interrogent les mafieux à bord.',
})
const office = fourthDay(
  'In the Cha-R office with Ken’i Wang.',
  'Dans le bureau des Cha-R avec Ken’i Wang.',
)
const room = archive(115, 'ch-395-the-phantom-troupe-probes-room-3101', {
  en: 'The trio investigates room 3101.',
  fr: 'Le trio enquête sur la chambre 3101.',
})
const pair = archive(115, 'ch-377-the-phantom-troupe-divides-the-search-for-hisoka', {
  en: 'Shizuku and Bonolenov join Chrollo.',
  fr: 'Shizuku et Bonolenov rejoignent Chrollo.',
})
const passage = fourthDay(
  'In the central passage with Chrollo.',
  'Dans le passage central avec Chrollo.',
)
export const lookout = fourthDay(
  'Illumi and Kalluto occupy the observation post on Tier 3.',
  'Irumi et Karuto occupent le poste d’observation du pont 3.',
)
export const spiders = [
  trip(
    'machi',
    ['Machi', 'Machi'],
    [
      scene(44, 55, {
        en: 'Machi treats Hisoka after the Kastro fight.',
        fr: 'Machi soigne Hisoka après le combat contre Kastro.',
      }),
      york,
      archive(44, 'ch-357-hisoka-resurrects-and-changes-the-hunt', {
        en: 'Machi witnesses Hisoka’s revival.',
        fr: 'Machi assiste au retour à la vie d’Hisoka.',
      }),
      fourthDay('In the fifth-class cabins.', 'Dans les cabines de cinquième classe.'),
    ],
  ),
  trip('shizuku', ['Shizuku', 'Shizuku'], [york, ...nest, pair, passage]),
  trip('bonolenov', ['Bonolenov', 'Bonolenov'], [york, ...nest, pair, passage]),
  trip('kalluto', ['Kalluto', 'Karuto'], [...nest, lookout]),
  trip('phinks', ['Phinks', 'Phinks'], [york, ...nest, interrogation, office, room]),
  trip(
    'feitan',
    ['Feitan', 'Feitan'],
    [
      york,
      ...nest,
      interrogation,
      fourthDay('At the hangar entrance.', 'À l’entrée du hangar.'),
      room,
    ],
  ),
  trip(
    'franklin',
    ['Franklin', 'Franklin'],
    [york, interrogation, fourthDay('In the Tier 5 canteen.', 'À la cantine du pont 5.')],
  ),
  trip(
    'nobunaga',
    ['Nobunaga', 'Nobunaga'],
    [
      york,
      interrogation,
      office,
      room,
      archive(115, 'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout', {
        en: 'Nobunaga enters the hideout with Hinrigh.',
        fr: 'Nobunaga entre dans la cachette avec Hinrigh.',
      }),
    ],
  ),
]
