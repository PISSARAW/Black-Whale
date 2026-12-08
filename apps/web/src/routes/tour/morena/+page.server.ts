import { error } from '@sveltejs/kit'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ cookies }) => {
  const limit = readSpoilerLimit(cookies)
  if (limit !== undefined && limit < MORENA_MODE_CHAPTER) {
    error(404, 'Experience not found')
  }
}
