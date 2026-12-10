import { belowLimit, owned, type Copy } from './book'
import { cardsByNumber, titleOf } from './catalogue'
import { isImposed, type SpellContext } from './spellContext'
import { lotteryResult, randomFrom } from './activities'

export type SpellResult = { message: string; keep?: boolean; replacement?: Copy }

export function unavailable(message: string): SpellResult {
  return { message, keep: true }
}

function transformed(copy: Copy, id: string, original?: string): SpellResult {
  return {
    message: `La carte devient ${id} · ${titleOf(id)}.`,
    replacement: { key: copy.key, id, original },
  }
}

export function mimic({ book, target, copy }: SpellContext): SpellResult {
  const seen = randomFrom((book.rivals[target] ?? []).filter(isImposed))
  if (!seen || !belowLimit(book, seen.id))
    return { message: 'Copie détruite. Poche vide ou plafond atteint.' }
  return transformed(copy, seen.id, seen.original === '1020' ? '1020' : '1011')
}

export function fake({ copy, target }: SpellContext) {
  return transformed(copy, target, '1020')
}

export function transform({ book, copy, target, detail }: SpellContext): SpellResult {
  const items = owned(book)
  const source = items.find(({ key }) => key === Number(target) && key !== copy.key)
  const destination = items.find(({ key }) => key === Number(detail) && key !== copy.key)
  if (!source || !destination || source.id === destination.id)
    return unavailable('Choisis deux types différents.')
  if (destination.original === '1020')
    return unavailable('Une contrefaçon ne peut pas servir de modèle authentique.')
  if (!belowLimit(book, destination.id))
    return { message: 'Plafond atteint. Transformation est détruite.' }
  book.protectedKeys = book.protectedKeys.filter((key) => key !== source.key)
  const inSpecified = book.specified.some(({ key }) => key === source.key)
  if (inSpecified) book.specified = book.specified.filter(({ key }) => key !== source.key)
  else book.free = book.free.filter(({ key }) => key !== source.key)
  book.free.push({ key: source.key, id: destination.id, original: source.original ?? source.id })
  return { message: `${titleOf(source.id)} devient ${titleOf(destination.id)}.` }
}

export function lottery({ book, copy }: SpellContext): SpellResult {
  const id = lotteryResult(book)
  return id ? transformed(copy, id) : { message: 'La Loterie se dissipe sans produire de carte.' }
}

function reveal(copy: Copy) {
  return copy.original ? { key: copy.key, id: copy.original } : copy
}

export function dispel({ book, target }: SpellContext): SpellResult {
  if (target === 'self') {
    book.specified = book.specified.filter(({ original, corrupt }) => !original || corrupt)
    book.free = book.free.map((copy) => (copy.corrupt ? copy : reveal(copy)))
  } else {
    book.rivals[target] = (book.rivals[target] ?? []).map((copy) =>
      copy.corrupt ? copy : reveal(copy),
    )
  }
  return {
    message: 'Les cartes transformées par un sort de copie ou de contrefaçon sont rétablies.',
  }
}

export function purify({ book, target }: SpellContext): SpellResult {
  const selected = book.free.find(({ key, corrupt }) => key === Number(target) && corrupt)
  if (!selected?.original) return unavailable('Choisis une carte modifiée par un sort d’attaque.')
  if (belowLimit(book, selected.original)) {
    book.free = book.free.map((copy) => (copy.key === selected.key ? reveal(copy) : copy))
    return { message: `${titleOf(selected.original)} reprend sa forme originale.` }
  }
  book.free = book.free.filter(({ key }) => key !== selected.key)
  if (cardsByNumber.get(selected.original)?.category !== 'spell') {
    book.material.push({ key: selected.key, id: selected.original, used: true })
  }
  return { message: 'Le plafond est atteint. La carte ne peut pas conserver sa forme d’origine.' }
}

export function recycle({ book, target, copy }: SpellContext): SpellResult {
  const object = book.material.find(({ key }) => key === Number(target))
  if (!object) return unavailable('Choisis un objet admissible.')
  if (!belowLimit(book, object.id)) return { message: 'Plafond atteint. Recyclage est détruit.' }
  book.material = book.material.filter(({ key }) => key !== object.key)
  book.equipped = book.equipped.filter((id) => id !== object.id)
  return transformed(copy, object.id)
}
