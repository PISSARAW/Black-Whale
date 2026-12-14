import notes from '../../../../../data/reading/voyage.json'

interface VoyageNote {
  titleFr: string
  en: string
  fr: string
  nen: string[]
}

export const voyageNotes = new Map<number, VoyageNote>(
  Object.entries(notes).map(([number, note]) => [Number(number), note]),
)

export function voyagePath(number: number) {
  return voyageNotes.has(number) ? '/chapters/' + number : null
}
