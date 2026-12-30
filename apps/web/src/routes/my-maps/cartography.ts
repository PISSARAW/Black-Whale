import { ruleKey, type Rule } from './properties'
import { markerColor, statuses } from './narrative'
import { layerName, type Pin, type Layer } from './atlas'
import type { Editor } from './editor.svelte'

export type Mark = { pin: Pin; layer: number; index: number }
export type Group = { x: number; y: number; members: Mark[] }
export function cluster(points: Mark[], width: number) {
  const groups: Group[] = []
  // Distance is measured in screen pixels. Re-check the centroid after each
  // merge so markers on opposite sides of a grid line cannot overlap.
  const gap = ((width < 600 ? 44 : 40) * 1000) / Math.max(1, width)
  for (const mark of points) {
    const members = [mark]
    let { x, y } = mark.pin
    let index = groups.findIndex((g) => Math.hypot(g.x - x, g.y - y) < gap)
    while (index >= 0) {
      const [other] = groups.splice(index, 1)
      const n = members.length,
        m = other.members.length
      x = (x * n + other.x * m) / (n + m)
      y = (y * n + other.y * m) / (n + m)
      members.push(...other.members)
      index = groups.findIndex((g) => Math.hypot(g.x - x, g.y - y) < gap)
    }
    groups.push({ x, y, members })
  }
  const multiple = groups.filter((g) => g.members.length > 1)
  return { groups: multiple, hidden: new Set(multiple.flatMap((g) => g.members.map((m) => m.pin))) }
}
export function legend(layer: Layer, editor: Editor, fr: boolean) {
  const rows = new Map<string, { key: string; label: string; color: number; count: number }>()
  if (!layer.style) return []
  for (const pin of layer.pins) {
    const key = pin[layer.style]
    if (!key) continue
    const label =
      layer.style === 'status'
        ? statuses(fr)[pin.status!]
        : editor.catalogue.factions.find((f) => f.id === key)?.name
    const row = rows.get(key) ?? {
      key,
      label: label ?? key,
      color: markerColor(layer, pin),
      count: 0,
    }
    row.count++
    rows.set(key, row)
  }
  return [...rows.values()]
}
export function clusterColors(group: Group, layers: Layer[], colors: readonly string[]) {
  const set = [...new Set(group.members.map((m) => colors[markerColor(layers[m.layer], m.pin)]))]
  if (set.length === 1) return set[0]
  return (
    'conic-gradient(' +
    set
      .map((c, i) => c + ' ' + (i * 100) / set.length + '% ' + ((i + 1) * 100) / set.length + '%')
      .join(',') +
    ')'
  )
}
export function pinCaption(mark: Mark, editor: Editor, fr: boolean) {
  return (
    mark.pin.label ||
    layerName(editor.plan.layers[mark.layer], mark.layer, fr) + ' · ' + (mark.index + 1)
  )
}

export function conditionalLegend(layer: Layer, rule: Rule, fr: boolean) {
  const values = new Map<string, { key: string; label: string; color: number; count: number }>()
  for (const p of layer.pins) {
    const key = ruleKey(rule, p)
    const label =
      rule.op === 'group'
        ? key || '—'
        : key === 'yes'
          ? { is: '= ', above: '≥ ', below: '≤ ' }[rule.op] + rule.value
          : fr
            ? 'Autres'
            : 'Other'
    const value = values.get(key) ?? { key, label, color: markerColor(layer, p), count: 0 }
    value.count++
    values.set(key, value)
  }
  return [...values.values()]
}
