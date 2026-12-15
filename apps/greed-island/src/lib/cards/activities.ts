import {
  allocate,
  belowLimit,
  changeBalance,
  convert,
  count,
  owned,
  removeCopy,
  type Book,
} from './book'
import { cardsByNumber, catalogue, spells, titleOf } from './catalogue'
import { gameTime, moment } from './effects/state'
import { participants } from './locations'
import { recordStory } from '../mainStory'
import { recordQuestPrize } from './quests/progress'

export const packPrice = 10_000
export const galgaidaPrice = 30_000
export const villageGift = 80_000
export const passagePrice = 10_000
const mealTime = 30 * 60_000

export function randomFrom<T>(options: readonly T[]): T | undefined {
  return options[Math.floor(Math.random() * options.length)]
}

export function reward(book: Book, id: string, now: number) {
  return convert(book, id, now)
    ? `${id} · ${titleOf(id)}. Range la carte dans les 60 secondes.`
    : 'Conversion impossible. Vérifie le plafond et les cartes en main.'
}

export function buyPack(book: Book, now: number) {
  if (book.jenny < packPrice) return 'Il faut 10 000 J pour acheter un paquet.'
  if (book.pending.length > 42) return 'Range les cartes déjà en main avant d’ouvrir un paquet.'
  const selected = drawSpellPack(book)
  if (!selected) return 'Les stocks de sorts sont insuffisants.'
  if (!changeBalance(book, -packPrice))
    return 'Les poches libres ne peuvent pas recevoir la monnaie rendue.'
  for (const id of selected) convert(book, id, now)
  recordStory(book, 'pack')
  return `Paquet ouvert · ${selected.map(titleOf).join(', ')}.`
}

export function drawSpellPack(book: Book) {
  const selected: string[] = []
  while (selected.length < 3) {
    const next = randomFrom(
      spells.filter(
        ({ id, limit }) => count(book, id) + selected.filter((item) => item === id).length < limit,
      ),
    )
    if (!next) return
    selected.push(next.id)
  }
  return selected
}

export function exchangeSpells(book: Book, now: number) {
  const set = spells.map(({ id }) => book.free.find((copy) => copy.id === id))
  if (set.some((copy) => !copy))
    return 'Il faut un exemplaire de chacun des 40 sorts dans le livre.'
  const id = belowLimit(book, '017') ? '017' : '102'
  if (!convert(book, id, now))
    return 'Le comptoir ne peut pas convertir la récompense pour le moment.'
  for (const copy of set) if (copy) removeCopy(book, copy.key)
  return `Les 40 sorts ont été échangés contre ${titleOf(id)}.`
}

export function redeemVoucher(book: Book, now: number) {
  const voucher = book.free.find(({ id }) => id === '102')
  if (!voucher) return 'Il faut un bon 102 dans les poches libres.'
  if (!convert(book, '017', now)) return 'Le Souffle de l’Archange est indisponible.'
  removeCopy(book, voucher.key)
  return rewardText('017')
}

function rewardText(id: string) {
  return `${id} · ${titleOf(id)}. Range la carte dans les 60 secondes.`
}

export function settleVouchers(book: Book) {
  let converted = 0
  for (const voucher of book.free) {
    if (voucher.id !== '102' || voucher.original === '1020') continue
    if (!belowLimit(book, '017')) break
    voucher.id = '017'
    voucher.original = undefined
    converted++
  }
  return converted ? `${converted} bon(s) deviennent Souffle de l’Archange.` : ''
}

export function tradePasses(book: Book, now: number, prize: '027' | '066' = '027') {
  const potion = book.free.find(({ id, original }) => id === '064' && original !== '1020')
  if (!potion) return 'J’échange un laissez-passer contre un philtre 064 rangé dans ton classeur.'
  if (!convert(book, prize, now)) return 'La carte de Kazsule ne peut pas être convertie.'
  removeCopy(book, potion.key)
  return rewardText(prize)
}

export function sellGalgaida(book: Book) {
  const galgaida = book.free.find(({ id }) => id === '1217')
  if (!galgaida) return 'Range un Galgaida dans le classeur pour le vendre.'
  if (!changeBalance(book, galgaidaPrice, -1))
    return 'Libère des poches pour recevoir les trois billets.'
  removeCopy(book, galgaida.key)
  recordStory(book, 'sale')
  return 'Galgaida vendu · +30 000 J.'
}

