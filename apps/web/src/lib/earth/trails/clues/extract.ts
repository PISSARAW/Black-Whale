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

export function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
const actors: Record<string, string[]> = {
  killua: ['killua', 'kirua'],
  hisoka: ['hisoka'],
  ging: ['ging'],
  gon: ['gon'],
  netero: ['isaac netero', 'netero'],
  beyond: ['beyond netero', 'beyond'],
  chrollo: ['chrollo', 'kuroro'],
  kurapika: ['kurapika'],
  leorio: ['leorio', 'leolio'],
  kite: ['kite', 'kaito'],
  biscuit: ['biscuit', 'bisky'],
  illumi: ['illumi', 'irumi'],
  pariston: ['pariston'],
  meruem: ['meruem'],
  troupe: ['phantom troupe', 'brigade fantome'],
}
export function actorKey(name: string) {
  const key = normalize(name)
  return Object.keys(actors).find((k) => actors[k]!.includes(key))
}
