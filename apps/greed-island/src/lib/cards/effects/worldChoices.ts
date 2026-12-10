import type { Book } from '../book'
import type { ObjectContext } from '../objects'
import type { Action } from './play'
import { effectsOf } from './registry'
import type { Placement } from './stage'
import type { FieldProp } from './state'

const field = 'choix-sur-le-terrain'

type ChoiceOrigin = {
  materialKey: number
  id: string
  option: number
  placement: Placement
}

function choiceOrigin(book: Book): ChoiceOrigin | undefined {
  try {
    const value = JSON.parse(book.field.fields[field] ?? 'null') as ChoiceOrigin | null
    if (
      value &&
      Number.isFinite(value.placement?.point?.x) &&
      Number.isFinite(value.placement?.point?.y)
    )
      return value
  } catch {
    /* Older saves do not have a pending choice. */
  }
}

export function spatialOptions(effect: Action | undefined) {
  const values = effect?.fields?.[0]?.options
  return effect?.fields?.length === 1 && values?.length && values.length <= 9 ? values : undefined
}

export function openWorldChoice(context: ObjectContext, option: number) {
  const placement = context.stage?.locate()
  if (!placement) return 'Choisis une valeur depuis les actions de terrain.'
  const { book, material } = context
  if (choiceOrigin(book)?.materialKey === material.key) {
    closeWorldChoice(book)
    return 'Choix refermé.'
  }
  book.field.fields[field] = JSON.stringify({
    materialKey: material.key,
    placement,
    id: material.id,
    option,
  })
  return 'Choisis sur l’un des repères apparus dans le décor.'
}

export function closeWorldChoice(book: Book) {
  delete book.field.fields[field]
}

export function choiceArtifacts(book: Book, sector?: string): FieldProp[] {
  const origin = choiceOrigin(book)
  if (!origin || origin.placement.sector !== sector) return []
  if (!book.material.some(({ key, used }) => key === origin.materialKey && !used)) return []
  const options = spatialOptions(effectsOf(origin.id)[origin.option])
  if (!options) return []
  return options.map(({ value, label }, index) => {
    const angle = -Math.PI * 0.68 + (index * Math.PI * 1.37) / Math.max(1, options.length - 1)
    const point = {
      x: origin.placement.point.x + Math.cos(angle) * 1.42,
      y: origin.placement.point.y + Math.sin(angle) * 1.1,
    }
    return {
      point,
      placement: { ...origin.placement, point },
      materialKey: origin.materialKey,
      id: origin.id,
      key: -610 - index,
      form: 'choice',
      size: 0.55,
      name: label,
      inscription: label,
      choice: { option: origin.option, value },
    }
  })
}
