import { encounterAt, type EncounterPosition } from '@black-whale/world-model'
import type { AbilityVisibilityIndex } from '../ability-visibility'
import { readDataFile } from '../data-files'
import { worldScenes, roomNumber } from '../worldScenes'
import type { Evidence } from './plausibility'

type Fact = Pick<Evidence, 'chapter' | 'eventId' | 'href'> & { title: string }
type Room = { pair: [string, string]; expected: 'same' | 'apart'; eventId: string }
type Power = { actor: string; ability: string; expected: 'maintain' | 'avoid' | 'observe' }
type Probe = Room | Power
export type Use = {
  chapter: number
  eventTitle?: string
  userId: string
  abilityId: string
  status: string
  occursOnBlackWhale: boolean
}
type Scope = {
  chapter: number
  facts: Map<string, Fact>
  names: Map<string, string>
  abilities: AbilityVisibilityIndex
  uses: Use[]
}

// Describe a testable premise, never its result. Bind it to one revision.
const attack = 'ch-370-silent-majority-kills-barrigen'
const probes = new Map<string, Probe>([
  ['bw-002/1/claim', { pair: ['ryoji', 'loberry'], expected: 'apart', eventId: attack }],
  ['bw-005/1/claim', { pair: ['belerainte', 'loberry'], expected: 'same', eventId: attack }],
  ['bw-008/1/claim', { pair: ['sakata', 'barrigen'], expected: 'same', eventId: attack }],
  [
    'bw-001/1/claim',
    {
      pair: ['shedule', 'furykov'],
      expected: 'same',
      eventId: 'ch-369-silent-majority-possesses-loberry',
    },
  ],
  [
    'bw-068/1/claim',
    { actor: 'prince-marayam', ability: 'marayam-guardian-isolation', expected: 'maintain' },
  ],
  [
    'bw-071/1/claim',
    { actor: 'prince-marayam', ability: 'marayam-guardian-isolation', expected: 'maintain' },
  ],
  ['bw-075/1/claim', { actor: 'prince-camilla', ability: 'cats-name', expected: 'avoid' }],
  ['bw-047/1/claim', { actor: 'prince-camilla', ability: 'cats-name', expected: 'observe' }],
])

export function roomEffect(
  pair: [EncounterPosition, EncounterPosition],
  expected: Room['expected'],
) {
  const { status } = encounterAt(...pair)
  if (status !== 'NECESSARY' && status !== 'EXCLUDED') return
  return (status === 'NECESSARY') === (expected === 'same') ? 'support' : 'objection'
}

async function checkRoom(probe: Room, scope: Scope): Promise<Evidence | undefined> {
  const fact = scope.facts.get(probe.eventId)
  if (!fact) return
  const scenes = await worldScenes({ chapter: scope.chapter, since: 359, locale: 'en' }, probe.pair)
  const scene = scenes.find(([first]) => first.eventId === probe.eventId)
  if (!scene) return
  const [a, b] = scene
  const effect = roomEffect([a, b], probe.expected)
  if (!effect) return
  const [x, y] = probe.pair.map((id) => scope.names.get(id))
  const [one, two] = scene.map((p) => roomNumber(p.position.locationId))
  const same = probe.expected === 'same'
  return {
    eventId: fact.eventId,
    chapter: fact.chapter,
    href: fact.href,
    effect,
    inference: 'position',
    reason: {
      fr: `${x} (chambre ${one}) et ${y} (chambre ${two}) sont localisés au même instant. Le scénario suppose ${same ? 'une présence dans la même chambre' : 'une action depuis une autre chambre'}. Ce test porte seulement sur les positions pendant cette scène. Il ne prouve aucune interaction.`,
      en: `${x} (room ${one}) and ${y} (room ${two}) are located at the same instant. The scenario assumes ${same ? 'presence in the same room' : 'action from another room'}. This only tests positions during this scene. It cannot prove interaction.`,
    },
  }
}

