import patterns from './patterns.json'
import type { Query, Sample } from './evaluate'

const events = new Map(Object.entries(patterns.time))
const known = new Set(events.values())
const aliases: Record<string, string> = {
  'le yacht se détache du navire': 'separationSec',
  'le yacht commence à avancer de façon autonome': 'yachtMovementSec',
  'the yacht detaches': 'separationSec',
  'the yacht breaks away': 'separationSec',
  'the yacht separates from the ship': 'separationSec',
  'le yacht se détache': 'separationSec',
  'le yacht avance de façon autonome': 'yachtMovementSec',
  'the yacht starts moving under its own power': 'yachtMovementSec',
  'the yacht moves independently': 'yachtMovementSec',
  'the duel between hisoka and chrollo ends': 'duelEndSec',

  'le match retour entre hisoka et chrollo prend fin': 'duelEndSec',
  'chrollo meurt après sa revanche contre hisoka': 'leaderDeathSec',
  'the raid on the kurta village begins': 'raidStartTime',
  'the troupe arrives at the kurta village': 'troupeArrivalTime',
  'pairo is killed': 'pairoDeathTime',
  'sheila alerts the troupe about the kurta village': 'warningTime',
  'la brigade arrive au village des kurta': 'troupeArrivalTime',
  'sheila prévient la brigade au sujet du village des kurta': 'warningTime',
  'the arrow strikes': 'impactSec',
  'the arrow hits its target': 'impactSec',
  'the first supporter dies': 'firstSupporterDeathSec',
  'the first supporter is killed': 'firstSupporterDeathSec',
  'the last supporter is killed': 'lastSupporterDeathSec',
}
for (const [phrase, key] of Object.entries(aliases)) events.set(phrase, key)
type Condition = Query['test'][number]
export function relationKey([a, op, b]: Condition) {
  if (op === 'is' || op === 'not' || typeof b !== 'string' || !known.has(a) || !known.has(b)) return
  return a < b ? 'order:' + a + ':' + b : 'order:' + b + ':' + a
}
export function relative([a, op, b]: Condition, n: number) {
  if (typeof b !== 'string') return
  const sign = a < b ? n : -n
  switch (op) {
    case 'before':
      return sign < 0
    case 'atMost':
      return sign <= 0
    case 'atLeast':
      return sign >= 0
    case 'same':
      return sign === 0
    case 'different':
      return sign !== 0
  }
}
const associated: Record<string, Sample['values']> = {
  yachtMovementSec: { yachtPropulsion: 'independent' },
  leaderDeathSec: { leaderDeathIdentity: 'Chrollo' },
  survivorActionSec: { survivorIdentity: 'Hisoka' },
  warningTime: { villageWarningSender: 'Sheila' },
  retreatSec: { retreatOrderedBy: 'Chrollo' },
  coordinatesTime: { villageCoordinatesSender: 'Sheila' },
  kurtaOrderTime: { kurtaOrderCommissioner: 'Tserriednich' },
  setupTime: { trapCreator: 'Hisoka' },
  sinkingHour: { hullState: 'submerged' },
}
function clauses(text: string) {
  const front = /^(before|after|avant que|après que) (.+?), (.+)$/.exec(text)
  if (front) return [front[3], front[1], front[2]]
  return /^(.+?) (?:immediately |just )?(before|after|avant que|après que|at the same instant as|au même instant que) (.+)$/
    .exec(text)
    ?.slice(1)
}
// A relative observation has no absolute clock. Store a signed comparison
// under an unordered pair so reciprocal phrasing and contradictions meet.
export function order(text: string) {
  const parts = clauses(text)
  if (!parts) return
  const [first, op, last] = parts
  const a = events.get(first),
    b = events.get(last)
  if (!a || !b || a === b) return
  const key = relationKey([a, 'before', b])
  if (!key) return
  const sign =
    ({ before: -1, after: 1, 'avant que': -1, 'après que': 1 } as Record<string, number>)[op] ?? 0
  return { ...associated[a], ...associated[b], [key]: a < b ? sign : -sign }
}
