import type { Placement } from './effects/stage'
import { emitMaterial, equipmentStage, materialSnapshot } from './effects/materialPresentation'
import { presentSpell } from './effects/spellManifestations'
import { levy } from './spellAttacks'
import { belowLimit, convert, owned, removeCopy, type Material } from './book'
import { cardsByNumber, titleOf } from './catalogue'
import { randomFrom, rollDice } from './activities'
import { resource } from './effects/state'
import { rankNumber } from './spellAttacks'
import type { SpellContext } from './spellContext'

const wearable = new Set(['084', '085', '086', '087', '089', '090', '095'])
const usable = new Set(['003', '017', '025', '086', '089', '096'])

export const isWearable = (id: string) => wearable.has(id)
export const isUsable = (id: string) => usable.has(id)
export type ObjectContext = Omit<SpellContext, 'copy'> & { material: Material; heal: () => boolean }

export function equipObject(context: ObjectContext) {
  const { book, material } = context
  if (!isWearable(material.id) || material.used) return 'Cet objet ne peut pas être équipé.'
  if (book.equipped.includes(material.id)) {
    book.equipped = book.equipped.filter((id) => id !== material.id)
    return `${titleOf(material.id)} retiré.`
  }
  book.equipped.push(material.id)
  emitMaterial(context, { phase: 'equip', action: titleOf(material.id) })
  return `${titleOf(material.id)} équipé.`
}

function heal(context: ObjectContext) {
  const fields = context.book.field.fields
  const injured = fields.santé === 'Anomalie' || fields.santé === 'K.-O.'
  if (!context.heal() && !injured) return 'Le Souffle de l’Archange exige une personne blessée.'
  fields.santé = 'Rétablie'
  context.material.used = true
  return 'L’Archange apparaît et son souffle rétablit toute ta santé.'
}

function arrows(context: ObjectContext) {
  const { book, material } = context
  const used = material.uses ?? 0
  if (!book.equipped.includes('086') || used >= 10)
    return 'Il faut équiper l’arc et disposer d’une flèche.'
  return presentSpell(
    { ...context, stage: equipmentStage(context), copy: { ...material, id: '1014' } },
    ({ leave }) => {
      material.uses = used + 1
      leave()
      return `Sortie · ${9 - used} flèche(s) restante(s).`
    },
    true,
  )
}

function toll(context: ObjectContext) {
  const { book, material } = context
  const cost = randomFrom(book.specified)
  if (!book.equipped.includes('089') || !cost)
    return 'Équipe le gantelet et garde au moins une carte en poche imposée.'
  return presentSpell(
    { ...context, stage: equipmentStage(context), copy: { ...material, id: '1018' } },
    (spell) => {
      removeCopy(book, cost.key)
      const result = levy(spell)
      return `${titleOf(cost.id)} sacrifiée. ${result.message}`
    },
    true,
  )
}

function feedSnake(context: ObjectContext) {
  const { book, target, now } = context
  const feed = owned(book).find(({ key }) => key === Number(target))
  if (!feed || rankNumber(feed.id) < 5) return 'Choisis une carte de rang C ou supérieur.'
  if (!convert(book, '1015', now))
    return 'Le serpent ne peut pas produire Clairvoyance pour le moment.'
  removeCopy(book, feed.key)
  if (context.stage) book.pending.at(-1)!.placement = context.stage.locate(2.65)
  return `Le serpent avale ${titleOf(feed.id)} et recrache Clairvoyance.`
}

function drawWater({ book, material, now }: ObjectContext) {
  const since = material.started ?? now
  const offset = material.startedOffset ?? book.field.offset
  const elapsed = now - since + book.field.offset - offset
  const available = Math.floor(elapsed / 60_000) - (material.uses ?? 0)
  if (available < 1) return 'La cruche produit un litre par minute depuis sa matérialisation.'
  material.uses = (material.uses ?? 0) + available
  resource(book.field, 'water', available)
  return `La cruche a fourni ${available} L d’eau.`
}

const objectEffects: Record<string, (context: ObjectContext) => string> = {
  '003': drawWater,
  '017': heal,
  '025': ({ book }) => rollDice(book),
  '086': arrows,
  '089': toll,
  '096': feedSnake,
}

const objectCues: Record<
  string,
  (context: ObjectContext, message: string) => 'dice' | 'angel' | undefined
> = {
  '017': ({ material }) => (material.used ? 'angel' : undefined),
  '025': () => 'dice',
}

function useMaterialObject(context: ObjectContext) {
  const from = context.stage?.locate()
  const before = materialSnapshot(context)
  const message = objectEffects[context.material.id](context)
  if (before.state !== materialSnapshot(context).state)
    emitMaterial(
      context,
      { action: objectLabel(context.material.id) ?? '', result: message },
      { from, before: before.stock },
    )
  return message
}

export function useObject(context: ObjectContext) {
  const { material } = context
  if (material.used) return 'Cet exemplaire est épuisé.'
  if (material.id === '003' || material.id === '096') return useMaterialObject(context)
  const from = context.stage?.locate()
  const luck = context.book.luck
  const message = objectEffects[material.id]?.(context) ?? ''
  reportObjectCue(context, message, { from, luck })
  return message
}

function reportObjectCue(
  context: ObjectContext,
  message: string,
  previous: { from?: Placement; luck?: ObjectContext['book']['luck'] },
) {
  const cue = objectCues[context.material.id]?.(context, message)
  if (cue === 'dice' && (previous.luck || !context.book.luck)) return
  if (cue)
    context.stage?.emit(cue, context.material.id, {
      from: previous.from,
      variant: context.book.luck,
    })
}

export function dispelWithNecklace(context: SpellContext) {
  const { book, copy } = context
  if (!copy.original || !book.equipped.includes('084'))
    return 'Équipe le Collier du Paladin pour dissiper le sort.'
  const selected = book.free.find(({ key }) => key === copy.key)
  if (!selected || !belowLimit(book, copy.original))
    return 'Il faut une poche libre et une place sous le plafond de la carte d’origine.'
  return presentSpell(
    {
      ...context,
      stage: equipmentStage({ ...context, material: { ...copy, id: '084' }, heal: () => false }),
      copy: { key: -1, id: '1024' },
      target: 'self',
    },
    () => {
      const previous = copy.id
      selected.id = copy.original!
      selected.original = undefined
      selected.corrupt = undefined
      return `Le Collier dissipe ${titleOf(previous)}. ${titleOf(selected.id)} réapparaît.`
    },
    true,
  )
}

export function objectLabel(id: string) {
  const labels: Record<string, string> = {
    '003': 'Puiser l’eau',
    '017': 'Invoquer l’Archange',
    '025': 'Lancer le dé (19 étoiles, 1 crâne)',
    '086': 'Lancer Sortie avec une flèche',
    '089': 'Lancer Prélèvement',
    '096': 'Nourrir le serpent',
  }
  return labels[id] ?? cardsByNumber.get(id)?.name
}