export function powerEffect(expected: Power['expected'], status: string) {
  if (expected === 'observe') return status === 'PREVENTED' ? 'context' : undefined
  if (expected === 'maintain') {
    if (status === 'MAINTAINED') return 'support'
    if (status === 'FAILED' || status === 'PREVENTED') return 'objection'
  }
  if (expected === 'avoid') {
    if (status === 'PREVENTED') return 'support'
    if (status === 'ACTIVATED') return 'objection'
  }
}

const limits = {
  maintain: [
    'Le maintien du pouvoir est une condition du scénario. Sa durée future et son coût restent inconnus.',
    'The scenario requires sustained use. Future duration and cost remain unknown.',
  ],
  avoid: [
    'Le scénario suppose qu’on puisse éviter la riposte. Cette observation ne révèle pas les intentions de Beyond.',
    'The scenario assumes retaliation can be avoided. This observation does not reveal Beyond’s intentions.',
  ],
  observe: [
    'Cette scène ne permet donc pas de voir le pouvoir en action. La cible du vol reste inconnue.',
    'This scene offers no opportunity to see the ability in action. The intended theft target remains unknown.',
  ],
}
export const statuses: Record<string, string[]> = {
  MAINTAINED: ['maintien observé', 'maintenance observed'],
  FAILED: ['échec observé', 'attempt failed'],
  PREVENTED: ['déclenchement évité', 'activation prevented'],
  ACTIVATED: ['activation observée', 'activation observed'],
}

function matchUse(
  use: Use,
  probe: Power,
  scope: Scope,
): { fact: Fact; effect: NonNullable<ReturnType<typeof powerEffect>>; status: string } | undefined {
  if (!use.occursOnBlackWhale || use.chapter > scope.chapter || !use.eventTitle) return
  if (use.userId !== probe.actor || use.abilityId !== probe.ability) return
  const effect = powerEffect(probe.expected, use.status)
  if (!effect) return
  const matches = [...scope.facts.values()].filter(
    (f) => f.chapter === use.chapter && f.title === use.eventTitle,
  )
  if (matches.length !== 1) return
  return { fact: matches[0], effect, status: use.status }
}

export function checkPower(probe: Power, scope: Scope): Evidence | undefined {
  const first = scope.abilities.firstVisibleChapter(probe.ability)
  if (first === null || first > scope.chapter) return
  const hits = scope.uses
    .map((use) => matchUse(use, probe, scope))
    .filter((hit) => hit !== undefined)
  // A single precedent per premise. Mixed observations require review.
  if (!hits.length || new Set(hits.map((h) => h.effect)).size !== 1) return
  const { fact, effect, status } = hits.sort(
    (a, b) => a.fact.chapter - b.fact.chapter || a.fact.eventId.localeCompare(b.fact.eventId),
  )[0]
  const label = scope.abilities.name(probe.ability) ?? probe.ability
  const actor = scope.names.get(probe.actor)
  const prefix = actor + ' · ' + label + ' · '
  return {
    eventId: fact.eventId,
    chapter: fact.chapter,
    href: fact.href,
    effect,
    inference: 'nen',
    links: [{ href: '/abilities/' + probe.ability, label }],
    reason: {
      fr: prefix + statuses[status][0] + '. ' + limits[probe.expected][0],
      en: prefix + statuses[status][1] + '. ' + limits[probe.expected][1],
    },
  }
}

export async function visibleUses(chapter: number) {
  const rows = await readDataFile<Use[]>('abilities/uses.json')
  return rows.filter((row) => row.chapter <= chapter)
}

export async function infer(key: string, actors: string[], scope: Scope) {
  const probe = probes.get(key)
  if (!probe) return
  const ids = 'pair' in probe ? probe.pair : [probe.actor]
  if (!ids.every((id) => actors.includes(id) && scope.names.has(id))) return
  return 'pair' in probe ? checkRoom(probe, scope) : checkPower(probe, scope)
}
