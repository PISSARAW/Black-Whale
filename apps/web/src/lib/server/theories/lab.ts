import { labPath } from './paths'
import type { OllamaConfig } from '../ollama'
import { suggest } from './semantic'
import { foldSearch } from '$lib/search/text'
import { loadAbilityVisibility } from '../ability-visibility'
import { visiblePeople } from '../warPeople'
import { readerFactsAt } from '../theoryContext'
import { roomNumber, worldScenes, sourceData } from '../worldScenes'
import { bodyEvidence, bodyLabels } from '../stateBody'
import { socialEvidence, socialLabels } from '../stateSocial'
import { roomEffect, visibleUses, statuses, type Use } from './inference'
import { decompose, parseCondition, type Condition } from './language'
import { assessClaim, assessTheory, type Evidence } from './plausibility'

type Fact = Awaited<ReturnType<typeof readerFactsAt>>[number]
type Scope = Awaited<ReturnType<typeof context>>
async function context(chapter: number) {
  const window = { chapter, since: 359, locale: 'en' }
  const [people, facts, uses, abilities, data] = await Promise.all([
    visiblePeople(chapter),
    readerFactsAt(chapter),
    visibleUses(chapter),
    loadAbilityVisibility(),
    sourceData(window, []),
  ])
  const observations = [...bodyEvidence(data.events), ...socialEvidence(data.events)].filter(
    (o) => o.revealedAtChapter <= chapter,
  )
  return {
    window,
    people: new Map(people.map((p) => [p.id, p.canonicalName])),
    facts,
    uses,
    abilities,
    observations,
  }
}

function clue(fact: Fact, effect: 'support' | 'objection', reason: Evidence['reason']): Evidence {
  return { eventId: fact.eventId, chapter: fact.chapter, href: fact.href, effect, reason }
}
type Place = Extract<Condition, { kind: 'pair' | 'room' }>
async function locations(test: Place, ctx: Scope, facts: Fact[]) {
  const actors = test.kind === 'pair' ? [test.actor, test.other] : [test.actor]
  const scenes = await worldScenes(ctx.window, actors)
  const rows: Evidence[] = []
  for (const [a, b] of scenes) {
    const fact = facts.find((f) => f.eventId === a.eventId)
    if (!fact || !a.exact || a.position.status !== 'CONFIRMED') continue
    const room = roomNumber(a.position.locationId)
    const effect =
      test.kind === 'pair'
        ? roomEffect([a, b], test.same ? 'same' : 'apart')
        : room === test.room
          ? 'support'
          : 'objection'
    if (!effect) continue
    let observed = ctx.people.get(test.actor) + ' · ' + room
    if (test.kind === 'pair')
      observed += ' / ' + ctx.people.get(test.other) + ' · ' + roomNumber(b.position.locationId)
    rows.push(
      clue(fact, effect, {
        fr: 'Chambres observées dans cette scène — ' + observed,
        en: 'Rooms observed in this scene — ' + observed,
      }),
    )
  }
  return rows
}

type Nen = Extract<Condition, { kind: 'nen' }>
function matches(use: Use, test: Nen, ctx: Scope) {
  if (!use.occursOnBlackWhale || use.userId !== test.actor) return false
  const first = ctx.abilities.firstVisibleChapter(use.abilityId)
  if (first === null || first > ctx.window.chapter) return false
  const label = ctx.abilities.name(use.abilityId)
  return [label, use.abilityId].some((name) => name && foldSearch(name) === test.ability)
}
function activation(verb: Nen['verb'], status: string) {
  if (status === 'PREVENTED' || status === 'FAILED') return 'objection'
  if (status === (verb === 'maintain' ? 'MAINTAINED' : 'ACTIVATED')) return 'support'
}
function powers(test: Nen, ctx: Scope, facts: Fact[]) {
  const uses = ctx.uses.filter((u) => matches(u, test, ctx))
  if (new Set(uses.map((u) => u.abilityId)).size !== 1) return []
  const rows: Evidence[] = []
  for (const use of uses) {
    const scenes = facts.filter((f) => f.chapter === use.chapter && f.title === use.eventTitle)
    const effect = activation(test.verb, use.status)
    if (scenes.length !== 1 || !effect) continue
    const label = ctx.abilities.name(use.abilityId) ?? use.abilityId
    const prefix = ctx.people.get(test.actor) + ' · ' + label + ' · '
    const row = clue(scenes[0], effect, {
      fr: prefix + statuses[use.status][0],
      en: prefix + statuses[use.status][1],
    })
    row.links = [{ href: '/abilities/' + use.abilityId, label }]
    rows.push(row)
  }
  return rows
}

