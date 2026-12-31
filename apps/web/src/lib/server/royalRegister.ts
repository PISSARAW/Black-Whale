import { readDataFile } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import type { Locale } from '$lib/i18n/config'

// Registered households, in order of marriage. This is the official family tree,
// not an assertion of biological parentage. Only return people the reader knows.
const register = [
  ['unma-hui-guo-rou', [1, 4]],
  ['duazul-hui-guo-rou', [2, 5, 7, 9]],
  ['tang-zhao-li-hui-guo-rou', [3]],
  ['katrono-hui-guo-rou', [6]],
  ['swinko-swinko-hui-guo-rou', [8]],
  ['seiko-hui-guo-rou', [10, 11]],
  ['sevanti-hui-guo-rou', [12, 13]],
  ['queen-oito', [14]],
] as const satisfies readonly (readonly [string, readonly number[]])[]

export function royalHouseholds(people: { id: string; canonicalName: string }[]) {
  const names = new Map(people.map(({ id, canonicalName }) => [id, canonicalName]))
  const queens = new Map<number, { id: string; name: string; rank: number }>()
  register.forEach(([id, ranks], index) => {
    const name = names.get(id)
    if (!name) return
    const queen = { id, name, rank: index + 1 }
    for (const rank of ranks) queens.set(rank, queen)
  })
  return queens
}

// Short, dated introductions. Catalogue biographies include later revelations.
const records: Record<string, [number, string, string]> = {
  'prince-benjamin': [
    363,
    'Benjamin déploie ses soldats auprès des autres princes pour surveiller chaque camp.',
    'Benjamin posts his soldiers with the other princes to monitor each household.',
  ],
  'prince-camilla': [
    363,
    'Camilla demande au roi ce que signifie renoncer à la succession et quel sort attend ceux qui se retirent.',
    'Camilla asks the king what it means to withdraw from the succession contest and what happens to those who do.',
  ],
  'prince-zhanglei': [
    365,
    'Après les pertes subies par la garde de Woble, Zhang Lei reçoit les représentants de la benjamine.',
    'After the losses suffered by Woble’s guard, Zhang Lei receives the youngest prince’s representatives.',
  ],
  'prince-tserriednich': [
    366,
    'Dans la chambre 1004, Tserriednich apprend les bases du Nen sous la direction de Theta.',
    'In room 1004, Tserriednich learns the fundamentals of Nen under Theta’s guidance.',
  ],
  'prince-tubeppa': [
    365,
    'Tubeppa appelle la chambre 1014 et propose une trêve au camp de Woble.',
    'Tubeppa calls room 1014 to propose a truce with Woble’s household.',
  ],
  'prince-tyson': [
    362,
    'Tyson se tourne vers Izunavi, un Hunter de sa garde, pour découvrir à quoi ressemble sa bête gardienne.',
    'Tyson turns to Izunavi, a Hunter in her guard, to find out what her guardian beast looks like.',
  ],
  'prince-luzurus': [
    362,
    'Luzurus interroge les Hunters de sa garde sur les bêtes qui accompagnent les princes depuis le départ.',
    'Luzurus questions his Hunters about the beasts accompanying the princes since departure.',
  ],
  'prince-salesale': [
    362,
    'Salé-salé poursuit la fête dans ses quartiers, sans prêter attention à la créature qui flotte au-dessus des invités.',
    'Salé-salé keeps the party going in his quarters, oblivious to the creature floating above his guests.',
  ],
  'prince-halkenburg': [
    382,
    'Opposé au rituel de succession, Halkenburg confronte le roi Nasubi et tente de mettre fin à la compétition.',
    'Halkenburg opposes the succession ritual and confronts King Nasubi in an attempt to end the contest.',
  ],
  'prince-kacho': [
    359,
    'Au banquet inaugural, Kacho propose à sa sœur jumelle Fugetsu de faire alliance.',
    'At the opening banquet, Kacho proposes an alliance to her twin sister Fugetsu.',
  ],
  'prince-fugetsu': [
    374,
    'Fugetsu découvre un passage qui lui permet de rejoindre sa sœur Kacho sans emprunter les couloirs du navire.',
    'Fugetsu discovers a passage that lets her reach her sister Kacho without using the ship’s corridors.',
  ],
  'prince-momoze': [
    366,
    'Pendant que Momoze se repose dans la chambre 1012, les gardes des différentes reines se relaient à son chevet.',
    'While Momoze rests in room 1012, guards from different queens’ households take turns watching over her.',
  ],
  'prince-marayam': [
    374,
    'Hanzo et Biscuit veillent sur Marayam dans la chambre 1013, isolée du reste du navire par sa bête gardienne.',
    'Hanzo and Biscuit watch over Marayam in room 1013, cut off from the rest of the ship by his guardian beast.',
  ],
  'prince-woble': [
    358,
    'La reine Oito a recruté Kurapika pour protéger Woble, la plus jeune des quatorze princes.',
    'Queen Oito has recruited Kurapika to protect Woble, the youngest of the fourteen princes.',
  ],
}
export function royalNote(id: string, chapter: number, locale: Locale) {
  const entry = records[id]
  if (!entry || entry[0] > chapter) return null
  return { chapter: entry[0], text: entry[locale === 'fr' ? 1 : 2] }
}

type ShipEvent = { id: string; chapter: number; sequence: number; occursOnBlackWhale?: boolean }

// Room numbers describe assigned apartments, independently of the occupants' movements.
export async function royalApartments(chapter: number) {
  if (chapter < 363) return () => null
  const events = await readDataFile<ShipEvent[]>('events/events.json')
  const anchor = events
    .filter(
      (e) => e.chapter <= chapter && e.occursOnBlackWhale !== false && readableEvent(e.id, chapter),
    )
    .sort((a, b) => b.chapter - a.chapter || b.sequence - a.sequence)[0]
  return (rank: number) => {
    if (!anchor) return null
    const number = 1000 + rank
    const location = 'tier-1-royal-residential-sector-room-' + number
    return { number, href: '/ship?tier=tier-1&location=' + location + '&eventId=' + anchor.id }
  }
}
