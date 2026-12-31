import { archiveScenes } from './fans/archiveScenes'
import { readDataFile } from '../data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import type { CuratedEvent } from '../eventSources'
import { encounterAt, type EncounterPosition } from '@black-whale/world-model'
import { readerFactsAt } from '../theoryContext'
import { visiblePeople } from '../warPeople'
import { loadAbilityVisibility } from '../ability-visibility'
import { citations, type Citation } from './fans/citations'
import { worldScenes } from '../worldScenes'
import {
  assessClaim,
  assessTheory,
  type Evidence,
} from '@black-whale/archive/theories/plausibility'
import type { registryAt } from './registry'

type Entry = ReturnType<typeof registryAt>[number]
type Claim = Entry['current']['hypotheses'][number]
type SpatialRule = {
  eventId: string
  pair: [string, string]
  proximity: 'opportunity' | 'required'
  reason: Evidence['reason']
}
type Rule = Citation | SpatialRule

// Keys bind an interpretation to a specific revision. Never send this table to the client.
const rules = new Map<string, Rule[]>([
  ...citations,
  [
    'silent-majority-kurapika/1/operator',
    [
      {
        eventId: 'ch-369-silent-majority-possesses-loberry',
        pair: ['kurapika', 'loberry'],
        proximity: 'opportunity',
        reason: {
          fr: 'Kurapika et Loberry sont dans la même chambre lors de l’apparition. Cela donne à Kurapika une occasion, sans identifier qui commande la poupée.',
          en: 'Kurapika and Loberry share the room when the doll appears. This gives Kurapika an opportunity but does not identify the operator.',
        },
      },
      {
        eventId: 'ch-370-silent-majority-kills-barrigen',
        effect: 'context',
        reason: {
          fr: 'La poupée attaque sur ordre. La scène ne révèle pas qui le donne.',
          en: 'The doll attacks on command. The scene leaves the operator unidentified.',
        },
      },
      {
        eventId: 'ch-376-silent-majority-kills-myuhan',
        effect: 'objection',
        reason: {
          fr: 'Après la mort de Myuhan, Kurapika sécurise les lieux et analyse les attaques. Ce comportement cadre avec une enquête sincère, mais une mise en scène reste possible.',
          en: 'After Myuhan dies, Kurapika secures the scene and analyzes the attacks. This fits a genuine investigation, although he could be staging it.',
        },
      },
    ],
  ],
  [
    'beyond-no-royal-child/1/fourth-prince',
    [
      {
        eventId: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
        effect: 'context',
        reason: {
          fr: 'Le soupçon de Longhi ne désigne pas Tserriednich en particulier. Sa filiation reste indéterminée.',
          en: 'Longhi’s suspicion does not single out Tserriednich. His parentage remains unresolved.',
        },
      },
    ],
  ],
  [
    'beyond-no-royal-child/1/all-princes',
    [
      {
        eventId: 'ch-401-longhi-offers-kurapika-a-binding-alliance',
        effect: 'objection',
        reason: {
          fr: 'Longhi soupçonne que Beyond a un enfant parmi les princes. Ce témoignage va à l’encontre de la théorie, sans établir de filiation.',
          en: 'Longhi suspects that Beyond has a child among the princes. This challenges the theory without establishing parentage.',
        },
      },
    ],
  ],
])

// An alibi only disproves a claim that explicitly requires the same room.
export function proximityEffect(
  a: EncounterPosition,
  b: EncounterPosition,
  mode: SpatialRule['proximity'],
) {
  const { status } = encounterAt(a, b)
  if (status === 'NECESSARY') return 'support'
  if (status === 'EXCLUDED' && mode === 'required') return 'refute'
}

async function interpret(rule: Rule, chapter: number, actors: string[]) {
  if ('effect' in rule) return rule
  const { pair, proximity } = rule
  if (pair[0] === pair[1] || !pair.every((id) => actors.includes(id))) return
  const scenes = await worldScenes({ chapter, since: 359, locale: 'en' }, pair)
  const points = scenes.find(([a]) => a.eventId === rule.eventId)
  if (!points) return
  const effect = proximityEffect(points[0], points[1], proximity)
  if (!effect) return
  const reason =
    effect === 'support'
      ? rule.reason
      : {
          fr: 'Cette hypothèse exige une présence dans la même chambre. Les deux positions confirmées à cet instant sont incompatibles.',
          en: 'This claim requires both people in the same room. Their confirmed positions at that instant are incompatible.',
        }
  return { effect, reason } as const
}