export function beginMeal(book: Book, now: number) {
  book.meal = { remaining: 3, end: now + mealTime }
  return 'Le plat de Galgaida est servi. Termine-le dans les 30 minutes.'
}

export function takeBite(book: Book, now: number) {
  const meal = book.meal
  if (!meal || meal.end <= now) return 'Le délai du restaurant est écoulé.'
  delete book.field.conditions.voix
  if (meal.remaining > 1) {
    meal.remaining--
    return `Encore ${meal.remaining} portion${meal.remaining > 1 ? 's' : ''}.`
  }
  book.meal = undefined
  return reward(book, '1217', now)
}

export function helpVillage(book: Book) {
  if (book.flags.includes('aide-village')) return 'Le village a déjà reçu ton don.'
  if (book.jenny < villageGift) return 'Il faut 80 000 J à offrir avec tes vêtements.'
  if (!changeBalance(book, -villageGift))
    return 'Les poches libres ne peuvent pas recevoir la monnaie rendue.'
  book.flags.push('aide-village')
  return 'Les villageois acceptent ton aide. Quitte le hameau, puis reviens les voir.'
}

export function cureVillage(book: Book, now: number) {
  if (book.flags.includes('alexandrite')) {
    if (
      book.material.some(({ id, expired }) => id === '075' && expired) &&
      count(book, '075') === 0
    ) {
      return reward(book, '075', now)
    }
    return 'Les villageois ont déjà confié leur bague.'
  }
  if (!book.flags.includes('retour-village')) return 'Les villageois attendent encore ton retour.'
  const villagers = book.free.find(({ id }) => id === '163')
  if (!villagers || !book.equipped.includes('084'))
    return 'Range les villageois malades et équipe le Collier du Paladin.'
  if (!belowLimit(book, '263')) return 'Le plafond des villageois guéris est atteint.'
  if (!convert(book, '075', now)) return 'La bague ne peut pas se convertir pour le moment.'
  villagers.id = '263'
  book.flags.push('alexandrite')
  return `Le collier dissipe la malédiction · 163 → 263. ${rewardText('075')}`
}

export function buyPassage(book: Book, now: number) {
  if (book.jenny < passagePrice)
    return 'Il faut 10 000 J au responsable du port dans cette expédition.'
  if (!belowLimit(book, '266') || book.pending.length >= 45)
    return 'Le billet ne peut pas se convertir pour le moment.'
  if (!changeBalance(book, -passagePrice))
    return 'Les poches libres ne peuvent pas recevoir la monnaie rendue.'
  convert(book, '266', now)
  return rewardText('266')
}

export function rollDice(book: Book) {
  if (!book.material.some(({ id, expired }) => id === '025' && !expired)) {
    return 'Matérialise d’abord le Dé du risque avec Gain.'
  }
  if (book.luck) return 'Le prochain jeu de hasard doit d’abord résoudre le résultat précédent.'
  book.luck = Math.random() < 1 / 20 ? 'skull' : 'star'
  if (book.luck === 'star') {
    book.streak++
    return 'Étoile · grande chance sur le prochain jeu de hasard.'
  }
  const lost = Math.min(book.jenny, book.streak * 50)
  changeBalance(book, -lost)
  book.streak = 0
  return `Crâne · la malchance efface la série${lost ? ` et coûte ${lost} J` : ''}.`
}

const slotSeries = 'dorias:victoires-au-dé'
const slotBroken = 'dorias:machine-hors-service'

export type SlotMachine = 'mixed' | 'rainbow' | 'helmet' | 'dice'

function machineField(field: string, machine: SlotMachine) {
  return machine === 'mixed' ? field : `${field}:${machine}`
}

export function slotsBroken(book: Book, machine: SlotMachine = 'mixed') {
  return book.field.fields[machineField(slotBroken, machine)] === 'Oui'
}

export function changeSlotMachine(book: Book, machine: SlotMachine = 'mixed') {
  delete book.field.fields[machineField(slotBroken, machine)]
  delete book.field.fields[machineField(slotSeries, machine)]
  return 'Tu changes de machine.'
}

