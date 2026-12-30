import { readDataFile } from '$lib/server/data-files'
import { positionLabel, shipSpaces } from '$lib/server/warPeople'
import type { Locale } from '$lib/i18n/config'
import type { Deck, Evidence, Pin } from '../dialogue'

type Space = { id: string; tierId: string; footprint?: [number, number][] }
const blueprint = () => readDataFile<{ tiers: Deck[]; spaces: Space[] }>('ship/blueprint.json')
export async function decks(limit: number) {
  if (limit < 349) return []
  const { tiers } = await blueprint()
  return tiers
    .filter((t) => /^tier-[1-5]$/.test(t.id))
    .map(({ id, elevation, hull }) => ({ id, elevation, hull }))
}
function marker(space: Space, chapter: number): Pin {
  const deck = space.tierId,
    points = space.footprint
  if (!points?.length || chapter < 363) return { deck }
  return {
    deck,
    x: points.reduce((n, p) => n + p[0], 0) / points.length,
    z: points.reduce((n, p) => n + p[1], 0) / points.length,
  }
}
// Resolve the public label only. Ambiguous positions never get a precise dot.
export async function locate(c: Evidence, locale: Locale, chapter: number) {
  if (chapter < 349) return
  const label = c.text.split(' — ')[1]?.replace(/ \(probable\)$/, '')
  if (!label) return
  const [rooms, { spaces }] = await Promise.all([shipSpaces(), blueprint()])
  const candidates = spaces.filter(
    (s) => /^tier-[1-5]$/.test(s.tierId) && positionLabel(s.id, rooms, locale) === label,
  )
  if (candidates.length === 1) return marker(candidates[0], chapter)
  const matches = new Set(candidates.map((s) => s.tierId))
  if (matches.size === 1) return { deck: candidates[0].tierId }
}
