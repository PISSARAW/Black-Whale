import type { Plan, Pin, Layer } from './atlas'
import { columnName } from './details'

export type Format = { kind: 'number' | 'date' | 'choice'; values?: string[] }
export type Rule = {
  column: string
  op: 'group' | 'is' | 'above' | 'below'
  value: string
  color: number
}
export type Formats = Record<string, Format>
export function choices(text: string) {
  const values = [
    ...new Set(
      text
        .split('|')
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ]
  if (!values.length || values.length > 32 || values.some((v) => v.length > 80))
    throw Error('choice')
  return values
}
function valid(value: string, format: Format) {
  if (!value) return true
  if (format.kind === 'choice') return !!format.values?.includes(value)
  if (format.kind === 'number') return value.trim() !== '' && Number.isFinite(Number(value))
  const date = new Date(value)
  return (
    /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}
export function formatsFor(plan: Plan, formats: Formats) {
  if (!formats || typeof formats !== 'object' || Array.isArray(formats)) throw Error('formats')
  const result: Formats = {}
  for (const [name, format] of Object.entries(formats)) {
    if (
      !plan.columns?.includes(columnName(name)) ||
      !['number', 'date', 'choice'].includes(format.kind)
    )
      throw Error('format')
    const checked: Format =
      format.kind === 'choice'
        ? { kind: format.kind, values: choices(format.values!.join('|')) }
        : { kind: format.kind }
    if (plan.layers.some((l) => l.pins.some((p) => !valid(p.fields?.[name] ?? '', checked))))
      throw Error('values')
    result[name] = checked
  }
  return result
}
function readRule(rule: Rule, total: number) {
  const { column, op, value, color } = rule
  if (
    !['group', 'is', 'above', 'below'].includes(op) ||
    typeof value !== 'string' ||
    value.length > 240
  )
    throw Error('rule')
  if (!Number.isInteger(color) || color < 0 || color >= total) throw Error('color')
  return { column: columnName(column), op, value, color }
}
export function validateData(plan: Plan, source: Plan, total: number) {
  if (source.formats !== undefined) plan.formats = formatsFor(plan, source.formats)
  plan.layers.forEach((layer, i) => {
    const rule = source.layers[i].rule
    if (!rule) return
    const checked = readRule(rule, total)
    if (!plan.columns?.includes(checked.column)) throw Error('column')
    layer.rule = checked
  })
  return plan
}
export function meets(rule: Rule, value: string) {
  if (!value) return false
  if (rule.op === 'group') return true
  if (rule.op === 'is') return value === rule.value
  const [a, b] = [value, rule.value].map((n) =>
    Number.isFinite(Number(n)) ? Number(n) : Date.parse(n),
  )
  return rule.op === 'above' ? a >= b : a <= b
}
export function conditionalColor(layer: Layer, pin: Pin, total: number) {
  const rule = layer.rule
  if (!rule) return
  const value = pin.fields?.[rule.column] ?? ''
  if (!meets(rule, value)) return layer.color
  if (rule.op !== 'group') return rule.color
  return [...value].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % total, 0)
}
export function ruleKey(rule: Rule, pin: Pin) {
  const value = pin.fields?.[rule.column] ?? ''
  return rule.op === 'group' ? value : meets(rule, value) ? 'yes' : 'no'
}
