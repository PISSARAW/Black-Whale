import type { Catalogue, Finding } from './types.js'

type RecordWithSources = {
  id: string
  sources: Array<{ chapterId: string; note?: string }>
}

function checkCitation(record: RecordWithSources, expected: string, findings: Finding[]) {
  const where = record.id
  const ids = new Set<string>()
  for (const { chapterId, note } of record.sources) {
    if (ids.has(chapterId)) findings.push({ rule: 'duplicate-source', where, message: chapterId })
    if (chapterId === 'ch-unknown' && !note?.trim())
      findings.push({ rule: 'undated-source', where, message: 'Explain the non-chapter source' })
    ids.add(chapterId)
  }
  if (!ids.has(expected))
    findings.push({ rule: 'missing-source', where, message: 'Missing citation for ' + expected })
}

// Earlier manga chapters can be sources without being part of the voyage index.
export function editorialCitations({ events, characters, abilities }: Catalogue): Finding[] {
  const findings: Finding[] = []
  for (const event of events) checkCitation(event, 'ch-' + event.chapter, findings)
  for (const person of characters)
    checkCitation(person, person.firstAppearanceChapterId ?? 'ch-unknown', findings)
  for (const ability of abilities) checkCitation(ability, ability.firstVisibleChapterId, findings)
  return findings
}

export function chapterIndex({ chapters, events }: Catalogue): Finding[] {
  const findings: Finding[] = []
  const titles = new Map<number, string>()
  for (const { number, title, id } of chapters) {
    if (id !== 'ch-' + number || titles.has(number))
      findings.push({
        rule: 'chapter-id',
        where: id,
        message: 'Invalid or repeated number ' + number,
      })
    titles.set(number, title)
  }
  for (const event of events) {
    const title = titles.get(event.chapter)
    if (title !== event.chapterTitle)
      findings.push({
        rule: title === undefined ? 'missing-chapter' : 'chapter-title',
        where: event.id,
        message:
          'Expected chapter ' + event.chapter + ' in the index with title ' + event.chapterTitle,
      })
  }
  return findings
}
