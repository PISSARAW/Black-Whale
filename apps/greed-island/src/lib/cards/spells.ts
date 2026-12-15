import { recordPilotJourney } from './quests/progress'
import { presentSpell } from './effects/spellManifestations'
import { belowLimit, cardPage, count, owned, removeCopy } from './book'
import { acceptsRecycle, cardsByNumber, catalogue, imposed, titleOf } from './catalogue'
import { cities, participants } from './locations'
import { meet, randomFrom } from './activities'
import {
  compromise,
  corruption,
  destroyOrSteal,
  levy,
  rankNumber,
  resolveAttack,
  trade,
} from './spellAttacks'
import {
  cityFor,
  defaultMove,
  faithStopsSpell,
  isRivalImposed,
  listOfCards,
  playerOptions,
  revealPlace,
  showCopies,
  type Choice,
  type SpellContext,
} from './spellContext'
import {
  dispel,
  fake,
  lottery,
  mimic,
  purify,
  recycle,
  transform,
  unavailable,
  type SpellResult,
} from './spellTransforms'

type Spell = (context: SpellContext) => SpellResult
const done = (message: string): SpellResult => ({ message })
const self = { id: 'self', name: 'Toi-même' }
const pickCard = ({ id, name }: { id: string; name: string }) => ({ id, name: `${id} · ${name}` })

function optionsForCopies(copies: ReturnType<typeof owned>) {
  return copies.map(({ key, id }) => ({ id: String(key), name: `${id} · ${titleOf(id)}` }))
}

const rangedTarget = new Set(['1001', '1002', '1005', '1015', '1040'])
const closeTarget = new Set([
  '1006',
  '1007',
  '1008',
  '1011',
  '1021',
  '1022',
  '1023',
  '1027',
  '1028',
  '1029',
  '1033',
])
const selfOrPlayer = new Set(['1012', '1013', '1014', '1024'])
const noTarget = new Set([
  '1003',
  '1004',
  '1016',
  '1017',
  '1018',
  '1019',
  '1025',
  '1026',
  '1032',
  '1036',
])
const catalogueTarget = new Set(['1030', '1031', '1038'])

function orderedTargets(context: SpellContext): Choice[] {
  const { copy } = context
  const id = copy.id
  if (rangedTarget.has(id)) return playerOptions(context, false)
  if (closeTarget.has(id)) return playerOptions(context, true)
  if (selfOrPlayer.has(id)) return [self, ...playerOptions(context, true)]
  if (catalogueTarget.has(id))
    return listOfCards(true).filter((card) => id === '1038' || card.id !== '000')
  if (id === '1020') return imposed.filter((card) => card.id !== '000').map(pickCard)
  return []
}

export function targetOptions(context: SpellContext): Choice[] {
  const { book, copy } = context
  const id = copy.id
  const visits = cities.filter((city) => book.visited.includes(city.id))
  if (id === '1009') return visits
  if (id === '1039') return [...visits, ...playerOptions(context, false)]
  if (id === '1010') return optionsForCopies(owned(book).filter(({ key }) => key !== copy.key))
  if (id === '1035') {
    return [...new Set(book.specified.map(({ id }) => cardPage(id)))]
      .sort((a, b) => a - b)
      .map((page) => ({ id: String(page), name: `Page ${page}` }))
  }
  if (id === '1034') return optionsForCopies(book.free.filter(({ corrupt }) => corrupt))
  if (id !== '1037') return orderedTargets(context)
  return optionsForCopies(
    book.material.filter((item) => !item.expired && acceptsRecycle(cardsByNumber.get(item.id)!)),
  )
}

export function secondaryOptions(context: SpellContext): Choice[] {
  const { book, copy, target } = context
  const pool = book.rivals[target] ?? []
  if (copy.id === '1010') return targetOptions(context).filter(({ id }) => id !== target)
  if (copy.id === '1021') return optionsForCopies(pool.filter(({ id }) => id !== '1026'))
  if (copy.id === '1023') return optionsForCopies(pool.filter(({ id }) => rankNumber(id) >= 7))
  if (copy.id !== '1022') return []
  const options = optionsForCopies(pool.filter(({ id }) => rankNumber(id) >= 6))
  const lower = catalogue.filter(
    ({ id, category }) =>
      category !== 'master' && rankNumber(id) >= 0 && rankNumber(id) <= 4 && belowLimit(book, id),
  )
  return options.flatMap((choice) =>
    lower.map(({ id, name }) => ({
      id: `${choice.id}:${id}`,
      name: `${choice.name} → ${id} · ${name}`,
    })),
  )
}

