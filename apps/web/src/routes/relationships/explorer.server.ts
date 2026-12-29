import { readDataFile, type CatalogFaction, type CatalogCharacter } from '$lib/server/data-files'
import { isVisibleAtSpoilerLimit, readFirstAppearanceChapter } from '$lib/server/character-profile'
import { publicText } from '$lib/i18n/publicText'
import type { Locale } from '$lib/i18n/config'
import { connections } from '../characters/connections.server'
import { household } from './princes.server'
import { roster, additionalPosts } from './roster.server'
import { postings } from './assignments'
import { observations } from './history.server'

const groups: Record<string, [string, string, string, string, number, string?]> = {
  'phantom-troupe': [
    'Brigade fantôme',
    'Phantom Troupe',
    'Aussi appelée l’Araignée, la Brigade traque Hisoka à bord du Black Whale.',
    'Also known as the Spider, the Troupe is hunting Hisoka aboard the Black Whale.',
    71,
    'chrollo-lucilfer',
  ],
  'mafia-char': [
    'Famille Cha-R',
    'Cha-R Family',
    'Les Cha-R contrôlent le pont 5 et les marchandises entreposées à bord.',
    'The Cha-R control Tier 5 and the cargo stored aboard.',
    377,
    'brocco-li',
  ],
  'mafia-xiyu': [
    'Famille Xi-Yu',
    'Xi-Yu Family',
    'Les Xi-Yu règnent sur le pont 4 et veillent à l’équilibre économique du navire.',
    'The Xi-Yu control Tier 4 and safeguard the ship’s economic order.',
    377,
    'onior-longbao',
  ],
  'mafia-heilly': [
    'Famille Heil-Ly',
    'Heil-Ly Family',
    'Sous la direction de Morena, les Heil-Ly cherchent à renverser l’ordre établi à Kakin.',
    'Under Morena’s leadership, the Heil-Ly seek to destroy the established order in Kakin.',
    378,
    'morena-prudo',
  ],
  'kakin-royal-family': [
    'Famille royale de Kakin',
    'Kakin Royal Family',
    'La maison du roi Nasubi Hui Guo Rou et des reines de Kakin.',
    'The household of King Nasubi Hui Guo Rou and Kakin’s queens.',
    340,
    'nasubi-hui-guo-rou',
  ],
  'hunter-association': [
    'Association des Hunters',
    'Hunter Association',
    'L’Association organise l’expédition vers le Continent noir et assure la sécurité civile du navire.',
    'The Association organises the Dark Continent expedition and civilian security aboard the ship.',
    340,
  ],
  zodiacs: [
    'Zodiaques',
    'Zodiacs',
    'Le conseil des douze dirigeants de l’Association des Hunters.',
    'The twelve senior leaders of the Hunter Association.',
    318,
    'cheadle-yorkshire',
  ],
  'justice-bureau': [
    'Bureau de la justice',
    'Justice Bureau',
    'Les magistrats et enquêteurs de Kakin instruisent les affaires judiciaires à bord.',
    'Kakin’s judges and investigators handle legal proceedings aboard the ship.',
    359,
  ],
  'kakin-royal-army': [
    'Armée royale de Kakin',
    'Kakin Royal Army',
    'Les forces militaires de l’Empire assurent notamment la sécurité des ponts 1 et 2.',
    'The Empire’s armed forces are responsible for security on Tiers 1 and 2.',
    346,
  ],
}

const assignments: Record<string, number> = {
  illumi: 377,
  'leorio-paradinight': 343,
  'queen-oito': 358,
  kurapika: 343,
  steiner: 359,
  'cheadle-yorkshire': 340,
  'kalluto-zoldyck': 377,
}
const deputies: Record<string, [string, number, string, string]> = {
  'prince-benjamin': ['balsamilco-might', 358, 'Chef d’état-major', 'Chief of staff'],
  'mafia-xiyu': ['hinrigh-biganduffno', 380, 'Sous-chef', 'Underboss'],
  'mafia-char': ['tajao', 384, 'Sous-chef', 'Underboss'],
  'prince-woble': ['kurapika', 358, 'Chef de la garde', 'Head of security'],
}

const roles: [RegExp, string, string][] = [
  [/chef operations/i, 'Chef des opérations', 'Operations manager'],
  [/instruct|training|teacher/i, 'Enseignement du Nen', 'Nen instructor'],
  [/officier tactique/i, 'Officier tactique', 'Tactical officer'],
  [/military commander/i, 'Commandement militaire', 'Military command'],
  [/soldier|soldat/i, 'Soldat privé', 'Private soldier'],
  [/bodyguard|guard|garde/i, 'Garde du corps', 'Bodyguard'],
  [/assassin/i, 'Assassin', 'Assassin'],
  [/doctor|medecin/i, 'Médecin', 'Doctor'],
  [/combattant/i, 'Combattant', 'Fighter'],
  [/tireur/i, 'Tireur', 'Marksman'],
  [/voleuse/i, 'Voleuse', 'Thief'],
  [/hunter/i, 'Hunter', 'Hunter'],
  [/maid|servant/i, 'Service de la cour', 'Royal attendant'],
  [/recherche \/ laboratoire|researcher/i, 'Recherche', 'Research'],
  [/mafioso/i, 'Membre de la famille', 'Family member'],
  [/zodiaque/i, 'Zodiaque', 'Zodiac'],
]

