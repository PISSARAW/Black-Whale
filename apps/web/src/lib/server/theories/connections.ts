import type { Locale } from '../../i18n/config'
import { publicText } from '../../i18n/publicText'
import content from '../public-content.json'
import { sceneLabel } from '../voyage'
import { loadAbilityVisibility } from '../ability-visibility'
import { readDataFile } from '../data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { log } from '@black-whale/archive/server/log'
import { parseSpoilerChapter } from '../spoiler'
import { voyagePath } from '../voyageNotes'
import { visiblePeople } from '../warPeople'
import { theoryArchive } from './archive'
import { theories } from './catalog'
import { historyAt } from './history'
import { theoryLink, type TheoryLink } from './theoryLink'
import { registryAt } from './registry'

type Link = { path: string; label: string }
type References = {
  characters: Link[]
  abilities: Link[]
  chapters: Link[]
  events: (Link & { chapter: number })[]
}
export type { TheoryLink } from './theoryLink'

// Subjects of the first published revision, independent of evidence and scoring.
// Only add a technique when the proposal actually discusses it.
const relatedActors = new Map<string, string[]>([
  ['bw-034', ['shikaku', 'tuffdy', 'hanzo', 'prince-luzurus', 'melody', 'kaiser', 'prince-kacho']],
  ['bw-076', ['prince-woble', 'furykov', 'silent-majority-user']],
])
const subjects = new Map<string, string[]>([
  [
    'silent-majority',
    [
      'silent-majority-kurapika',
      'bw-001',
      'bw-002',
      'bw-003',
      'bw-004',
      'bw-005',
      'bw-006',
      'bw-007',
      'bw-008',
      'bw-009',
      'bw-076',
      'bw-077',
      'bw-078',
      'bw-127',
    ],
  ],
  ['beyond-sacrificial-curse', ['bw-034', 'bw-140', 'bw-144']],
  ['without-you', ['bw-146']],
  ['bungee-gum', ['bw-147']],
  ['battle-cantabile-metamorphosen', ['bw-149']],
  ['contagion', ['bw-028', 'bw-029', 'bw-052', 'bw-152']],
  ['cats-name', ['bw-047', 'bw-072', 'bw-073', 'bw-074', 'bw-075']],
  ['emperor-time', ['bw-023', 'bw-083', 'bw-137']],
  ['parallel-future', ['bw-063', 'bw-079', 'bw-132', 'bw-136', 'bw-147']],
  ['tserriednich-guardian-lie-marks', ['bw-039', 'bw-040', 'bw-041']],
  ['marayam-guardian-isolation', ['bw-068', 'bw-071']],
  ['luzurus-guardian-desire-trap', ['bw-035', 'bw-070']],
  ['camilla-guardian-coercion', ['bw-067', 'bw-072', 'bw-101']],
  ['tubeppa-guardian-synthesis', ['bw-066', 'bw-067']],
  ['tyson-guardian-eye-wogs', ['bw-069']],
])

export function archiveLimit(limit: number | undefined, url?: URL) {
  const chapter = parseSpoilerChapter(url?.searchParams.get('chapter'))
  return chapter === undefined ? limit : Math.min(chapter, limit ?? chapter)
}

function evidenceTargets(
  entry: ReturnType<typeof registryAt>[number],
  assessment: ReturnType<typeof historyAt>['assessment'],
  scenes: ReadonlyMap<string, { chapter: number }>,
) {
  const { id } = entry
  const paths = new Set<string>()
  const numbers = new Set<number>()
  const techniques = new Set<string>()
  if (!entry.previous.length) {
    for (const [ability, ids] of subjects) if (ids.includes(id)) techniques.add(ability)
  }
  for (const claim of assessment.claims) {
    for (const evidence of claim.evidence) {
      for (const { href } of [evidence, ...(evidence.links ?? [])]) {
        const scene = scenes.get(href)
        if (scene) {
          paths.add(href)
          numbers.add(scene.chapter)
        }
        if (href.startsWith('/abilities/')) techniques.add(href.slice('/abilities/'.length))
      }
    }
  }
  return { paths, numbers, techniques }
}

