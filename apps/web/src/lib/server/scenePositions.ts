import { pallbearers, symbiosisPhases } from './symbiosisPhases'
import { hideoutPhases } from './hideoutPhases'
import { remoteBodies, witnesses } from './sceneWitnesses'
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
  '399.1': 'tier-3-residential-room-3101',
  '400.3': 'tier-2-ministry-of-justice',
  '404.0': room(1003),
  '404.3': room(1001),
  '405.2': null,
  '405.3': 'tier-5-cha-r-family-office',
  '406.1': 'tier-3',
  '409.0': base,
  '413.1': room(1009),
  '415.6': royal,
  '417.2': room(1009),
  '417.4': 'tier-3',
  '419.1': 'tier-1-vvip-living-quarters',
  '419.2': 'tier-1-vvip-living-quarters',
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
  '400.3',
  '401.0',
  '402.0',
  '403.0',
  '417.5',
])
const uncertain = new Set(['405.4', '407.1', '408.0', '409.1', '417.4'])
const only: Record<string, string[]> = {
  '368.1': ['prince-momoze'],
  '381.1': [fugetsu, 'kaiser'],
  '383.4': [fugetsu],
  '383.6': [fugetsu],
  '395.0': [nobu, 'phinks-magcub', 'feitan-portor'],
  '399.1': [nobu, hin, 'yokotani'],
  '400.3': ['melody', fugetsu],
  '406.1': [hin, 'zakuro-custard'],
  '413.1': ['balsamilco-might'],
  '417.2': ['balsamilco-might', 'yushohi', 'chiyamasi'],
  // Danjin has been led away. Salkov reads the will and speaks to Theta.
  '418.2': [fourth, 'salkov', 'theta', 'vantine'],
}
const moves: Record<string, string[]> = {
  '359.4': ['kurapika', 'queen-oito', 'oito-nephew-fake-woble'],
  '366.14': ['sakata', 'hashito', 'kurapika', 'queen-oito', 'oito-nephew-fake-woble'],
  '373.2': [camilla],
  '374.3': [fugetsu],
  '377.2': ['chrollo-lucilfer', 'shizuku-murasaki', 'bonolenov-ndongo'],
  '380.13': ['mizaistom-nana'],
  '382.2': ['prince-halkenburg'],
  '383.1': [fugetsu, kacho, 'keeney'],
  '383.2': [fugetsu, kacho],
  '383.3': [fugetsu, kacho],
  '383.4': [fugetsu],
  '383.6': [fugetsu],
  '385.2': ['salkov', 'danjin'],
  '385.3': ['theta', 'salkov', 'danjin'],
  '386.3': ['shikaku'],
  '390.1': ['prince-zhanglei'],
  '406.2': pallbearers,
  '390.3': [hin, 'lynch-fullbokko', 'zakuro-custard'],
  '394.1': ['tassi'],
  '398.2': [hin],
  '399.1': [nobu],
  '419.4': [fourth],
  '420.3': [fourth],
}
export interface Step {
  sceneId?: string
  people: string[]
  place: string | null
  detail: string
  uncharted?: string
  moving?: string[]
  kind?: PositionObservation['kind']
  before?: boolean
  revealedAtChapter?: number
  clock?: number
  clockRange?: [number, number]
}
// Each endpoint has its own body list. Never move a caller, witness or Nen proxy with the traveller.
// A phase can include witnesses and inferred participants at the same instant.
export type Phase = Step & { simultaneous?: Pick<Step, 'people' | 'place' | 'detail' | 'kind'>[] }
export const extra: Record<string, Phase[]> = {
  '381.2': [
    {
      before: true,
      people: ['koroabde', 'rihan'],
      place: room(1008),
      detail:
        'Koroabde parle à voix basse à Rihan. Predator dévore le double au-dessus du garde avant de se retourner vers la gardienne près du lit.',
    },
  ],
  // Playback only dates the viewers. Neither recorded passage has a known time.
  '395.0': [
    {
      people: [hin, 'keni-wang', 'borksen', 'momolly', 'otocin'],
      place: 'tier-3',
      kind: 'deduction',
      before: true,
      detail:
        'Réunion autour du plan après le visionnage par Hinrigh. Niveau déduit, salle inconnue.',
    },
  ],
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
  '382.3': [
    {
      people: ['tagenpaku'],
      place: room(1009),
      detail: 'Tagenpaku à gauche de Halkenburg dans la 1009 avant le tir',
      before: true,
    },
  ],
  '405.1': [
    {
      people: ['bonolenov-ndongo'],
      place: 'tier-1-vip-casino',
      detail:
        'Après sa transformation aux toilettes, Bonolenov traverse à nouveau le casino sous les traits de la Chouette.',
    },
  ],
  '405.4': [
    {
      people: ['voconte', 'morena-prudo'],
      place: base,
      kind: 'hint',
      detail:
        'Voconte interroge Morena après le départ de Dogman et Sodom. Le trio en salle de traitement apparaît dans un autre plan.',
    },
  ],
  '399.1': [
    {
      people: [hin],
      place: 'tier-3-residential-room-3101',
      detail: 'Hinrigh revient en 3101 sans l’émetteur, laissé sous un meuble de la laverie',
      moving: [hin],
    },
  ],
  '393.3': [
    {
      people: ['maizan'],
      place: base,
      kind: 'deduction',
      revealedAtChapter: 400,
      detail: 'Arrivée déduite par la porte de la 3101, après les essais des ch. 394 et 398–400',
    },
  ],
  ...hideoutPhases,
  ...symbiosisPhases,
  '400.0': [
    {
      people: [nobu, 'phinks-magcub', 'feitan-portor'],
      place: 'tier-4',
      detail: 'Après le feu vert du soldat, le trio descend au niveau 4 et compare le signal',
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
      people: [hin, 'zakuro-custard', 'lynch-fullbokko'],
      place: 'tier-4',
      detail:
        'Hinrigh et Zakuro identifient le corps de Lynch au niveau 4. Hinrigh repart avec la housse.',
    },
  ],
  '417.4': [
    {
      before: true,
      people: ['prince-benjamin', 'balsamilco-might', 'coventoba', 'chiyamasi'],
      place: 'tier-3',
      kind: 'hint',
      detail:
        'Chiyamasi attend avec Balsamilco et Coventoba. Ils accueillent Benjamin avant le rapport sur Zhang Lei. Le N3 est supposé. Yushohi n’est pas identifié dans ce groupe.',
    },
  ],
  '416.3': [
    {
      before: true,
      people: ['prince-benjamin', 'butch', 'furykov'],
      place: 'tier-1',
      moving: ['prince-benjamin', 'butch', 'furykov'],
      kind: 'deduction',
      detail:
        'Butch et Furykov font leur rapport à Benjamin entre la sortie de la 302 et l’intervention en 1004. Le couloir exact reste inconnu.',
    },
  ],
  // The 09:15 debate and the 10:00 roll call are distinct. Only Slakka
  // drops out. Exclude observers, door guards and the family in the bedroom.
  '412.0': [
    {
      people: [
        'gipper',
        'danjin',
        'satobi',
        'gadeau',
        'tenftory',
        'illardia',
        'ladiolus',
        'belerainte',
        'naipei',
        'roccoli',
        'yuri',
        'javietti',
        'lizlura',
        'toneaster',
        'maor',
        'sarahell',
      ],
      place: room(1014),
      kind: 'deduction',
      clock: 10 * 3600,
      simultaneous: [
        {
          people: ['kurapika'],
          place: room(1014),
          kind: 'sighting',
          detail: 'Kurapika retrouve les participants en 1014 à 10 h',
        },
      ],
      detail: 'Reprise du cours en 1014 à 10 h · seul Slakka ne revient pas',
    },
  ],
  '418.2': [
    {
      people: ['danjin'],
      place: room(1004),
      detail: 'Danjin est emmené sous escorte avant la veillée · fiche de Danjin, ch. 418',
      moving: ['danjin'],
      before: true,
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
  const bodiesInScene = s.people.filter(
    (id) => (!allowed || allowed.includes(id)) && !(id === kacho && s.chapter > 383),
  )
  return [...new Set([...bodiesInScene, ...(witnesses[s.id] ?? [])])]
}
// The processing room is shown separately. Its deck and connection to the hideout are unknown.
const processing = {
  daemon: 'black-whale-1',
  quorolle: 'black-whale-1',
  tevelares: 'black-whale-1',
}
const participantPlaces: Record<string, Record<string, string>> = {
  '386.3': {
    bharate: room(1007),
    famule: room(1007),
    javietti: room(1007),
    ridge: room(1007),
    rice: room(1007),
    basho: room(1007),
    kanjidol: room(1007),
    'prince-luzurus': room(1007),
  },
  '405.4': processing,
  '359.0': { 'kakin-announcer': 'tier-2-screening-room' },
  '393.3': { maizan: 'tier-3-residential-room-3101', connelly: 'tier-3' },
  // Tassi crosses the threshold alone to retrieve Hinrigh's knife.
  '394.0': { [hin]: landing, 'keni-wang': landing },
  '413.4': {
    coventoba: room(1003),
    yushohi: royal + '-corridor-outside-room-1009',
    chiyamasi: royal + '-corridor-outside-room-1009',
  },
  '414.1': { bharate: royal },
  '402.0': { peuckert: 'tier-1', steiner: 'tier-1' },
  '411.2': { kaiser: 'tier-2-ministry-of-justice', melody: 'tier-2-ministry-of-justice' },
  '365.1': { kurapika: room(1014) },
  '386.5': { 'prince-luzurus': room(1007), basho: room(1007) },
  '398.0': { 'keni-wang': landing, 'phinks-magcub': landing },
  '398.2': { [nobu]: landing, 'feitan-portor': landing, 'phinks-magcub': landing },
  '399.1': { [hin]: base, yokotani: base },
}
function placeFor(s: ClockScene, id: string) {
  return participantPlaces[s.id]?.[id] ?? (s.id in places ? places[s.id]! : (s.location ?? null))
}
const observedPlaces: Record<string, string> = {
  '402.0': 'tier-1',
  '405.4': 'black-whale-1',
}
function grade(s: ClockScene, place: string | null): PositionObservation['kind'] {
  if (!place) return 'break'
  if (observedPlaces[s.id] === place) return 'sighting'
  if (uncertain.has(s.id)) return 'hint'
  if (inferred.has(s.id) || place === base) return 'deduction'
  if (s.id === '380.13' || s.id === '419.1') return 'sighting'
  return s.hint ? 'hint' : 'sighting'
}
// A place can be described on the page without a corresponding ship-map node.
const uncharted: Record<string, string> = {
  '383.3': 'Capsule hors du navire',
  '383.5': 'Capsule hors du navire',
}
export function bodies(s: ClockScene): Step[] {
  const steps = present(s).map((id): Step => {
    const place = placeFor(s, id)
    return {
      people: [id],
      place,
      uncharted: uncharted[s.id],
      detail: s.title,
      // Without You reports Fugetsu's sleep from Kaiser's office.
      kind: s.id === '411.2' && id === fugetsu ? 'deduction' : grade(s, place),
      moving: moves[s.id],
    }
  })
  const remote = remoteBodies[s.id]
  if (remote) steps.push({ ...remote, sceneId: s.id })
  // The letter tour covers several suites. Only the residents and observers
  // of this stop are pinned here, not the whole party for the entire tour.
  if (s.id === '402.0') {
    steps.push(
      {
        people: ['prince-luzurus', 'kanjidol'],
        place: room(1007),
        kind: 'sighting',
        detail: 'Luzurus reçoit la lettre de Kacho devant Basho et Kanjidol en 1007.',
      },
      {
        people: ['scairt', 'basho'],
        place: room(1007),
        kind: 'sighting',
        detail:
          'À l’entrée de la 1007, Kaiser voit Basho rejoindre Scairt après la remise du talisman à Fugetsu.',
      },
    )
  }
  // Kanjidol only identifies the off-duty guards in the later account.
  // They cannot be identified with the unnamed sleepers attacked on day 12.
  if (s.id === '386.3')
    steps.push({
      people: ['gadeau', 'odessa', 'macne', 'scairt'],
      place: room(1007),
      kind: 'deduction',
      revealedAtChapter: 389,
      detail: 'Gardes au repos en 1007 au moment du tir de Shikaku, selon Kanjidol au chapitre 389',
    })
  // The handover occurs when Mizaistom leaves for Fugetsu. Registration
  // is the purpose of the escort, not an observed arrival at the station.
  if (s.id === '380.13') {
    const escort = ['ginta', 'botobai-gigante', 'illumi', 'kalluto-zoldyck']
    steps.push({
      people: escort,
      place: 'tier-3',
      detail:
        'Ginta et Botobai prennent en charge les frères Zoldyck pour le contrôle de leurs papiers',
      moving: escort,
      kind: 'sighting',
    })
  }
  // The casket is seen in the procession. Its contents are inferred until
  // the priests place the body in the royal burial chamber in 413.0.
  if (s.id === '406.2')
    steps.push({
      people: ['prince-halkenburg'],
      place: 'tier-3',
      detail: 'Cercueil de Halkenburg porté par ses gardes dans le cortège au N3',
      moving: ['prince-halkenburg'],
      kind: 'deduction',
    })
  // The royal and military teams replace the clinicians before the death.
  // This is a retrospective anchor, not a simultaneous bedside sighting.
  if (s.id === '404.2')
    steps.push({
      people: ['cheadle-yorkshire', 'leorio-paradinight'],
      place: 'tier-3',
      detail: 'Prise en charge de Halkenburg avant la relève par les équipes royale et militaire',
      kind: 'history',
      revealedAtChapter: 404,
    })
  // The ongoing massage is shown at the announcement. The next chapter
  // identifies Fukataki as one of the attendants when Benjamin enters.
  if (s.id === '415.2')
    steps.push({
      people: ['fukataki'],
      place: 'tier-1-vvip-living-quarters',
      detail:
        'Massage de Camilla en cours à l’annonce, Fukataki identifiée à l’arrivée de Benjamin',
      kind: 'deduction',
      revealedAtChapter: 416,
    })
  // The escort suggests Tier 3 for the messenger. The report only establishes
  // an earlier crossing for Zhang Lei, never a meeting at Onior's residence.
  if (s.id === '417.4')
    steps.push({
      people: ['prince-zhanglei'],
      place: 'tier-2',
      detail: 'Passage au niveau 2 avant 14 h 15, destination ultérieure inconnue',
      kind: 'history',
      revealedAtChapter: 417,
    })
  // The guards of LSDF require Morena at the hideout, even though she is off panel.
  if (s.id === '399.1')
    steps.push({
      people: ['morena-prudo'],
      place: base,
      detail: s.title,
      kind: 'deduction',
      revealedAtChapter: 400,
    })
  return steps
}
