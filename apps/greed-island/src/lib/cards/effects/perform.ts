import { materialPlaces } from '../locations'
import type { ObjectContext } from '../objects'
import { emitMaterial, materialSnapshot } from './materialPresentation'
import type { Action } from './play'

const localOnly = new Set(['004', '006', '008', '009', '055', '056', '058', '061', '062', '063'])

export function needsLocal(id: string, effect: Action) {
  return localOnly.has(id) || (id === '059' && effect.label.startsWith('Étudier'))
}

const displayCards = new Set([
  '028',
  '032',
  '051',
  '055',
  '056',
  '058',
  '060',
  '062',
  '063',
  '064',
  '070',
  '072',
  '10388',
  '010',
  '011',
  '012',
  '016',
  '020',
  '023',
  '024',
  '031',
  '034',
  '059',
  '090',
  '093',
  '12354',
  '12458',
])

function showResult(context: ObjectContext, message: string, changed: boolean) {
  const { material, book, stage } = context
  if (!stage || !displayCards.has(material.id) || !message) return
  if (changed || ['016', '058', '090', '093', '12458'].includes(material.id)) {
    book.field.fields[`affiche:${material.key}`] = message
  }
}

function blocked(context: ObjectContext, effect: Action) {
  if (
    needsLocal(context.material.id, effect) &&
    materialPlaces[context.material.id] !== context.site
  )
    return 'Entre dans le lieu matérialisé pour utiliser le service.'
  if (
    context.book.field.fields[`repair:${context.material.key}`] === 'cassé' &&
    !['083', '072'].includes(context.material.id)
  )
    return 'L’objet est cassé. Dépose-le dans la Salle de réparation.'
  const input = [context.target, context.detail]
  if (
    effect.fields?.some(
      ({ options }, index) => options && !options.some(({ value }) => value === input[index]),
    )
  )
    return 'Choisis une valeur pour continuer.'
  return ''
}

function visualReading({ material, book }: ObjectContext, message: string) {
  if (!message) return false
  if (material.id === '090') return book.equipped.includes('090') && book.field.memories.length > 0
  return /^(Encyclopédie ·|Temps écoulé|Projection privée)/.test(message)
}

function runEffect(context: ObjectContext, effect: Action) {
  const { stage } = context
  if (!stage) return effect.run({ ...context, now: Date.now() })
  const previous = materialSnapshot(context)
  const from = stage.locate()
  const cueBefore = stage.revision?.()
  const message = effect.run({ ...context, now: Date.now() })
  const changed = previous.state !== materialSnapshot(context).state
  showResult(context, message, changed)
  if (cueBefore === stage.revision?.() && (changed || visualReading(context, message))) {
    emitMaterial(
      context,
      { action: effect.label, result: message, subject: context.target },
      {
        from,
        before: previous.stock,
      },
    )
  }
  return message
}

export function performEffect(context: ObjectContext, effect: Action) {
  if (context.material.used || context.book.outside) return ''
  return blocked(context, effect) || runEffect(context, effect)
}