function states(test: Extract<Condition, { kind: 'state' }>, ctx: Scope, facts: Fact[]) {
  const rows: Evidence[] = []
  for (const o of ctx.observations) {
    if (o.subjectId !== test.actor || o.value !== test.value) continue
    const fact = facts.find((f) => f.eventId === o.eventId)
    if (!fact) continue
    const label = bodyLabels[test.value] ?? socialLabels[test.value]
    const prefix = ctx.people.get(test.actor) + ' · '
    rows.push(clue(fact, 'support', { fr: prefix + label[0], en: prefix + label[1] }))
  }
  return rows
}

async function observations(test: Condition, ctx: Scope) {
  const facts = ctx.facts.filter((f) => test.chapter === undefined || test.chapter === f.chapter)
  if (!facts.length) return []
  if (test.kind === 'nen') return powers(test, ctx, facts)
  if (test.kind === 'state') return states(test, ctx, facts)
  return locations(test, ctx, facts)
}

type Reason = 'unparsed' | 'mixed' | 'missing' | 'undated' | null
function issue(test: Condition | undefined, rows: Evidence[]): Reason {
  if (!test) return 'unparsed'
  if (!rows.length) return 'missing'
  if (new Set(rows.map((r) => r.effect)).size > 1) return 'mixed'
  if (test.chapter === undefined && rows[0].effect === 'objection') return 'undated'
  return null
}

async function analyze(text: string, ctx: Scope) {
  const condition = parseCondition(text, ctx.people)
  const rows = condition ? await observations(condition, ctx) : []
  if (condition?.negative) {
    for (const row of rows) row.effect = row.effect === 'support' ? 'objection' : 'support'
  }
  // One vote per premise. A different scene is not a disproof of an undated claim.
  const reason = issue(condition, rows)
  const evidence = reason ? [] : rows.slice(0, 1)
  const examples =
    reason === 'mixed'
      ? ['support', 'objection'].map((effect) => rows.find((r) => r.effect === effect)!)
      : rows.slice(0, 1)
  return { text, kind: condition?.kind, reason, examples, assessment: assessClaim(evidence) }
}

type Point = Awaited<ReturnType<typeof analyze>>

async function review(points: Point[], ctx: Scope, config?: OllamaConfig | null) {
  if (config === undefined) return
  const selected = config && (await suggest(points, ctx, config))
  if (!selected) return { status: 'unavailable' as const, proposals: [] }
  const proposals = await Promise.all(
    selected.map(async (choice) => {
      const checked = await analyze(choice.en, ctx)
      return { ...choice, reason: checked.reason, examples: checked.examples }
    }),
  )
  return { status: proposals.length ? ('ready' as const) : ('empty' as const), proposals }
}

export async function analyzeTheory(text: string, chapter: number, config?: OllamaConfig | null) {
  if (!Number.isSafeInteger(chapter) || chapter < 359 || text.length > 1200) return null
  const { parts, edges, hypothetical } = decompose(text, true)
  if (!parts.length || parts.length > 8) return null
  const ctx = await context(chapter)
  const points = await Promise.all(parts.map((part) => analyze(part, ctx)))
  const total = assessTheory(points.map((p) => p.assessment))
  // Keep the original part numbers, but never send an isolated conditional to the model.
  const eligible = points.map((point, i) =>
    hypothetical.has(i) ? { ...point, reason: null } : point,
  )
  return {
    chapter,
    path: labPath(points, edges, ctx.facts),
    review: await review(eligible, ctx, config),
    points,
    covered: total.covered,
    score: !edges.length && total.covered === points.length ? total.score : null,
  }
}
