import { table } from './model.js'
export type Panel = { edition: string; chapter: number; page: number }
export function checkPanel(panel: Panel) {
  if (
    !panel.edition.trim() ||
    ![panel.chapter, panel.page].every((n) => Number.isSafeInteger(n) && n > 0)
  )
    throw Error('Missing primary reference')
}
export function sourceURL(raw: string) {
  if (new URL(raw).protocol !== 'https:') throw Error('Invalid source')
  return raw
}
const files = [
  '01-exam',
  '02-yorknew',
  '03-greed',
  '04-ants',
  '05-election',
  '06-voyage',
  'specials',
]
const endpoints = [63, 119, 185, 318, 339, 420]
type Reader = (file: string) => string
function expected(index: number) {
  if (index === 6) return ['kurapika-1', 'kurapika-2']
  const start = endpoints[index - 1] ?? 0
  return Array.from({ length: endpoints[index]! - start }, (_, i) => String(start + i + 1))
}
export function coverage(read: Reader) {
  return files.flatMap((file, index) => {
    const rows = table(read(file + '.tsv'), 'chapter source leads')
    const ids = expected(index)
    if (rows.length !== ids.length) throw Error('Incomplete ' + file)
    return rows.map(([chapter, source, leads], i) => {
      if (chapter !== ids[i]) throw Error('Wrong chapter ' + chapter)
      if (index < 6) checkChapter(chapter!, source!)
      else sourceURL(source!)
      return {
        chapter,
        source,
        leads: leads === '-' ? [] : leads!.split('|'),
        status: 'secondary-screened',
      }
    })
  })
}
function checkChapter(chapter: string, source: string) {
  const reference =
    Number(chapter) < 340
      ? 'https://www.hxhwiki.com/chapters/' + chapter
      : 'data/chapters/chapters.json#ch-' + chapter
  if (source !== reference) throw Error('Source mismatch ' + chapter)
}
export function mapLeads(read: Reader) {
  return table(read('maps.tsv'), 'chapter page context source').map(
    ([chapter, page, context, source]) => {
      checkChapter(chapter!, source!)
      if (!/^[1-9]\d*$/.test(chapter!) || Number(chapter) > 420) throw Error('Map chapter')
      if (page !== '?') throw Error('Record a verified edition separately')
      return { chapter, context, source, page: null, status: 'pending' }
    },
  )
}
