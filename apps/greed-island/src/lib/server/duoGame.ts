import { randomInt, randomUUID } from 'node:crypto'
import { beginMeal, galgaidaPrice, packPrice, sellGalgaida, takeBite } from '../cards/activities'
import {
  belowLimit,
  changeBalance,
  convert,
  createBook,
  expire,
  freeCapacity,
  removeCopy,
  putCopy,
  storageTime,
  type Book,
} from '../cards/book'
import { titleOf } from '../cards/catalogue'
import {
  duoNames,
  duoPresence,
  duoRange,
  duoSpellPack,
  duoStops,
  type DuoAttack,
  type DuoEvent,
  type DuoOffer,
  type DuoSlot,
  type DuoStop,
  type DuoView,
} from '../cards/duo'
import { distance, walkable, type Point } from '../terrain'

export type DuoPlayer = {
  key: string
  entry: string
  receipts: { id: string; message?: string }[]
  name: string
  book: Book
  position: Point
  heading: number
  movedAt: number
  seen: number
  milestone: number
  fork: boolean
}

export type DuoGame = {
  players: DuoPlayer[]
  serial: number
  nextEvent: number
  log: DuoEvent[]
  offer?: DuoOffer
  attack?: DuoAttack
}

const storeRadius = 4
const defenseTime = 15_000
const offerTime = 75_000
const stops: DuoStop[] = ['shiso', 'antokiba', 'counter', 'masadora']

export function newDuo(): DuoGame {
  return { players: [], serial: 0, nextEvent: 0, log: [] }
}

export function addDuoPlayer(
  game: DuoGame,
  name: string,
  { entry, now }: { entry: string; now: number },
) {
  const player: DuoPlayer = {
    key: randomUUID(),
    entry,
    receipts: [],
    name,
    book: createBook(),
    position: { ...duoStops.shiso },
    heading: 0,
    movedAt: now,
    seen: now,
    milestone: 0,
    fork: false,
  }
  game.players.push(player)
  record(game, `${name} entre à Shiso.`)
  return player
}

function record(game: DuoGame, text: string) {
  game.log = [...game.log.slice(-19), { id: ++game.nextEvent, text }]
}

function stopAt(player: DuoPlayer) {
  let closest: DuoStop | undefined
  let range = storeRadius
  for (const stop of stops) {
    const gap = distance(player.position, duoStops[stop])
    if (gap > range) continue
    closest = stop
    range = gap
  }
  return closest
}

function peerInRange(first: DuoPlayer, second: DuoPlayer | undefined, now: number) {
  return Boolean(
    second &&
    now - second.seen < duoPresence &&
    distance(first.position, second.position) <= duoRange,
  )
}

export function duoView(
  game: DuoGame,
  code: string,
  { slot, now }: { slot: DuoSlot; now: number },
): DuoView {
  const self = game.players[slot]
  const peer = game.players[1 - slot]
  return {
    code,
    slot,
    name: self.name,
    position: self.position,
    book: self.book,
    milestone: self.milestone,
    stop: stopAt(self),
    peer: peer && {
      name: peer.name,
      position: peer.position,
      heading: peer.heading,
      online: now - peer.seen < duoPresence,
      milestone: peer.milestone,
    },
    nearby: peerInRange(self, peer, now),
    offer: game.offer,
    attack: game.attack,
    log: game.log,
    now,
  }
}

function updatePosition(
  game: DuoGame,
  player: DuoPlayer,
  { input, heading, now }: { input: unknown; heading: unknown; now: number },
) {
  if (!input || typeof input !== 'object') return
  const { x, y } = input as Partial<Point>
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y))
    return
  const position = { x, y }
  const elapsed = Math.max(0, Math.min(5_000, now - player.movedAt))
  const gap = distance(player.position, position)
  if (gap < 0.015 || gap > 2 + elapsed * 0.011 || !walkable(position, false)) return
  const recordMovement = () => {
    player.position = position
    player.movedAt = now
    if (typeof heading === 'number' && Number.isFinite(heading)) player.heading = heading
    const stop = stopAt(player)
    if ((stop === 'antokiba' || stop === 'counter') && player.milestone === 0) {
      player.milestone = 1
      record(game, `${player.name} arrive à Antokiba.`)
    } else if (stop === 'masadora' && player.milestone === 1) {
      player.milestone = 2
      record(game, `${player.name} arrive à Masadora.`)
    }
  }
  recordMovement()
}

