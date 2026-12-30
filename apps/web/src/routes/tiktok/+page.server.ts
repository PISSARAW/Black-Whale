import { profileVideos } from './catalogue.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ parent }) => {
  const { spoilerFilter } = await parent()
  return { videos: profileVideos(spoilerFilter) }
}
