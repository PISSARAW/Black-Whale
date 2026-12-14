import { restoreField } from './effects/state'
import { createBook, freeCapacity, type Book, type Copy } from './book'
import { cardsByNumber } from './catalogue'
import { restoreQuests } from './quests/progress'
import { restoreRivalLife, roamingRival } from './rivalCircuit'

function record(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input)
    ? (input as Record<string, unknown>)
    : {}
}

function objects(input: unknown) {
  return Array.isArray(input) ? input.map(record) : []
}

function numbers(input: unknown, min: number, max: number) {
  return Array.isArray(input)
    ? [...new Set(input.filter((value) => Number.isInteger(value) && value >= min && value <= max))]
    : []
}

function strings(input: unknown) {
  return Array.isArray(input)
    ? [...new Set<string>(input.filter((value) => typeof value === 'string').slice(0, 250))]
    : []
}

function integer(input: unknown, max = Number.MAX_SAFE_INTEGER) {
  return typeof input === 'number' && Number.isSafeInteger(input)
    ? Math.max(0, Math.min(input, max))
    : 0
}

function copyOf(row: Record<string, unknown>): Copy | undefined {
  const { id, original, corrupt } = row
  const key = integer(row.key)
  if (!key || typeof id !== 'string' || !cardsByNumber.has(id)) return
  const source = typeof original === 'string' && cardsByNumber.has(original) ? original : undefined
  const pocket = row.rivalPocket
  return {
    key,
    id,
    original: source,
    corrupt: corrupt === true || undefined,
    rivalPocket: pocket === 'specified' || pocket === 'free' ? pocket : undefined,
  }
}

function copies(input: unknown) {
  return objects(input).flatMap((row) => {
    const copy = copyOf(row)
    return copy ? [copy] : []
  })
}

export function restorePlacement(input: unknown) {
  const { point, sector, height } = record(input)
  const { x, y } = record(point)
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y))
    return
  return {
    point: { x, y },
    sector: typeof sector === 'string' ? sector : undefined,
    height: typeof height === 'number' && Number.isFinite(height) ? height : undefined,
  }
}

function restoreStacks(book: Book, saved: Record<string, unknown>) {
  const distinct = new Set<number>()
  const specifiedIds = new Set<string>()
  book.specified = copies(saved.specified).filter((copy) => {
    if (cardsByNumber.get(copy.id)?.category !== 'specified' || specifiedIds.has(copy.id))
      return false
    specifiedIds.add(copy.id)
    return true
  })
  book.free = copies(saved.free).slice(0, freeCapacity)
  book.pending = objects(saved.pending)
    .flatMap((row) => {
      const copy = copyOf(row)
      const expires = integer(row.expires)
      return copy && expires
        ? [{ ...copy, expires, placement: restorePlacement(row.placement) }]
        : []
    })
    .slice(0, freeCapacity)
  book.material = objects(saved.material).flatMap((row) => {
    const copy = copyOf(row)
    return copy
      ? [
          {
            ...copy,
            used: row.used === true,
            uses: integer(row.uses),
            started: integer(row.started) || undefined,
            startedOffset:
              typeof row.startedOffset === 'number' ? integer(row.startedOffset) : undefined,
            expired: row.expired === true,
            placement: restorePlacement(row.placement),
          },
        ]
      : []
  })
  book.rivals = Object.fromEntries(
    Object.entries(record(saved.rivals))
      .filter(([id]) => book.met.includes(id) || roamingRival(id))
      .map(([id, stack]) => [id, copies(stack)]),
  )

  function unique<T extends Copy>(stack: T[]) {
    return stack.filter(({ key }) => {
      if (distinct.has(key)) return false
      distinct.add(key)
      book.serial = Math.max(book.serial, key)
      return true
    })
  }
  book.specified = unique(book.specified)
  book.free = unique(book.free)
  book.pending = unique(book.pending)
  book.material = unique(book.material)
  for (const id of Object.keys(book.rivals)) book.rivals[id] = unique(book.rivals[id])
}

export function restoreBook(input: unknown): Book {
  const saved = record(input)
  const book = createBook()
  const guards = record(saved.guards)
  const meal = record(saved.meal)
  const hex = record(saved.hex)
  const contact = record(saved.contact)
  book.field = restoreField(saved.field)
  book.rivalLife = restoreRivalLife(saved.rivalLife)
  delete book.field.fields['genthru:combat']
  book.field.props = book.field.props.filter(({ quest }) => !quest)
  book.quests = restoreQuests(record(saved.quests))
  const purchases = record(saved.shopPurchases)
  book.shopPurchases = { '39': integer(purchases['39'], 50), '52': integer(purchases['52'], 50) }
  book.jenny = integer(saved.jenny, 450_000)
  book.serial = integer(saved.serial)
  book.visited = strings(saved.visited)
  book.met = strings(saved.met)
  book.flags = strings(saved.flags)
  book.tracked = strings(saved.tracked)
  book.watched = strings(saved.watched)
  book.equipped = strings(saved.equipped).filter((id) => cardsByNumber.has(id))
  book.fortresses = numbers(saved.fortresses, 1, 11)
  book.protectedKeys = numbers(saved.protectedKeys, 1, Number.MAX_SAFE_INTEGER)
  book.rivalMoves = Object.fromEntries(
    Object.entries(record(saved.rivalMoves)).filter(
      ([id, city]) => book.met.includes(id) && typeof city === 'string',
    ),
  ) as Record<string, string>
  book.guards = {
    curtain: guards.curtain === true,
    holy: integer(guards.holy, 10),
    eye: guards.eye === true,
  }
  book.luck = saved.luck === 'star' || saved.luck === 'skull' ? saved.luck : undefined
  book.streak = integer(saved.streak)
  book.outside = saved.outside === true
  if (integer(meal.remaining, 3) && integer(meal.end)) {
    book.meal = { remaining: integer(meal.remaining, 3), end: integer(meal.end) }
  }
  if (typeof hex.rival === 'string' && typeof hex.id === 'string' && integer(hex.due)) {
    book.hex = { rival: hex.rival, id: hex.id, due: integer(hex.due) }
  }
  if (typeof contact.rival === 'string' && integer(contact.until)) {
    book.contact = { rival: contact.rival, until: integer(contact.until) }
  }
  book.exportKeys = numbers(saved.exportKeys, 1, Number.MAX_SAFE_INTEGER).slice(0, 3)
  book.carry = objects(saved.carry)
    .flatMap((row) => {
      const copy = copyOf(row)
      return copy ? [{ ...copy, used: row.used === true, uses: integer(row.uses, 1) }] : []
    })
    .slice(0, 3)
  restoreStacks(book, saved)
  return book
}
