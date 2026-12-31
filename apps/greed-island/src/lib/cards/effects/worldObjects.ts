import { titleOf } from '../catalogue'
import type { ObjectContext } from '../objects'
import { materialForm } from './materialForm'
import type { Placement } from './stage'
import { setProp } from './play'
import type { FieldProp } from './state'

export function objectSubject(context: ObjectContext, key?: number): FieldProp | undefined {
  const { book, material } = context
  const suitable = (item: { key: number }) =>
    item.key !== material.key && (!key || item.key === key)
  const prop = book.field.props.findLast(suitable)
  const copy = book.material.findLast((item) => suitable(item) && !item.used && item.placement)
  if (prop)
    return {
      ...prop,
      source: prop.source ?? book.material.find((item) => item.key === prop.key)?.id,
    }
  if (!copy?.placement) return
  return {
    key: copy.key,
    id: copy.id,
    source: copy.id,
    form: materialForm(copy.id),
    name: titleOf(copy.id),
    size: 1,
    point: copy.placement.point,
    placement: copy.placement,
  }
}

export function projectObject(
  context: ObjectContext,
  flight: {
    range: number
    peak: number
    fall?: boolean
    form: string
    name: string
    size?: number
    source?: string
  },
) {
  const from = context.stage?.locate()
  const to = context.stage?.locate(flight.range)
  return setProp(context, flight.form, {
    name: flight.name,
    size: flight.size,
    source: flight.source,
    placement: to,
    motion:
      from && to
        ? {
            from: flight.fall ? to.point : from.point,
            at: Date.now(),
            height: flight.peak,
            duration: 720,
            fall: flight.fall,
          }
        : undefined,
  })
}

export function relocateSubject(subject: FieldProp, to: Placement) {
  return {
    ...subject,
    point: to.point,
    placement: to,
    motion: {
      from: subject.placement?.point ?? subject.point,
      at: Date.now(),
      height: 0.62,
      duration: 660,
    },
  }
}
