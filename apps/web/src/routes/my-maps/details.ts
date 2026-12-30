export const backgrounds = ['technical', 'night', 'paper', 'minimal'] as const
export type Background = (typeof backgrounds)[number]
type Observation = {
  step: number
  scene: number
  certainty: 'CONFIRMED' | 'PROBABLE' | 'LAST_KNOWN'
}
function observation({ step, scene, certainty }: Observation) {
  if (
    !Number.isInteger(step) ||
    step < 0 ||
    step > 999 ||
    !Number.isInteger(scene) ||
    scene < 0 ||
    scene > 99 ||
    !['CONFIRMED', 'PROBABLE', 'LAST_KNOWN'].includes(certainty)
  )
    throw Error('observation')
  return { step, scene, certainty }
}
export type Extras = {
  ship?: Observation
  storyChapter?: number
  photo?: string
  url?: string
  fields?: Record<string, string>
}
export const maxPhoto = 44000
export const maxColumns = 12

export function safeLink(text: string) {
  if (!text || text.length > 512) return
  try {
    const url = new URL(text)
    if (url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 512)
      return url.href
  } catch {
    return
  }
}
export function columnName(value: unknown) {
  if (
    typeof value !== 'string' ||
    value.length > 36 ||
    !value.trim() ||
    /[\p{C}]/u.test(value) ||
    Object.hasOwn(Object.prototype, value.trim())
  )
    throw Error('column')
  return value.trim()
}
export function readFields(value: Record<string, string>) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).length > maxColumns
  )
    throw Error('fields')
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => {
      if (typeof v !== 'string' || v.length > 240) throw Error('value')
      return [columnName(k), v]
    }),
  )
}
function storyDate(value: number) {
  if (!Number.isInteger(value) || value < 1 || value > 99999) throw Error('date')
  return value
}
export function extras(pin: Extras) {
  const result: Extras = {}
  if (pin.ship !== undefined) result.ship = observation(pin.ship)
  if (pin.storyChapter !== undefined) result.storyChapter = storyDate(pin.storyChapter)
  if (pin.url !== undefined) {
    if (typeof pin.url !== 'string' || !safeLink(pin.url)) throw Error('url')
    result.url = safeLink(pin.url)
  }
  if (pin.photo !== undefined) result.photo = photo(pin.photo)
  if (pin.fields !== undefined) result.fields = readFields(pin.fields)
  return result
}
function photo(text: string) {
  if (
    typeof text !== 'string' ||
    text.length > maxPhoto ||
    !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(text)
  )
    throw Error('photo')
  return text
}
export function readLayout(plan: { background?: Background; columns?: string[] }) {
  const result: typeof plan = {}
  if (plan.background && backgrounds.includes(plan.background)) result.background = plan.background
  if (plan.columns !== undefined) {
    if (!Array.isArray(plan.columns) || plan.columns.length > maxColumns) throw Error('columns')
    result.columns = [...new Set(plan.columns.map(columnName))]
  }
  return result
}