async function buildConnections(chapter: number) {
  const [history, people, abilities, events] = await Promise.all([
    theoryArchive(),
    visiblePeople(chapter),
    loadAbilityVisibility(),
    readDataFile<{ id: string; chapter: number; title: string }[]>('events/events.json'),
  ])
  const names = new Map(people.map((p) => [p.id, p.canonicalName]))
  const scenes = new Map(
    events
      .filter((e) => e.chapter <= chapter && readableEvent(e.id, chapter))
      .map((e) => ['/events/' + encodeURIComponent(e.id), e]),
  )
  const forward = new Map<string, References>()
  const reverse = new Map<string, TheoryLink[]>()
  const suffix = chapter < history.through ? '?chapter=' + chapter : ''
  for (const entry of registryAt(theories, chapter)) {
    const { id, current } = entry
    const { assessment } = historyAt(history, entry, chapter)
    const { paths, numbers, techniques } = evidenceTargets(entry, assessment, scenes)
    const actors = new Set(current.hypotheses.flatMap((h) => h.actors))
    if (!entry.previous.length) {
      for (const actor of relatedActors.get(id) ?? []) actors.add(actor)
    }
    const characters = [...actors].flatMap((actor) => {
      const label = names.get(actor)
      return label ? [{ path: '/characters/' + encodeURIComponent(actor), label }] : []
    })
    const powers = [...techniques].flatMap((key) => {
      const first = abilities.firstVisibleChapter(key)
      const label = abilities.name(key)
      return first !== null && first <= chapter && label
        ? [{ path: '/abilities/' + encodeURIComponent(key), label }]
        : []
    })
    const chapters = [...numbers]
      .sort((a, b) => a - b)
      .flatMap((number) => {
        const path = voyagePath(number)
        return path ? [{ path, label: 'Ch. ' + number }] : []
      })
    const citedEvents = [...paths].map((path) => {
      const scene = scenes.get(path)!
      return { path, label: scene.title, chapter: scene.chapter }
    })
    forward.set(id, { characters, abilities: powers, chapters, events: citedEvents })
    for (const item of [...characters, ...powers, ...chapters]) paths.add(item.path)
    const link = theoryLink(id, current, suffix)
    for (const path of paths) {
      const links = reverse.get(path) ?? []
      links.push(link)
      reverse.set(path, links)
    }
  }
  return { forward, reverse }
}

// Keep only the most recent reading horizon. Never reuse another chapter's links.
let cached: { chapter: number; result: ReturnType<typeof buildConnections> } | undefined
async function connections(chapter: number) {
  if (cached?.chapter === chapter) return cached.result
  const result = buildConnections(chapter)
  cached = { chapter, result }
  try {
    return await result
  } catch (error) {
    if (cached?.result === result) cached = undefined
    throw error
  }
}

export async function theoryReferences(id: string, chapter: number, locale: Locale = 'en') {
  const refs = (await connections(chapter)).forward.get(id)
  if (!refs) return undefined
  // Keep the chapter cache language-neutral, even during concurrent FR/EN reads.
  return {
    ...refs,
    events: refs.events.map((e) => ({
      ...e,
      label: publicText(sceneLabel({ event: e.label }, locale), locale, content[locale]),
    })),
  }
}

export async function relatedTheoryIndex(
  limit?: number,
): Promise<ReadonlyMap<string, TheoryLink[]>> {
  if (limit != null && limit < 359) return new Map()
  try {
    const { through } = await theoryArchive()
    const chapter = Math.min(limit ?? through, through)
    return (await connections(chapter)).reverse
  } catch (error) {
    // A missing history file must not take the public archive offline.
    log.error('Theory links unavailable', {
      reason: error instanceof Error ? error.name : 'unknown',
    })
    return new Map()
  }
}

export async function relatedTheories(path: string, limit?: number): Promise<TheoryLink[]> {
  return (await relatedTheoryIndex(limit)).get(path) ?? []
}
