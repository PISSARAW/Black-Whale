import type { Ship } from './blueprint'

const looks = {
  neutral: { red: 1, green: 1, blue: 1, fog: 1, dust: 1, exposure: 1 },
  'tier-1': { red: 1.18, green: 1.04, blue: 0.87, fog: 0.82, dust: 0.62, exposure: 1.08 },
  'tier-2': { red: 1.06, green: 1.08, blue: 1.13, fog: 0.9, dust: 0.74, exposure: 1.06 },
  'tier-3': { red: 1.14, green: 1.02, blue: 1.16, fog: 1, dust: 1, exposure: 1.13 },
  'tier-4': { red: 0.91, green: 1.12, blue: 1.2, fog: 1.16, dust: 1.25, exposure: 1.18 },
  'tier-5': { red: 0.83, green: 1.08, blue: 1.03, fog: 1.36, dust: 1.52, exposure: 1.04 },
}
export function deckLook(ship: Ship, id: string) {
  const seen = new Set<string>()
  while (id && !seen.has(id)) {
    if (Object.hasOwn(looks, id)) return looks[id as keyof typeof looks]
    seen.add(id)
    const tier = ship.plans.get(id)?.tier
    if (!tier) break
    const parent = ship.spaces.get(tier.parentSpaceId ?? '')
    id = tier.parentTierId ?? parent?.tierId ?? ''
  }
  return looks.neutral
}
const keys = Object.keys(looks.neutral) as (keyof typeof looks.neutral)[]
export class DeckMood {
  readonly value = { ...looks.neutral }
  private current = ''
  private target = looks.neutral
  private settled = false
  update(ship: Ship, id: string, delta: number) {
    if (id !== this.current) {
      this.target = deckLook(ship, id)
      this.settled = false
      if (!this.current) Object.assign(this.value, this.target)
      this.current = id
    }
    if (this.settled) return false
    this.settled = true
    const weight = 1 - Math.exp(-4 * Math.max(delta, 0))
    for (const key of keys) {
      const diff = this.target[key] - this.value[key]
      if (Math.abs(diff) < 0.001) this.value[key] = this.target[key]
      else {
        this.settled = false
        this.value[key] += diff * weight
      }
    }
    return true
  }
}

/** Slow hull roll and a much smaller engine tremor, scaled by the comfort control. */
export function hullRoll(seconds: number, strength: number) {
  return strength * (0.0032 * Math.sin(0.53 * seconds) + 0.00013 * Math.sin(43 * seconds))
}
