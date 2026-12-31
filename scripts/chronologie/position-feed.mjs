import { passageWindows } from './deck-passages.mjs'
import { deckCuts, deckTiming } from './deck-timing.mjs'
import { writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const server = new URL('../../apps/web/src/lib/server/', import.meta.url)
const read = (path) => JSON.parse(readFileSync(new URL(path, server), 'utf8'))
function positionLink(link, scene) {
  return {
    event: link?.event,
    location: link?.location ?? scene.locationId,
    only: link?.only,
    hint: link?.hint || scene.certainty === 'PROBABLE',
  }
}

// Same source as the timeline viewer. Never parse rendered HTML or infer links by title similarity.
export function writePositionFeed(list, edges, graph) {
  const timing = deckTiming(graph)
  writeFileSync(
    new URL('deckPassages.json', server),
    JSON.stringify(passageWindows(graph), null, 2) + '\n',
  )
  writeFileSync(new URL('deckTiming.json', server), JSON.stringify(timing, null, 2) + '\n')
  writeFileSync(
    new URL('deckCuts.json', server),
    JSON.stringify(deckCuts(graph, timing), null, 2) + '\n',
  )
  const links = read('positionScenes.json')
  const chapters = read('../../../../../data/chapters/chapters.json')
  const rows = list.map((r) => {
    const [chapter, i] = r.id.split('.').map(Number)
    const scene = chapters.find((c) => c.number === chapter).timeline[i]
    assert.equal(scene.eventId ?? scene.event, r.ref, 'Stale chronology reference ' + r.id)
    const matches = Object.entries(links)
      .filter(([id]) => id.startsWith('ch-' + chapter + '-'))
      .flatMap(([event, entries]) =>
        entries
          .filter((e) => e.scene === scene.event || e.scene === r.ref)
          .map((e) => ({ ...e, event })),
      )
    assert(matches.length <= 1, r.id)
    const link = matches[0]
    const { id, title, place, people, day, lo, hi, basis, model, alternative, reading } = r
    return JSON.stringify({
      id,
      chapter,
      title,
      place,
      people,
      day,
      lo,
      hi,
      basis,
      source: scene.eventId ?? 'scene-' + chapter + '-' + i,
      ref: r.ref,
      ...positionLink(link, scene),
      model: model && { day: model.day, lo: model.lo, hi: model.hi },
      alternative,
      book: reading?.source,
      follow: r.follow?.text,
      after: edges.filter(([, b]) => b === id).map(([a]) => a),
    })
  })
  writeFileSync(new URL('positionClock.json', server), '[\n  ' + rows.join(',\n  ') + '\n]\n')
}
