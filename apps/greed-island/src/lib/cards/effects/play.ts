import type { Material } from '../book'
import type { ObjectContext } from '../objects'
import type { CardStage, Placement } from './stage'
import { settledJob } from './materialPresentation'
import {
  day,
  gameTime,
  moment,
  resource,
  type Condition,
  type Course,
  type FieldProp,
} from './state'

export type Entry = { label: string; value: string }
export type Input = { label: string; options?: Entry[]; hint?: string; multiline?: boolean }
export type Action = {
  label: string
  run: (context: ObjectContext) => string
  fields?: Input[]
}
export type Effects = Record<string, Action[]>

export const action = (label: string, run: Action['run'], fields?: Input[]): Action => ({
  label,
  run,
  fields,
})
export const options = (label: string, entries: string[]): Input => ({
  label,
  options: entries.map((value) => ({ label: value, value })),
})

export function time({ book, now }: ObjectContext) {
  return gameTime(book.field, now)
}

export function setCondition(context: ObjectContext, key: string, value: Condition) {
  context.book.field.conditions[key] = value
  return `${value.name} · ${value.value}`
}

export function writeField(context: ObjectContext, key: string, value: string) {
  context.book.field.fields[key] = value
}

export function recordMoment(context: ObjectContext, label: string) {
  const { book, city } = context
  moment(book.field, { date: time(context), label, city }, book.equipped.includes('090'))
  return label
}

export function spendUse(material: Material, available: number) {
  if ((material.uses ?? 0) >= available) return false
  material.uses = (material.uses ?? 0) + 1
  if (material.uses === available) material.used = true
  return true
}

export function queue(context: ObjectContext, job: Omit<Course, 'key' | 'due'>, duration: number) {
  const field = context.book.field
  if (field.jobs.some(({ key }) => key === context.material.key))
    return 'Une activité est déjà en cours avec cet objet.'
  field.jobs.push({ ...job, key: context.material.key, due: time(context) + duration })
  return `${job.label} · activité en cours.`
}

export function setProp(
  context: ObjectContext,
  form: string,
  data: {
    name: string
    size?: number
    key?: number
    placement?: Placement
    source?: string
    motion?: FieldProp['motion']
  },
) {
  const { book, material, position, site } = context
  const prop = {
    key: data.key ?? material.key,
    form,
    name: data.name,
    size: data.size ?? 1,
    point: { ...position },
    site,
    placement: data.placement ?? context.stage?.locate(),
    source: data.source,
    motion: data.motion,
  }
  book.field.fields[`dépot:${prop.key}`] = String(time(context))
  book.field.props = book.field.props.filter(({ key }) => key !== prop.key).concat(prop)
  return `${data.name} est en place.`
}

function beginBirthCycle(field: ObjectContext['book']['field'], job: Course) {
  field.fields.grossesse = job.value ?? 'En cours'
  field.jobs.push({
    key: job.key,
    due: job.due + 270 * day,
    label: 'Naissance · cycle simulé',
    event: 'enfant',
    value: job.value?.split(' · ')[1],
  })
}

const specialCourses: Record<string, (field: ObjectContext['book']['field'], job: Course) => void> =
  {
    delivery(field, { delivery }) {
      if (delivery)
        field.props = field.props.filter(({ key }) => key !== delivery.key).concat(delivery)
    },
    repair(field, job) {
      field.fields[`repair:${job.value}`] = 'prêt'
    },
    grossesse: beginBirthCycle,
    letter(field, job) {
      resource(field, 'letters', 1)
      field.fields[`courrier:${job.key}`] = field.fields[`affiche:${job.key}`] = job.value ?? ''
    },
  }

function settleCourse(field: ObjectContext['book']['field'], job: Course) {
  if (job.event.startsWith('stock:')) {
    resource(field, job.event.slice(6), job.amount ?? 1)
    return
  }
  if (Object.hasOwn(specialCourses, job.event)) return specialCourses[job.event](field, job)
  field.fields[job.event] = job.value ?? 'Acquis'
  if (job.event === 'enfant') delete field.fields.grossesse
}

export function settleField(book: ObjectContext['book'], now: number, stage?: CardStage) {
  const field = book.field
  const current = gameTime(field, now)
  const finished = field.jobs.filter(({ due }) => due <= current)
  if (finished.length) field.jobs = field.jobs.filter(({ due }) => due > current)
  for (const job of finished) {
    settleCourse(field, job)
    moment(field, { date: job.due, label: `${job.label} · terminé` }, book.equipped.includes('090'))
  }
  if (stage && finished.length) settledJob({ book, stage }, finished.at(-1)!)
  const elapsed = Object.entries(field.conditions).filter(
    ([, value]) => value.until && value.until <= current,
  )
  for (const [key, condition] of elapsed) {
    delete field.conditions[key]
    if (key === 'astral') field.fields.forme = 'Fantôme'
    moment(
      field,
      { date: current, label: `${condition.name} · échéance atteinte` },
      book.equipped.includes('090'),
    )
  }
  return finished.map(({ label }) => label).join(' · ')
}

export function waitInField(book: ObjectContext['book'], duration: number) {
  if (book.outside || !Number.isFinite(duration) || duration <= 0) return ''
  book.field.offset += duration
  const finished = settleField(book, Date.now())
  return finished ? `Activité terminée · ${finished}.` : 'Le temps de l’île a avancé.'
}
