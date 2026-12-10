import { allocate, belowLimit, owned, removeCopy, storageTime, type Book, type Copy } from './book'
import { catalogue, cardsByNumber, titleOf } from './catalogue'
import { participants } from './locations'
import { isImposed, playerOptions, type SpellContext } from './spellContext'
import { randomFrom } from './activities'
import { unavailable, type SpellResult } from './spellTransforms'

const ranks = ['H', 'G', 'F', 'E', 'D', 'C', 'B', 'A', 'S', 'SS']

export function rankNumber(id: string) {
  return ranks.indexOf(cardsByNumber.get(id)?.rank ?? '')
}

export function destroyOrSteal(context: SpellContext): SpellResult {
  const { book, target, detail, copy } = context
  const pool = book.rivals[target] ?? []
  const id = copy.id
  const specified = id === '1007' || id === '1029'
  const chosen =
    id === '1021'
      ? pool.find(({ key }) => key === Number(detail))
      : randomFrom(pool.filter((item) => isImposed(item) === specified))
  if (!chosen) return { message: 'Aucune carte dans les poches ciblées.' }
  book.rivals[target] = pool.filter(({ key }) => key !== chosen.key)
  const destroy = id === '1028' || id === '1029'
  return {
    message: `${destroy ? 'Carte détruite' : 'Carte prise'} · ${titleOf(chosen.id)}.`,
    replacement: destroy ? undefined : chosen,
  }
}

export function trade({ book, target, copy }: SpellContext): SpellResult {
  const rival = book.rivals[target] ?? []
  const acquired = randomFrom(rival)
  const offered = randomFrom(owned(book).filter(({ key }) => key !== copy.key))
  if (!acquired || !offered)
    return { message: 'L’échange échoue. Il faut une carte de chaque côté.' }
  removeCopy(book, offered.key)
  book.rivals[target] = rival.filter(({ key }) => key !== acquired.key).concat(offered)
  return {
    message: `${titleOf(offered.id)} échangée contre ${titleOf(acquired.id)}.`,
    replacement: acquired,
  }
}

export function levy(context: SpellContext): SpellResult {
  const { book, now } = context
  const acquired: Copy[] = []
  const luck = book.luck
  book.luck = undefined
  for (const { id } of playerOptions(context, true)) {
    const pool = book.rivals[id] ?? []
    const ranked = luck ? pool.toSorted((a, b) => rankNumber(a.id) - rankNumber(b.id)) : []
    const selected =
      luck === 'star' ? ranked.at(-1) : luck === 'skull' ? ranked[0] : randomFrom(pool)
    if (!selected || book.pending.length + acquired.length >= 45) continue
    acquired.push(selected)
    book.rivals[id] = pool.filter(({ key }) => key !== selected.key)
  }
  book.pending.push(...acquired.map((copy) => ({ ...copy, expires: now + storageTime })))
  return {
    message: acquired.length
      ? `Prélèvement · ${acquired.length} carte(s) à ranger.`
      : 'Aucune carte à portée.',
  }
}

export function corruption({ book, target, detail }: SpellContext): SpellResult {
  const pool = book.rivals[target] ?? []
  const [key, next] = detail.split(':')
  const chosen = pool.find((copy) => copy.key === Number(key))
  if (!chosen || !next || !belowLimit(book, next)) {
    return { message: 'Corruption se dissipe. Carte ou plafond indisponible.' }
  }
  book.rivals[target] = pool.filter(({ key }) => key !== chosen.key)
  if (!isImposed(chosen)) {
    book.rivals[target].push({ ...chosen, id: next, original: chosen.id, corrupt: true })
  }
  return { message: `${titleOf(chosen.id)} a été corrompue.` }
}

export function compromise({ book, target, detail }: SpellContext): SpellResult {
  const pool = book.rivals[target] ?? []
  const chosen = pool.find(({ key }) => key === Number(detail))
  if (!chosen) return unavailable('La cible n’a aucune carte admissible.')
  const lower = rankNumber(chosen.id) - 3
  const next = randomFrom(
    catalogue.filter(({ id, category }) => category !== 'master' && rankNumber(id) === lower),
  )
  book.rivals[target] = pool.filter(({ key }) => key !== chosen.key)
  if (next && belowLimit(book, next.id)) book.rivals[target].push(allocate(book, next.id))
  return { message: `${titleOf(chosen.id)} a été détruite.` }
}

