import exam from '../../../../../../data/geography/01-exam.tsv?raw'
import york from '../../../../../../data/geography/02-yorknew.tsv?raw'
import greed from '../../../../../../data/geography/03-greed.tsv?raw'
import ants from '../../../../../../data/geography/04-ants.tsv?raw'
import election from '../../../../../../data/geography/05-election.tsv?raw'
import voyage from '../../../../../../data/geography/06-voyage.tsv?raw'
import special from '../../../../../../data/geography/specials.tsv?raw'
export function scan(text: string) {
  return text
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [chapter, source, words] = line.split('\t')
      if (!chapter || !source || !words) throw Error('Missing audit field')
      return { chapter, source, leads: words === '-' ? [] : words.split('|') }
    })
}
export const chapters = [exam, york, greed, ants, election, voyage].flatMap(scan)
export const specials = scan(special)
export function gaps(rows: typeof chapters, last: number) {
  const seen = new Set<string>(),
    duplicates: string[] = [],
    missing: number[] = []
  for (const r of rows) {
    if (seen.has(r.chapter)) duplicates.push(r.chapter)
    seen.add(r.chapter)
  }
  for (let n = 1; n <= last; n++) if (!seen.has(String(n))) missing.push(n)
  return { duplicates, missing, empty: rows.filter((r) => !r.leads.length).map((r) => r.chapter) }
}