function moveStolenCard(
  game: DuoGame,
  attacker: DuoPlayer,
  { target, now }: { target: DuoPlayer; now: number },
) {
  const eligible = target.book.free.filter(({ key }) => !target.book.protectedKeys.includes(key))
  if (!eligible.length || attacker.book.pending.length >= freeCapacity) {
    record(game, 'Vol à la tire se dissipe. Aucune carte ne peut être emportée.')
    return
  }
  const copy = eligible[randomInt(eligible.length)]
  removeCopy(target.book, copy.key)
  attacker.book.pending.push({ ...copy, expires: now + storageTime })
  record(
    game,
    `${attacker.name} vole une carte dans les poches libres de ${target.name}. La carte doit être rangée dans les 60 secondes.`,
  )
}

export function advanceDuo(game: DuoGame, now: number) {
  if (game.offer && game.offer.due <= now) {
    game.offer = undefined
    record(game, 'La proposition de troc a expiré.')
  }
  for (const player of game.players) {
    const message = expire(player.book, now)
    if (message) record(game, `${player.name} · ${message}`)
  }
  if (game.attack && game.attack.due <= now) {
    const attack = game.attack
    game.attack = undefined
    moveStolenCard(game, game.players[attack.from], { target: game.players[1 - attack.from], now })
  }
}

function ownFree(book: Book, key: unknown) {
  return typeof key === 'number' && Number.isSafeInteger(key)
    ? book.free.find((item) => item.key === key)
    : undefined
}

function localAction(
  game: DuoGame,
  player: DuoPlayer,
  { action, now }: { action: string; now: number },
) {
  const stop = stopAt(player)
  const book = player.book
  const eat = () => {
    if ((action === 'meal' || action === 'bite') && stop === 'antokiba') {
      if (action === 'meal')
        return book.meal && now < book.meal.end ? 'Le plat est déjà servi.' : beginMeal(book, now)
      book.serial = game.serial
      const message = takeBite(book, now)
      game.serial = book.serial
      return message
    }
  }
  const counter = () => {
    if (action === 'fork' && stop === 'counter') {
      if (player.fork) return 'Tu as déjà converti une fourchette au comptoir.'
      book.serial = game.serial
      if (!convert(book, '21983', now)) return 'Range les cartes déjà en main.'
      game.serial = book.serial
      player.fork = true
      return 'Fourchette convertie · range-la dans les 60 secondes.'
    }
    if (action === 'sell' && stop === 'counter') return sellGalgaida(book)
  }
  const openPack = () => {
    if (action === 'pack' && stop === 'masadora' && player.milestone === 2) {
      if (book.jenny < packPrice)
        return `Il faut ${packPrice.toLocaleString('fr-FR')} J. Un Galgaida se revend ${galgaidaPrice.toLocaleString('fr-FR')} J au comptoir.`
      if (
        book.pending.length > freeCapacity - duoSpellPack.length ||
        duoSpellPack.some((id) => !belowLimit(book, id))
      )
        return 'Le paquet ne peut pas être ouvert. Vérifie les cartes en main et leurs plafonds.'
      if (!changeBalance(book, -packPrice)) return 'La monnaie ne tient pas dans les poches libres.'
      book.serial = game.serial
      for (const id of duoSpellPack) convert(book, id, now)
      game.serial = book.serial
      return 'Paquet de l’expédition ouvert. Range les trois sorts dans les 60 secondes.'
    }
    return stop
      ? `Cette action est indisponible à ${duoNames[stop]}.`
      : 'Rejoins le lieu indiqué sur la route.'
  }
  return eat() ?? counter() ?? openPack()
}

