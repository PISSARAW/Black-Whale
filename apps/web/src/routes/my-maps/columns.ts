import { columnName, maxColumns } from './details'
import type { Plan, Pin } from './atlas'
export function changeColumn(plan: Plan, index: number, value: string | null): Partial<Plan> {
  const columns = [...(plan.columns ?? [])]
  if (index < 0 || index > columns.length) throw Error('index')
  const old = columns[index]
  const next = value === null ? null : columnName(value)

  if (columns.some((name, i) => name === next && i !== index)) throw Error('duplicate')
  if (next) columns[index] = next
  else columns.splice(index, 1)
  if (columns.length > maxColumns) throw Error('limit')
  if (!old || next === old) return { columns }
  return { columns, ...renameData(plan, old, next) }
}
function renameData(plan: Plan, old: string, next: string | null) {
  const formats = { ...plan.formats }
  if (next && formats[old]) formats[next] = formats[old]
  delete formats[old]
  function rename(pin: Pin) {
    if (!pin.fields || !Object.hasOwn(pin.fields, old)) return pin
    const fields = { ...pin.fields }
    if (next) fields[next] = fields[old]
    delete fields[old]
    return { ...pin, fields }
  }
  return {
    formats,
    layers: plan.layers.map((layer) => {
      const rule =
        layer.rule?.column === old
          ? next
            ? { ...layer.rule, column: next }
            : undefined
          : layer.rule
      return { ...layer, rule, pins: layer.pins.map(rename) }
    }),
  }
}
