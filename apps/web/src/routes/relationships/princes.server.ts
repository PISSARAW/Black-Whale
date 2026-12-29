import type { Locale } from '$lib/i18n/config'

// The succession order is independent of the order of the catalogue.
const households: Record<string, [number, number, string, string]> = {
  'prince-benjamin': [
    1,
    363,
    'Balsamilco coordonne les soldats privés du premier prince. Benjamin les envoie surveiller les autres camps.',
    'Balsamilco coordinates the first prince’s private soldiers. Benjamin sends them to watch the other camps.',
  ],
  'prince-camilla': [
    2,
    389,
    'Les gardes de Camilla préparent des malédictions. Chacune a reçu pour cible un membre de la famille royale.',
    'Camilla’s guards prepare curses. Each has been assigned a member of the royal family as a target.',
  ],
  'prince-zhanglei': [
    3,
    390,
    'Zhang Lei consulte Onior Longbao pendant que ses hommes étudient les pièces produites par sa bête gardienne.',
    'Zhang Lei consults Onior Longbao while his guards study the coins produced by his guardian beast.',
  ],
  'prince-tserriednich': [
    4,
    362,
    'Theta et Salkov encadrent l’apprentissage du Nen du quatrième prince dans la chambre 1004.',
    'Theta and Salkov supervise the fourth prince’s Nen training in room 1004.',
  ],
  'prince-tubeppa': [
    5,
    365,
    'Depuis son laboratoire, Tubeppa cherche des alliés et propose une trêve au camp de Woble.',
    'From her laboratory, Tubeppa seeks allies and proposes a truce to Woble’s camp.',
  ],
  'prince-tyson': [
    6,
    362,
    'Izunavi fait partie des Hunters recrutés par Tyson. Elle l’interroge sur l’apparence de sa bête gardienne.',
    'Izunavi is one of the Hunters hired by Tyson. She asks him what her guardian beast looks like.',
  ],
  'prince-luzurus': [
    7,
    366,
    'Luzurus s’appuie sur Basho et les autres Hunters de sa garde pour comprendre les bêtes gardiennes.',
    'Luzurus relies on Basho and his other Hunters to understand the guardian beasts.',
  ],
  'prince-salesale': [
    8,
    381,
    'La bête gardienne de Salé-salé influence son entourage. Rihan, envoyé par Benjamin, la prend pour cible.',
    'Salé-salé’s guardian beast influences his entourage. Benjamin’s soldier Rihan targets it.',
  ],
  'prince-halkenburg': [
    9,
    382,
    'Les partisans de Halkenburg synchronisent leur aura pour permettre au prince de tirer sa flèche de Nen.',
    'Halkenburg’s followers synchronise their aura so the prince can fire his Nen arrow.',
  ],
  'prince-kacho': [
    10,
    377,
    'Avec l’aide de Melody et de Keeney, Kacho et sa sœur jumelle Fugetsu préparent leur fuite du navire.',
    'With Melody and Keeney’s help, Kacho and her twin Fugetsu plan to flee the ship.',
  ],
  'prince-fugetsu': [
    11,
    374,
    'Grâce à son passage de Nen, Fugetsu peut rejoindre sa sœur Kacho sans emprunter les couloirs du navire.',
    'Fugetsu uses her Nen passage to reach her sister Kacho without entering the ship’s corridors.',
  ],
  'prince-momoze': [
    12,
    366,
    'Les gardes de plusieurs reines se relaient dans les appartements de Momoze, dans la chambre 1012.',
    'Guards from several queens’ households take turns protecting Momoze in room 1012.',
  ],
  'prince-marayam': [
    13,
    374,
    'Hanzo et Biscuit assurent la protection de Marayam. La bête gardienne du prince isole ses quartiers.',
    'Hanzo and Biscuit protect Marayam. The prince’s guardian beast isolates his quarters.',
  ],
  'prince-woble': [
    14,
    358,
    'Kurapika et Bill protègent la reine Oito et la benjamine de la famille royale dans la chambre 1014.',
    'Kurapika and Bill protect Queen Oito and the youngest royal heir in room 1014.',
  ],
}

export function household(id: string, name: string, view: { locale: Locale; chapter: number }) {
  const [rank, chapter, fr, en] = households[id]
  const french = view.locale === 'fr'
  const intro = french
    ? `La garde et l’entourage de ${name} Hui Guo Rou dans la guerre de succession.`
    : `The guards and household of ${name} Hui Guo Rou in the succession contest.`
  const description = view.chapter >= chapter ? (french ? fr : en) : intro
  return { name, description, rank, leader: id, since: rank === 14 ? 358 : 348 }
}