const archiveIds = new Set(archiveScenes.map((scene) => scene.eventId))

type Scope = {
  chapter: number
  abilities: Awaited<ReturnType<typeof loadAbilityVisibility>>
  people: Set<string>
  facts: Map<string, { eventId: string; chapter: number; href: string }>
}

function appendAbilities(
  rule: Extract<Rule, { effect: unknown }>,
  scope: Scope,
  links: NonNullable<Evidence['links']>,
) {
  for (const id of rule.abilities ?? []) {
    const first = scope.abilities.firstVisibleChapter(id)
    if (first === null || first > scope.chapter) return
    links.push({ href: '/abilities/' + id, label: scope.abilities.name(id) ?? id })
  }
  return links
}

function references(rule: Rule, scope: Scope) {
  const links: NonNullable<Evidence['links']> = []
  if (!('effect' in rule)) return links
  if (rule.since && scope.chapter < rule.since) return
  for (const id of rule.events ?? []) {
    const fact = scope.facts.get(id)
    if (!fact) return
    links.push({ href: fact.href, label: 'Ch. ' + fact.chapter })
  }
  return appendAbilities(rule, scope, links)
}

async function evidenceFor(key: string, claim: Claim, scope: Scope) {
  const checks = rules.get(key)
  if (!checks || !claim.actors.every((id) => scope.people.has(id))) return []
  const evidence: Evidence[] = []
  for (const rule of checks) {
    const fact = scope.facts.get(rule.eventId)
    if (!fact) continue
    const links = references(rule, scope)
    if (!links) continue
    const result = await interpret(rule, scope.chapter, claim.actors)
    if (!result) continue
    // Keep earlier context until the complete interpretation is visible.
    const previous = evidence.findIndex(
      (item) => item.eventId === fact.eventId && item.effect === 'context',
    )
    if (previous >= 0) evidence.splice(previous, 1)
    evidence.push({
      ...(links.length ? { links } : {}),
      eventId: fact.eventId,
      chapter: fact.chapter,
      href: fact.href,
      effect: result.effect,
      reason: result.reason,
    })
  }
  return evidence
}

async function assessEntry(entry: Entry, scope: Scope) {
  const version = entry.previous.length + 1
  const claims = await Promise.all(
    entry.current.hypotheses.map(async (claim) => {
      const key = [entry.id, version, claim.id].join('/')
      return assessClaim(await evidenceFor(key, claim, scope))
    }),
  )
  return { ...entry, assessment: assessTheory(claims) }
}

export async function evaluateEntries(entries: Entry[], chapter: number) {
  if (!entries.length || !Number.isSafeInteger(chapter) || chapter < 359) return []
  const [facts, people, abilities, archive] = await Promise.all([
    readerFactsAt(chapter),
    visiblePeople(chapter),
    loadAbilityVisibility(),
    readDataFile<CuratedEvent[]>('events/events.json'),
  ])
  const scope: Scope = {
    chapter,
    abilities,
    people: new Set(people.map((person) => person.id)),
    facts: new Map(facts.map((fact) => [fact.eventId, fact])),
  }
  addArchiveContexts(scope, archive)
  return Promise.all(entries.map((entry) => assessEntry(entry, scope)))
}

export async function evaluateEntry(entry: Entry, chapter: number) {
  const [result] = await evaluateEntries([entry], chapter)
  return result
}

function addArchiveContexts(scope: Scope, archive: CuratedEvent[]) {
  const { chapter } = scope
  // The voyage clock excludes pre-departure scenes and flashbacks. Only load
  // explicitly reviewed contexts, without inventing timestamps or positions.
  for (const { id, chapter: number, sources } of archive) {
    if (
      !archiveIds.has(id) ||
      scope.facts.has(id) ||
      number > chapter ||
      !readableEvent(id, chapter)
    )
      continue
    if (!sources?.some((s) => s.chapterId === 'ch-' + number)) continue
    scope.facts.set(id, { eventId: id, chapter: number, href: '/events/' + encodeURIComponent(id) })
  }
}
