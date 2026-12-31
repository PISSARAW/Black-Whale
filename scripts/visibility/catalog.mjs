import { readFileSync, readdirSync } from 'node:fs'

const data = new URL('../../data/', import.meta.url)
const read = (path) => JSON.parse(readFileSync(new URL(path, data), 'utf8'))
const files = (path) =>
  readdirSync(new URL(path, data))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => read(path + '/' + f))
export const site = 'https://exploreblackwhale.com'
export const chapters = read('chapters/chapters.json').filter((c) => c.number >= 359)
export const latest = Math.max(...chapters.map((c) => c.number))
const editions = files('reading/international')
const notes = read('reading/voyage.json')
const french = read('reading/voyage-scenes.fr.json')
const topics = files('reading/questions')

function missingNotes(n) {
  const note = notes[n]
  const missing = []
  for (const key of ['en', 'fr', 'titleFr']) if (!note?.[key]?.trim()) missing.push(key)
  for (const edition of editions) {
    if (!['en', 'fr'].includes(edition.code) && !edition.notes?.[n]?.trim())
      missing.push(edition.code)
  }
  return missing
}

export function gaps(chapter) {
  const n = chapter.number
  const missing = missingNotes(n)
  if (!chapter.timeline.length) missing.push('timeline')
  chapter.timeline.forEach(({ event }, index) => {
    if (!french[event]?.trim()) missing.push('scene-fr-' + (index + 1))
  })
  return missing
}

function checkChapterRange(numbers, errors) {
  if (numbers.size !== chapters.length || latest < 420 || !chapters.length)
    errors.push('Invalid chapter range')
  for (let n = 359; n <= latest; n++) if (!numbers.has(n)) errors.push('Missing chapter ' + n)
}

function checkGuideLanguagesAndTopics(errors) {
  if (new Set(editions.map((e) => e.code)).size !== 12)
    errors.push('Expected twelve guide languages')
  if (topics.length < 25) errors.push('Missing topics')
  for (const t of topics)
    if (t.questions.length < 10) errors.push('Insufficient questions for ' + t.slug)
}

export function audit() {
  const errors = []
  const numbers = new Set(chapters.map((c) => c.number))
  checkChapterRange(numbers, errors)
  for (const chapter of chapters) {
    const missing = gaps(chapter)
    if (missing.length) errors.push('Chapter ' + chapter.number + ' missing ' + missing.join(', '))
  }
  for (const n of Object.keys(notes))
    if (!numbers.has(Number(n))) errors.push('Unpublished chapter ' + n)
  checkGuideLanguagesAndTopics(errors)
  return errors
}

export const panel = topics.flatMap((t) =>
  t.questions.flatMap((q) =>
    ['fr', 'en'].map((locale) => ({
      id: [t.slug, q.id, locale].join('/'),
      topic: t.slug,
      locale,
      query: q.query[locale],
      prompt: q.question[locale],
      target: site + (locale === 'fr' ? '/fr' : '') + '/questions/' + t.slug + '#' + q.id,
    })),
  ),
)