function office(person: CatalogCharacter, leader: string | undefined, fr: boolean) {
  if (person.id !== leader) return fr ? 'Membre' : 'Member'
  if (leader.startsWith('prince-')) return fr ? 'Succession de Kakin' : 'Kakin succession'
  if (leader === 'cheadle-yorkshire') return fr ? 'Présidente' : 'Chair'
  if (leader === 'nasubi-hui-guo-rou') return fr ? 'Roi de Kakin' : 'King of Kakin'
  return fr ? 'Chef' : 'Leader'
}

function deputyRole(person: CatalogCharacter, view: View) {
  const post = deputies[person.factionId ?? '']
  if (!post || post[0] !== person.id || view.chapter < post[1]) return
  return post[view.locale === 'fr' ? 2 : 3]
}

function member(person: CatalogCharacter, leader: string | undefined, view: View) {
  const { locale, restricted } = view
  const designated = deputyRole(person, view)
  const role = roles.find(([pattern]) => pattern.test(person.shipLocation?.role ?? ''))
  const basic = office(person, leader, locale === 'fr')
  const job = !restricted && role && person.id !== leader ? role[locale === 'fr' ? 1 : 2] : basic
  return {
    id: person.id,
    name: publicText(person.canonicalName, locale),
    aliases: restricted ? [] : (person.aliases ?? []),
    deputy: !!designated,
    role: designated ?? job,
    chapter: readFirstAppearanceChapter(person),
  }
}

function identity(faction: CatalogFaction, view: View) {
  const fr = view.locale === 'fr'
  const meta = groups[faction.id]
  if (meta) {
    const early = faction.id === 'phantom-troupe' && view.chapter < 377
    const description = early
      ? fr
        ? 'Organisation criminelle surnommée l’Araignée.'
        : 'A criminal organisation known as the Spider.'
      : meta[fr ? 2 : 3]
    return { name: meta[fr ? 0 : 1], description, since: meta[4], leader: meta[5], rank: 0 }
  }
  const name = faction.name.replace(/^Faction /, '')
  return household(faction.id, name, view)
}

type View = { locale: Locale; chapter: number; restricted: boolean }

function postingAt(p: CatalogCharacter, chapter: number) {
  if (p.id === 'hanzo' && chapter < 361)
    return { ...p, factionId: chapter >= 358 ? 'prince-momoze' : null }
  if (p.id === 'kurapika' && chapter >= 343 && chapter < 358) return { ...p, factionId: 'zodiacs' }
  return p
}

export async function explorer(opts: { locale: Locale; cap?: number; chapter?: number }) {
  const [catalog, people, chapters] = await Promise.all([
    readDataFile<CatalogFaction[]>('factions/factions.json'),
    readDataFile<CatalogCharacter[]>('characters/characters.json'),
    readDataFile<{ number: number }[]>('chapters/chapters.json'),
  ])
  const latest = Math.max(...chapters.map((c) => c.number))
  const max = Math.min(latest, opts.cap ?? latest)
  const chapter = Math.min(max, opts.chapter ?? max)
  const view = { locale: opts.locale, chapter, restricted: chapter < latest }
  const visible = people
    .map((p) => postingAt(p, chapter))
    .filter((p) => !view.restricted || readFirstAppearanceChapter(p) !== null)
    .filter((p) => isVisibleAtSpoilerLimit(p, chapter) && (assignments[p.id] ?? 0) <= chapter)
  const groupsAtChapter = catalog.flatMap((f) => {
    const info = identity(f, view)
    if (info.since > chapter) return []
    const people = visible.filter((p) => p.factionId === f.id)
    if (info.rank && !people.some((p) => p.id === f.id)) return []
    const leader = people.find((p) => p.id === info.leader)?.id
    const members = people
      .map((p) => member(p, leader, view))
      .sort(
        (a, b) =>
          Number(b.id === leader) - Number(a.id === leader) ||
          Number(b.deputy) - Number(a.deputy) ||
          a.name.localeCompare(b.name, opts.locale),
      )
    return [{ ...info, id: f.id, leader, members }]
  })
  const factions = roster(groupsAtChapter, view)
  const ids = new Set(factions.map((f) => f.id))
  const relations = observations(opts.locale).filter(
    (r) => r.chapter <= chapter && ids.has(r.from) && ids.has(r.to),
  )
  const contacts = view.restricted
    ? []
    : connections(
        opts.locale,
        visible.filter((p) => ids.has(p.factionId ?? '')),
      )
  return {
    postings: [...postings(opts.locale, chapter), ...additionalPosts(opts.locale, chapter)].sort(
      (a, b) => b.chapter - a.chapter,
    ),
    factions,
    relations,
    contacts,
    chapter,
    max,
    latest,
    spoilerLimit: opts.cap,
    chapters: chapters
      .map((c) => c.number)
      .filter((n) => n <= max)
      .sort((a, b) => b - a),
  }
}