function reflectLarcin(book: Book, rival: string) {
  const stack = book.rivals[rival] ?? []
  const selected = randomFrom(stack.filter(isImposed))
  if (selected && book.pending.length < 45) {
    book.rivals[rival] = stack.filter(({ key }) => key !== selected.key)
    book.pending.push({ ...selected, expires: Date.now() + storageTime })
  }
  return 'Sort renvoyé à son lanceur.'
}

export function resolveAttack(book: Book, reflect = false) {
  const hex = book.hex
  if (!hex) return ''
  book.hex = undefined
  if (reflect) return reflectLarcin(book, hex.rival)
  const name = participants.find(({ id }) => id === hex.rival)?.name ?? 'Le rival'
  const selected = randomFrom(book.specified.filter(({ key }) => !book.protectedKeys.includes(key)))
  if (!selected) return `${name} ne trouve aucune carte imposée vulnérable.`
  removeCopy(book, selected.key)
  book.rivals[hex.rival] = [...(book.rivals[hex.rival] ?? []), selected]
  return `${name} dérobe ${titleOf(selected.id)}.`
}

function automaticDefense(book: Book, now: number) {
  if (book.equipped.includes('084')) {
    book.hex = { rival: 'lat', id: '1007', due: now }
    return resolveAttack(book, true)
  }
  if (book.field.conditions.jade) {
    delete book.field.conditions.jade
    const diverted = randomFrom(book.met.filter((id) => id !== 'lat'))
    if (diverted) book.rivalMoves[diverted] = 'start'
    return 'Le Jade des ténèbres détourne le malheur.'
  }
  if (book.guards.curtain || book.equipped.includes('095')) {
    if (!book.equipped.includes('095')) book.guards.curtain = false
    return 'Rideau occultant bloque Larcin selon la règle japonaise.'
  }
  if (book.guards.holy > 0) {
    book.guards.holy--
    return `Eau bénite absorbe le larcin · ${book.guards.holy} protections restantes.`
  }
}

export function challengeLatarza(book: Book, now: number) {
  if (!book.met.includes('lat')) return 'Rencontre Latarza sur la place d’Antokiba.'
  if (book.hex) return 'Un sort adverse est déjà en cours.'
  const defense = automaticDefense(book, now)
  if (defense) return defense
  const reaction = book.free.some(({ id }) => id === '1003' || id === '1004')
  book.hex = { rival: 'lat', id: '1007', due: now + (reaction ? 15_000 : 0) }
  return reaction ? 'Latarza lance Larcin. Tu as 15 secondes pour répondre.' : resolveAttack(book)
}

export function challengeOrigin(book: Book, now: number) {
  if (book.hex) return 'Un sort adverse est déjà en cours.'
  if (book.equipped.includes('087'))
    return 'Le Bouclier de la foi annule Retour au départ dans son rayon.'
  book.hex = { rival: 'mot', id: '1013', due: now + 15_000 }
  return 'Retour au départ s’amorce. Réponds avec Pont-levis.'
}

export function inspectByRival(book: Book) {
  if (book.guards.curtain || book.equipped.includes('095')) {
    if (!book.equipped.includes('095')) book.guards.curtain = false
    return 'Rideau occultant bloque la Radioscopie adverse.'
  }
  return `Le rival consulte ${book.specified.length} poche(s) imposée(s).`
}

export function rehearseCorruption(book: Book) {
  const copy = book.free.find(({ id, original }) => rankNumber(id) >= 6 && !original)
  if (!copy)
    return 'Il faut placer une carte authentique de rang B ou supérieur dans les poches libres.'
  if (book.guards.holy) {
    book.guards.holy--
    return 'Eau bénite bloque Corruption.'
  }
  if (book.equipped.includes('084')) return 'Le Collier du Paladin réfléchit Corruption.'
  copy.original = copy.id
  copy.corrupt = true
  copy.id = '21449'
  return `Corruption transforme ${titleOf(copy.original)} en Pierre. Purification peut la rétablir.`
}
