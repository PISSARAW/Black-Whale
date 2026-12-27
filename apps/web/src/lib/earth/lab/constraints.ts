export type Location = { east: number; north: number }
export type Constraint = { id: string; reference: string; accept: (point: Location) => boolean }
export function evaluate(point: Location, rules: Constraint[]) {
  if (![point.east, point.north].every(Number.isFinite)) throw Error('Non-finite location')
  const failed = rules.filter((r) => !r.accept(point)).map((r) => r.id)
  return { point, failed, allowed: failed.length === 0 }
}
export const km = ({ east, north }: Location) => Math.hypot(east, north)