function trade(
  game: DuoGame,
  slot: DuoSlot,
  {
    payload,
    player,
    peer,
    now,
  }: { payload: Record<string, unknown>; player: DuoPlayer; peer: DuoPlayer; now: number },
) {
  const { action, offer, card } = payload
  const offerTrade = () => {
    if (player.milestone < 1 || peer.milestone < 1) return 'Rejoignez d’abord Antokiba.'
    if (game.offer) return 'Un troc est déjà en cours.'
    const copy = ownFree(player.book, card)
    if (!copy) return 'Choisis un exemplaire dans tes poches libres.'
    game.offer = {
      id: randomUUID(),
      from: slot,
      give: { key: copy.key, id: copy.id },
      due: now + offerTime,
    }
    return `Tu proposes ${titleOf(copy.id)}.`
  }
  if (action === 'offer') return offerTrade()
  const current = game.offer
  if (!current || current.id !== offer) return 'La proposition est terminée.'
  if (action === 'decline') {
    game.offer = undefined
    return 'Troc annulé.'
  }
  if (action === 'reply' && current.from !== slot && !current.back) {
    const copy = ownFree(player.book, card)
    if (!copy) return 'Choisis un exemplaire dans tes poches libres.'
    current.back = { key: copy.key, id: copy.id }
    return `Tu proposes ${titleOf(copy.id)} en retour.`
  }
  const confirmTrade = () => {
    if (action !== 'accept' || current.from !== slot || !current.back)
      return 'L’autre joueur doit d’abord valider sa carte.'
    const give = ownFree(player.book, current.give.key)
    const back = ownFree(peer.book, current.back.key)
    if (!give || !back) {
      game.offer = undefined
      return 'Une des cartes n’est plus dans le classeur. Recommence le troc.'
    }
    removeCopy(player.book, give.key)
    removeCopy(peer.book, back.key)
    player.book.free.push(back)
    peer.book.free.push(give)
    game.offer = undefined
    record(
      game,
      `${player.name} et ${peer.name} échangent ${titleOf(give.id)} contre ${titleOf(back.id)}.`,
    )
    return 'Troc conclu. Les deux exemplaires ont changé de classeur.'
  }
  return confirmTrade()
}

export function actOnDuo(
  game: DuoGame,
  slot: DuoSlot,
  { payload, now }: { payload: Record<string, unknown>; now: number },
) {
  advanceDuo(game, now)
  const player = game.players[slot]
  const peer = game.players[1 - slot]
  const book = player.book
  player.seen = now
  const { action, card, spell, attack } = payload
  updatePosition(game, player, { input: payload.position, heading: payload.heading, now })
  if (action === 'sync') return
  const storeCard = () => {
    if (action === 'store') {
      const pending = book.pending.find(({ key }) => key === card)
      if (!pending) return 'Cette carte n’est plus en main.'
      const { key, id, original } = pending
      if (!putCopy(book, original ? { key, id, original } : { key, id }, 'free'))
        return 'Tes poches libres sont pleines.'
      book.pending = book.pending.filter((copy) => copy.key !== key)
      return `${titleOf(id)} est dans le classeur.`
    }
  }
  const defend = () => {
    if (action === 'defend') {
      const ongoing = game.attack
      if (!ongoing || ongoing.id !== attack || ongoing.from === slot)
        return 'Il n’y a plus de vol à contrer.'
      if (spell !== '1003' && spell !== '1004') return 'Ce sort ne protège pas du vol.'
      const defense = book.free.find(({ id }) => id === spell)
      if (!defense) return 'Range d’abord ce sort dans ton classeur.'
      removeCopy(book, defense.key)
      game.attack = undefined
      record(
        game,
        `${player.name} lance ${titleOf(spell)} contre le Vol à la tire de ${peer.name}.`,
      )
      if (spell === '1004') moveStolenCard(game, player, { target: peer, now })
      return spell === '1003'
        ? 'Vol bloqué. Tes cartes restent dans le classeur.'
        : 'Vol renvoyé au lanceur.'
    }
  }
  const visitStop = () => {
    if (
      action === 'meal' ||
      action === 'bite' ||
      action === 'fork' ||
      action === 'sell' ||
      action === 'pack'
    )
      return localAction(game, player, { action, now })
  }
  const interact = () => {
    if (!peer || !peerInRange(player, peer, now)) return 'Approche-toi de l’autre joueur.'
    if (action === 'steal') {
      if (game.attack) return 'Un vol est déjà en cours.'
      const cast = book.free.find(({ id }) => id === '1006')
      if (!cast) return 'Il te faut Vol à la tire dans tes poches libres.'
      if (!peer.book.free.length) return 'La cible n’a aucune carte dans ses poches libres.'
      removeCopy(book, cast.key)
      game.attack = { id: randomUUID(), from: slot, due: now + defenseTime }
      record(game, `${player.name} lance Vol à la tire contre ${peer.name}.`)
      return 'Vol à la tire lancé. La cible a 15 secondes pour répondre.'
    }
    const negotiate = () => {
      if (action === 'offer' || action === 'reply' || action === 'accept' || action === 'decline')
        return trade(game, slot, { payload, player, peer, now })
      return 'Action inconnue.'
    }
    return negotiate()
  }
  return storeCard() ?? defend() ?? visitStop() ?? interact()
}