const needsDetail = new Set(['1010', '1021', '1022', '1023'])
const reactions: Record<string, string[]> = {
  '1003': ['1006', '1007'],
  '1004': ['1006', '1007'],
  '1019': ['1013'],
}

function validDetail(context: SpellContext) {
  const id = context.copy.id
  const options = secondaryOptions(context)
  if (!options.length && (id === '1022' || id === '1023')) return true
  return options.some(({ id }) => id === context.detail)
}

export function canCast(context: SpellContext) {
  const id = context.copy.id
  const incoming = context.book.hex
  if (reactions[id])
    return Boolean(incoming && reactions[id].includes(incoming.id) && incoming.due > context.now)
  if (noTarget.has(id)) return true
  if (!targetOptions(context).some(({ id }) => id === context.target)) return false
  return !needsDetail.has(id) || validDetail(context)
}

function moveToSelected({ book, copy, city, target, travel }: SpellContext) {
  const destination = cities.find(({ id }) => id === target) ?? cityFor(book, target)
  if (!destination) return unavailable('Aucune destination disponible.')
  recordPilotJourney(book, copy.id, { from: city, target: destination.id })
  travel(destination.point)
  return done(`Arrivée · ${destination.name}.`)
}

function groupMove(context: SpellContext) {
  const destination =
    cities.find(({ id }) => id === context.target) ?? cityFor(context.book, context.target)
  if (!destination) return unavailable('Aucune destination disponible.')
  const followers = playerOptions(context, true)
  for (const { id } of followers) context.book.rivalMoves[id] = destination.id
  recordPilotJourney(context.book, '1039', {
    from: context.city,
    target: destination.id,
    followers: followers.length,
  })
  context.travel(destination.point)
  return done(
    `Accompagnement · ${destination.name}${followers.length ? ` avec ${followers.map(({ name }) => name).join(', ')}` : ''}.`,
  )
}

function inventory(context: SpellContext) {
  const pool = context.book.rivals[context.target] ?? []
  const id = context.copy.id
  const visible =
    id === '1001'
      ? pool.filter((copy) => !isRivalImposed(copy))
      : id === '1002'
        ? pool.filter(isRivalImposed)
        : pool
  return done(`Classeur · ${showCopies(visible)}.`)
}

function drift({ book, travel }: SpellContext) {
  const next = randomFrom(cities.filter(({ id }) => !book.visited.includes(id)))
  if (!next) return done('Toutes les villes ont été visitées. Dérive est détruit.')
  travel(next.point)
  return done(`Nouvelle ville · ${next.name}.`)
}

function collision({ book, travel }: SpellContext) {
  const person = randomFrom(
    participants.filter(({ id }) => !book.met.includes(id) && cityFor(book, id)),
  )
  const city = person && cityFor(book, person.id)
  if (!person || !city) return done('Il ne reste aucun joueur inconnu. Collision est détruit.')
  travel(city.point)
  return done(meet(book, person.id))
}

function list(context: SpellContext) {
  const { book, target } = context
  const holders = Object.values(book.rivals).filter((copies) =>
    copies.some(({ id }) => id === target),
  ).length
  const you = owned(book).some(({ id }) => id === target)
  return done(
    `${titleOf(target)} · ${count(book, target)} exemplaire(s), ${holders + Number(you)} détenteur(s) dans cette partie.`,
  )
}

