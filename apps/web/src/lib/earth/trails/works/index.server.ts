import { shipwreck, applicants } from './anime.server'
import { mission, spectators } from './mission.server'
import { phantom, detectives } from './phantom.server'
import type { Edition } from '../resolve.server'
import { resolveWorks } from './resolve.server'
import { volume, childhood } from './volume.server'
import { past, circus } from './hisoka.server'
const stories = [
  volume,
  ...childhood,
  past,
  ...circus,
  phantom,
  ...detectives,
  mission,
  ...spectators,
  shipwreck,
  ...applicants,
]
export function companion(edition: Edition) {
  return resolveWorks(stories, edition)
}
