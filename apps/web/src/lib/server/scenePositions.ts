import feed from './positionClock.json'
import type { PositionObservation } from '@black-whale/world-model'
export type ClockScene = (typeof feed)[number]
export const clockScenes: ClockScene[] = feed
const royal = 'tier-1-royal-residential-sector'
const room = (n: number) => royal + '-room-' + n
const base = 'tier-2-heilly-secret-hideout'
const camilla = 'prince-camilla',
  fugetsu = 'prince-fugetsu',
  kacho = 'prince-kacho'
const nobu = 'nobunaga-hazama',
  hin = 'hinrigh-biganduffno',
  fourth = 'prince-tserriednich'
const landing = 'tier-3-residential-standard'
const places: Record<string, string | null> = {
  '368.2': royal,
  '371.1': 'tier-5',
  '373.0': room(1002),
  '373.1': room(1002),
  '375.0': room(1006),
  '380.13': 'tier-3',
  '381.1': royal,
  '382.3': royal,
  '383.6': 'black-whale-1',
  '385.3': 'tier-1',
  '389.0': 'tier-1-vvip-living-quarters',
  '389.1': 'tier-1-vvip-living-quarters',
  '389.2': royal,
  '393.3': landing,
  '395.0': landing,
  '399.1': landing,
  '400.3': 'tier-2-ministry-of-justice',
  '404.0': room(1003),
  '404.3': room(1001),
  '405.2': null,
  '405.3': 'tier-5',
  '406.1': 'tier-3',
  '409.0': base,
  '413.1': room(1009),
  '417.2': room(1009),
  '417.3': null,
  '417.4': null,
}
const inferred = new Set([
  '359.1',
  '373.0',
  '373.1',
  '375.0',
  '381.1',
  '382.3',
  '389.0',
  '389.1',
  '400.1',
  '400.3',
  '401.0',
  '402.0',
  '403.0',
  '417.5',
])
const uncertain = new Set(['405.4', '407.1', '408.0', '409.0', '409.1', '410.0'])
const only: Record<string, string[]> = {
  '381.1': [fugetsu, 'kaiser'],
  '383.4': [fugetsu],
  '383.6': [fugetsu],
  '386.2': ['prince-halkenburg', 'shikaku'],
  '395.0': [nobu, 'phinks-magcub', 'feitan-portor'],
  '399.1': [nobu, hin, 'yokotani'],
  '400.3': ['melody', fugetsu],
  '406.1': [hin, 'zakuro-custard'],
  '413.1': ['balsamilco-might'],
  '417.2': ['balsamilco-might', 'yushohi', 'chiyamasi'],
}
const moves: Record<string, string[]> = {
  '359.4': ['kurapika', 'queen-oito', 'oito-nephew-fake-woble'],
  '366.14': ['sakata', 'hashito', 'kurapika', 'queen-oito', 'oito-nephew-fake-woble'],
  '373.2': [camilla],
  '374.3': [fugetsu],
  '377.2': ['chrollo-lucilfer', 'shizuku-murasaki', 'bonolenov-ndongo'],
  '380.13': ['mizaistom-nana'],
  '382.2': ['prince-halkenburg'],
  '383.1': [fugetsu, kacho],
  '383.2': [fugetsu, kacho],
  '383.3': [fugetsu, kacho],
  '383.4': [fugetsu],
  '383.6': [fugetsu],
  '385.2': ['salkov', 'danjin'],
  '385.3': ['theta', 'salkov', 'danjin'],
  '386.3': ['shikaku'],
  '390.1': ['prince-zhanglei'],
  '390.3': [hin, 'lynch-fullbokko', 'zakuro-custard'],
  '394.1': ['tassi'],
  '398.2': [hin, nobu],
  '399.1': [nobu],
  '419.4': [fourth],
  '420.3': [fourth],
}
export interface Step {
  people: string[]
  place: string | null
  detail: string
  uncharted?: string
  moving?: string[]
  kind?: PositionObservation['kind']
  before?: boolean
  clock?: number
}
// Each endpoint has its own body list. Never move a caller, witness or Nen proxy with the traveller.
export const extra: Record<string, Step[]> = {
  '359.1': [
    {
      people: ['woody', 'kurapika', 'bill', 'kurton', 'sayird'],
      place: room(1014),
      detail: 'Découverte du corps après la mort de Woody',
    },
  ],
  '373.0': [
    {
      people: [camilla, 'musse'],
      place: room(1002),
      detail: 'Camilla annonce son départ à Musse · Livres, tome 36, p. 45',
      before: true,
    },
  ],
  '373.2': [
    {
      people: [camilla],
      place: royal,
      detail: 'Camilla gagne le couloir après sa résurrection',
      moving: [camilla],
      before: true,
    },
  ],
  '381.0': [
    {
      people: ['melody', kacho, 'keeney'],
      place: room(1010),
      detail: 'Appel à Melody en 1010, en présence de Kacho et Keeney · T. 37, p. 11–12',
      clock: 49440,
    },
  ],
  '381.1': [
    {
      people: ['melody', kacho, 'kaiser'],
      place: room(1010),
      kind: 'deduction',
      detail:
        'Melody joue devant Kacho et Kaiser après la notification · T. 37, p. 14–15. Retour en 1010 déduit du décor et de la répétition.',
    },
  ],
  '399.1': [
    {
      people: [hin],
      place: 'tier-3-residential-room-3101',
      detail: 'Hinrigh revient après avoir caché l’émetteur',
      moving: [hin],
    },
  ],
  '400.0': [
    {
      people: [nobu, 'phinks-magcub', 'feitan-portor'],
      place: 'tier-4',
      detail: 'Comparaison du signal en descendant au niveau 4',
      moving: [nobu, 'phinks-magcub', 'feitan-portor'],
    },
  ],
  '400.3': [
    {
      people: ['melody', 'prince-zhanglei'],
      place: 'tier-2-ministry-of-justice',
      kind: 'deduction',
      detail: 'Entretien de Melody avec Zhang Lei dans la salle vitrée',
    },
  ],
  '406.1': [
    {
      people: ['lynch-fullbokko'],
      place: 'tier-4',
      detail: 'Corps de Lynch identifié au niveau 4',
    },
  ],
  '418.3': [{ people: [fourth], place: null, detail: 'Départ vers la voie A', moving: [fourth] }],
  '420.3': [
    {
      people: [fourth],
      place: 'tier-1',
      detail: 'Escalier de secours du casino',
      moving: [fourth],
      before: true,
    },
  ],
}
function present(s: ClockScene) {
  if (s.id === '388.1') return ['queen-oito', 'oito-nephew-fake-woble']
  const allowed = only[s.id] ?? s.only
  return s.people.filter(
    (id) => (!allowed || allowed.includes(id)) && !(id === kacho && s.chapter > 383),
  )
}
const participantPlaces: Record<string, Record<string, string>> = {
  '413.4': {
    coventoba: room(1003),
    yushohi: royal + '-corridor-outside-room-1009',
    chiyamasi: royal + '-corridor-outside-room-1009',
  },
  '414.1': { bharate: royal },
  '365.1': { kurapika: room(1014) },
  '386.5': { 'prince-luzurus': room(1007), basho: room(1007) },
  '398.0': { 'keni-wang': landing, 'phinks-magcub': landing },
  '399.1': { [hin]: base, yokotani: base },
}
function placeFor(s: ClockScene, id: string) {
  return participantPlaces[s.id]?.[id] ?? (s.id in places ? places[s.id]! : (s.location ?? null))
}
function grade(s: ClockScene, place: string | null): PositionObservation['kind'] {
  if (!place) return 'break'
  if (uncertain.has(s.id)) return 'hint'
  if (inferred.has(s.id) || place === base) return 'deduction'
  if (s.id === '380.13' || s.id === '419.1') return 'sighting'
  return s.hint ? 'hint' : 'sighting'
}
// A place can be described on the page without a corresponding ship-map node.
const uncharted: Record<string, string> = {
  '383.3': 'Capsule hors du navire',
  '383.5': 'Capsule hors du navire',
  '417.3': 'Salle à manger de détention · niveau inconnu',
}
export function bodies(s: ClockScene): Step[] {
  return present(s).map((id) => {
    const place = placeFor(s, id)
    return {
      people: [id],
      place,
      uncharted: uncharted[s.id],
      detail: s.title,
      kind: grade(s, place),
      moving: moves[s.id],
    }
  })
}
