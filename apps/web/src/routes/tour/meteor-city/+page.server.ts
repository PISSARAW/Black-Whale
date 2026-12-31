import { error } from '@sveltejs/kit'
import { modeVisible } from '$lib/tour/modePaths'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  if (!modeVisible('meteor', readSpoilerLimit(cookies))) error(404, 'Experience not found')
}