function trackSlotWins(book: Book, machine: SlotMachine, wonByDie: boolean) {
  const series = machineField(slotSeries, machine)
  const wins = wonByDie ? Number(book.field.fields[series] ?? 0) + 1 : 0
  book.field.fields[series] = String(wins)
  if (wins < 5) return ''
  book.field.fields[machineField(slotBroken, machine)] = 'Oui'
  return ' Au cinquième gain consécutif au dé, la machine éclate.'
}

const slotPrizes: Record<SlotMachine, string[]> = {
  mixed: ['027', '064', '066'],
  rainbow: ['079'],
  helmet: ['090'],
  dice: ['025'],
}

export function playSlots(book: Book, now: number, machine: SlotMachine = 'mixed') {
  if (book.outside) return ''
  if (slotsBroken(book, machine)) return 'Cette machine est hors service.'
  if (book.jenny < 50) return 'Une partie coûte 50 J.'
  if (book.pending.length >= 45) return 'Range les cartes en main avant de jouer.'
  if (!changeBalance(book, -50))
    return 'Les poches libres ne peuvent pas recevoir la monnaie rendue.'
  const wonByDie = book.luck === 'star'
  const won = wonByDie || (book.luck !== 'skull' && Math.random() < 1 / 10_000)
  book.luck = undefined
  const aftermath = trackSlotWins(book, machine, wonByDie)
  if (!won) return 'La machine s’arrête sans trois 7.'
  const awardPrize = () => {
    const next = randomFrom(slotPrizes[machine].filter((id) => belowLimit(book, id)))
    if (!next || !convert(book, next, now))
      return `7 · 7 · 7. Les prix sont au plafond.${aftermath}`
    if (next === '079')
      recordQuestPrize(book, next, { kind: 'slots', key: book.pending.at(-1)!.key })
    return `7 · 7 · 7. ${rewardText(next)}${aftermath}`
  }
  return awardPrize()
}

const lockedPrizes = new Set(['000', '002', '017', '075', '084', '102', '110', '163', '263', '266'])
const luckyRanks = ['A', 'S', 'SS']

export function lotteryResult(book: Book) {
  const roll = book.luck
  book.luck = undefined
  const allowed = catalogue.filter(
    ({ id, category }) =>
      (category === 'specified' || category === 'free') &&
      !lockedPrizes.has(id) &&
      belowLimit(book, id),
  )
  if (roll === 'skull') return belowLimit(book, '21449') ? '21449' : undefined
  const eligible =
    roll === 'star'
      ? allowed.filter(({ id, rank }) => id === '076' || luckyRanks.includes(rank))
      : allowed
  return randomFrom(eligible)?.id
}

type Participant = (typeof participants)[number]

export function seedRivalInventory(book: Book, { id, inventory }: Participant) {
  if (Object.hasOwn(book.rivals, id)) return
  book.rivals[id] = []
  for (const card of inventory) {
    if (belowLimit(book, card)) book.rivals[id].push(allocate(book, card))
  }
}

export function meet(book: Book, id: string) {
  const participant = participants.find((person) => person.id === id)
  if (!participant) return ''
  if (book.met.includes(id)) return `${participant.name} figure déjà dans le registre.`
  book.met.push(id)
  seedRivalInventory(book, participant)
  const label = `${participant.name} est maintenant dans ton registre de rencontres.`
  moment(
    book.field,
    { date: gameTime(book.field, Date.now()), city: participant.city, label },
    book.equipped.includes('090'),
  )
  return label
}

export function claimRuler(book: Book, now: number) {
  if (
    book.flags.includes('souverain') ||
    [...owned(book), ...book.pending].some(
      ({ id, original }) => id === '000' && original !== '1020',
    ) ||
    book.material.some(({ id, expired }) => id === '000' && !expired)
  )
    return 'La Bénédiction du souverain a déjà été remise.'
  if (!owned(book).some(({ id, original }) => id === '110' && original !== '1020')) {
    return 'Le quiz et l’invitation du souverain donnent accès à la dernière carte.'
  }
  if (!convert(book, '000', now)) return 'La Bénédiction ne peut pas être convertie.'
  return rewardText('000')
}

export function usableObject(book: Book, id: string) {
  return (
    book.material.some((item) => item.id === id && !item.expired && !item.used) &&
    cardsByNumber.has(id)
  )
}
