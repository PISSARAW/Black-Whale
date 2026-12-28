// Inputs are paraphrases or source notes. Extraction never grants publication.
export type Line = {
  id: string
  chapter: number
  text: string
  speaker?: string
  medium?: 'dialogue' | 'record'
}
export type Candidate = {
  id: string
  chapter: number
  actor: string
  site: number
  action: 'arrive' | 'leave' | 'return' | 'presence'
  basis: 'personal' | 'reported' | 'archive'
  witness?: string
  age?: [number, number]
  yearsEarlier?: number
  count?: number
}
export function validLine(line: Line) {
  return (
    typeof line?.id === 'string' &&
    !!line.id.trim() &&
    typeof line.text === 'string' &&
    line.text.length <= 2000 &&
    !!line.text.trim() &&
    Number.isSafeInteger(line.chapter) &&
    line.chapter > 0
  )
}
