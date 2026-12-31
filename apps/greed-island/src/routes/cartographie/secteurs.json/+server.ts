import { json } from '@sveltejs/kit'
import plans from '$lib/assets/sector-plans.json'

import review from '$lib/relativeReview.json'
import { worldSites } from '@black-whale/island-kit/worldPassages'

export const prerender = true

export function GET() {
  return json({ ...plans, review, world: [...worldSites.keys()] })
}
