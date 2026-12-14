import { env } from '$env/dynamic/private'
import { readIslandDuel } from '$lib/fighting/islandDuel'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ url }) => ({
  islandDuel: readIslandDuel(url, env.GREED_ISLAND_ORIGIN),
})