const handlers: Record<string, Spell> = {
  '1001': inventory,
  '1002': inventory,
  '1015': inventory,
  '1003': ({ book }) => {
    book.hex = undefined
    return done('Mur défensif bloque le sort adverse.')
  },
  '1004': ({ book }) => done(resolveAttack(book, true)),
  '1019': ({ book }) => {
    book.hex = undefined
    return done('Pont-levis bloque Retour au départ.')
  },
  '1005': moveToSelected,
  '1009': moveToSelected,
  '1039': groupMove,
  '1006': destroyOrSteal,
  '1007': destroyOrSteal,
  '1021': destroyOrSteal,
  '1028': destroyOrSteal,
  '1029': destroyOrSteal,
  '1008': trade,
  '1010': transform,
  '1011': mimic,
  '1020': fake,
  '1012': (context) => done(defaultMove(context, '1012')),
  '1013': (context) => done(defaultMove(context, '1013')),
  '1014': (context) => done(defaultMove(context, '1014')),
  '1016': drift,
  '1017': collision,
  '1018': levy,
  '1022': corruption,
  '1023': compromise,
  '1024': dispel,
  '1032': lottery,
  '1034': purify,
  '1037': recycle,
  '1025': ({ book }) => {
    book.guards.curtain = true
    return done('Rideau occultant est actif pour un blocage.')
  },
  '1026': ({ book }) => {
    if (!book.guards.holy) book.guards.holy = 10
    return done(`Eau bénite · ${book.guards.holy} protections, cumul impossible.`)
  },
  '1027': ({ book, target }) => {
    if (!book.tracked.includes(target)) book.tracked.push(target)
    return done(`Pistage actif · ${cityFor(book, target)?.name}.`)
  },
  '1030': (context) =>
    done(revealPlace(context) ?? 'L’emplacement de cet objet n’est pas repéré dans l’atlas.'),
  '1031': ({ target }) => done(cardsByNumber.get(target)?.effect ?? ''),
  '1033': ({ book, target }) => {
    if (!book.watched.includes(target)) book.watched.push(target)
    return done(
      `Surveillance active · ${showCopies((book.rivals[target] ?? []).filter(isRivalImposed))}.`,
    )
  },
  '1035': ({ book, target }) => {
    const page = Number(target)
    if (!book.fortresses.includes(page)) book.fortresses.push(page)
    for (const { key } of book.specified.filter(({ id }) => cardPage(id) === page)) {
      if (!book.protectedKeys.includes(key)) book.protectedKeys.push(key)
    }
    return done(`Forteresse protège les cartes déjà présentes sur la page ${page}.`)
  },
  '1036': ({ book }) => {
    book.guards.eye = true
    return done('Œil de Dieu affiche les stocks et les notices des cartes 001–099.')
  },
  '1038': list,
  '1040': ({ book, target, now }) => {
    book.contact = { rival: target, until: now + 180_000 }
    return done('Canal ouvert pendant trois minutes.')
  },
}

function applySpell(context: SpellContext) {
  const { book, copy } = context
  const selected = handlers[copy.id]
  if (!selected) return 'Ce sort attend une situation jouable compatible.'
  const blocked = faithStopsSpell(book, copy.id)
  const result = blocked
    ? done('Le Bouclier de la foi annule le déplacement dans son rayon.')
    : selected(context)
  if (result.keep) return result.message
  removeCopy(book, copy.key)
  if (['1006', '1007', '1018', '1021', '1022', '1023', '1028', '1029'].includes(copy.id)) {
    const field = book.field
    field.fields.mefaits = String(Number(field.fields.mefaits ?? 0) + 1)
  }
  if (result.replacement) {
    const { key, id, original, corrupt } = result.replacement
    book.free.push({ key, id, original, corrupt })
  }
  return result.message
}

export function cast(context: SpellContext) {
  if (
    !canCast({ ...context, now: Date.now() }) ||
    !context.book.free.some(({ key }) => key === context.copy.key)
  )
    return 'La cible ou le déclencheur manque.'
  return presentSpell(context, applySpell)
}

export function resolveEquipmentSpell(context: SpellContext) {
  return presentSpell(context, applyEquipmentSpell, true)
}

function applyEquipmentSpell(context: SpellContext) {
  const { book, copy } = context
  const resolve = handlers[copy.id]
  if (!resolve) return 'Le coup ne déclenche aucun sort.'
  const selected = randomFrom(secondaryOptions(context))
  const result = resolve({ ...context, detail: selected?.id ?? '' })
  if (result.replacement) {
    book.pending.push({ ...result.replacement, expires: context.now + 60_000 })
  }
  return `${titleOf(copy.id)} · ${result.message}`
}
