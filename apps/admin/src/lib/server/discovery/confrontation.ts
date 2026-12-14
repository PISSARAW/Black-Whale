import abilitiesRaw from '../../../../../../data/abilities/abilities.json?raw'
import usesRaw from '../../../../../../data/abilities/uses.json?raw'
import { readableEvent } from '../../../../../web/src/lib/server/eventReveals'
import { latest } from './archive'
import { InputError } from './transcript'

type Ability = {
  id: string
  name: string
  ownerId?: string
  firstVisibleChapterId?: string
  description: string
}
type Use = { abilityId: string; userId: string; chapter: number; note: string; status: string }
const abilities: Ability[] = JSON.parse(abilitiesRaw)
const uses: Use[] = JSON.parse(usesRaw)

interface Character {
  id: string
  position: { status: string; locationId: string | null; eventIds: string[] }
  knowledge: {
    actorId: string
    chapter: number
    revealedAtChapter: number
    eventId: string
    textFr: string
  }[]
}
interface Dossier {
  chapter: number
  readerFacts: { eventId: string; chapter: number }[]
  characters: Character[]
}
export interface Reference {
  actor: string
  kind: 'Position' | 'Information' | 'Nen'
  chapter: number
  detail: string
  citations: string[]
}

export function nen(actor: string, chapter: number): Reference[] {
  const records: Reference[] = []
  for (const a of abilities) {
    const first = Number(a.firstVisibleChapterId?.replace(/^ch-/, ''))
    if (first > chapter) continue
    const history = uses.filter(
      (u) => u.abilityId === a.id && u.userId === actor && u.chapter <= chapter,
    )
    for (const use of history.slice(-2)) {
      records.push({
        actor,
        kind: 'Nen',
        chapter: use.chapter,
        detail: a.name + ' · ' + use.status + ' · ' + use.note,
        citations: [a.id],
      })
    }
    // Current owner and descriptive prose are not independently dated.
    if (chapter === latest && a.ownerId === actor && Number.isFinite(first)) {
      records.push({
        actor,
        kind: 'Nen',
        chapter,
        detail: a.name + ' · ' + a.description.slice(0, 400),
        citations: [a.id],
      })
    }
  }
  return records
}

function location(p: Character['position'], visible: Set<string>) {
  return (
    p.locationId &&
    ['CONFIRMED', 'PROBABLE', 'POSSIBLE', 'LAST_KNOWN'].includes(p.status) &&
    p.eventIds.length &&
    p.eventIds.every((id) => visible.has(id))
  )
}

function facts(person: Character, visible: Set<string>, chapter: number) {
  const actor = person.id
  const refs: Reference[] = []
  const p = person.position
  if (location(p, visible)) {
    refs.push({
      actor,
      kind: 'Position',
      chapter,
      detail: p.status + ' · ' + p.locationId,
      citations: p.eventIds,
    })
  }
  for (const k of person.knowledge) {
    if (
      k.actorId !== actor ||
      k.chapter > chapter ||
      k.revealedAtChapter > chapter ||
      !visible.has(k.eventId)
    )
      continue
    refs.push({
      actor,
      kind: 'Information',
      chapter: k.chapter,
      detail: k.textFr,
      citations: [k.eventId],
    })
  }
  return [...refs, ...nen(actor, chapter)]
}

export function dossierAt(data: Dossier, actors: string[], chapter: number) {
  if (data.chapter !== chapter) throw new InputError('Chapitre du dossier incohérent.')
  const visible = new Set(
    data.readerFacts
      .filter((f) => f.chapter <= chapter && readableEvent(f.eventId, chapter))
      .map((f) => f.eventId),
  )
  return actors.flatMap((id) => {
    const person = data.characters.find((p) => p.id === id)
    if (!person) throw new InputError('Dossier incomplet pour ce chapitre.')
    return facts(person, visible, chapter)
  })
}

export function worldReader(chapter: number) {
  const cache = new Map<string, Reference[]>()
  return async (actors: string[]) => {
    const ids = [...new Set(actors)]
    const missing = ids.filter((id) => !cache.has(id))
    if (missing.length) {
      const url = new URL(
        '/theories/context',
        process.env.THEORY_CONTEXT_ORIGIN || 'https://exploreblackwhale.com',
      )
      url.searchParams.set('chapter', String(chapter))
      for (const id of missing) url.searchParams.append('actor', id)
      const res = await fetch(url, { signal: AbortSignal.timeout(12000), redirect: 'error' })
      if (!res.ok) throw new InputError('Dossier du Black Whale indisponible.')
      const rows = dossierAt(await res.json(), missing, chapter)
      for (const id of missing)
        cache.set(
          id,
          rows.filter((r) => r.actor === id),
        )
    }
    return ids.flatMap((id) => cache.get(id) ?? [])
  }
}
