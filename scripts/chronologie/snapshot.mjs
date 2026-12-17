import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const chapters = JSON.parse(read('../../data/chapters/chapters.json'))
const fr = JSON.parse(read('../../data/reading/voyage-scenes.fr.json'))
const rows = new Map()
for (const c of chapters.filter((c) => c.number >= 359 && c.number <= 420)) {
  c.timeline.forEach((s, i) => {
    const id = c.number + '.' + i
    const place = s.location?.replace(/^Black Whale 1 - /, '') ?? 'Lieu indéterminé'
    rows.set(id, {
      id,
      ref: s.eventId ?? s.event,
      title: fr[s.event] ?? s.event,
      place,
      people: s.charactersInvolved,
      raw: s.storyDate,
      note: s.note,
      certainty: s.certainty,
      day: Number(s.storyDate?.match(/Day (\d+)/)?.[1]) || null,
    })
  })
}
// Review the diff against the scene IDs in build.mjs and timing.mjs before accepting changes.
writeFileSync(
  new URL('./scenes.json', import.meta.url),
  '[\n' + [...rows].map((row) => '  ' + JSON.stringify(row)).join(',\n') + '\n]\n',
)
