import { neighbors, type Field } from './field'
const levels = 4096
// Priority flood from actual shoreline outlets. Flood order breaks ties on
// filled depressions, so every linked cell reaches the sea without a cycle.
export function drainage(f: Field) {
  const n = f.mask.length
  const next = new Int32Array(n).fill(-1),
    basin = new Int32Array(n).fill(-1)
  const flow = new Uint32Array(n),
    spill = new Uint16Array(n)
  const queues = Array.from({ length: levels + 1 }, (): number[] => [])
  function link(i: number, outlet: number) {
    const level = Math.max(spill[outlet]!, Math.round(f.elevation[i]! * levels))
    spill[i] = level
    next[i] = outlet
    basin[i] = f.mask[outlet] ? basin[outlet]! : outlet
    flow[i] = 1
    queues[level]!.push(i)
  }
  for (let i = 0; i < n; i++) {
    if (!f.mask[i]) continue
    const sea = neighbors(f, i).find((j) => !f.mask[j])
    if (sea !== undefined) link(i, sea)
  }
  const order = new Int32Array(n)
  let count = 0
  for (const queue of queues) {
    for (const i of queue) {
      order[count++] = i
      for (const j of neighbors(f, i)) if (f.mask[j] && next[j] === -1) link(j, i)
    }
  }
  for (let k = count - 1; k >= 0; k--) {
    const i = order[k]!,
      j = next[i]!
    flow[j] = flow[j]! + flow[i]!
  }
  return { flow, basin, next, spill }
}
export type Drainage = ReturnType<typeof drainage>
