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
  function rename(pin: Pin) {
    if (!pin.fields || !Object.hasOwn(pin.fields, old)) return pin
    const fields = { ...pin.fields }
    if (next) fields[next] = fields[old]
    delete fields[old]
    return { ...pin, fields }
  }
  return {
    columns,
    layers: plan.layers.map((layer) => ({ ...layer, pins: layer.pins.map(rename) })),
  }
}
