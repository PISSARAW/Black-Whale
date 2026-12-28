import { phantom } from './phantom.server'
import type { Edition } from '../resolve.server'
import { resolveWorks } from './resolve.server'
import { volume, childhood } from './volume.server'
import { past, circus } from './hisoka.server'
const stories = [volume, ...childhood, past, ...circus, phantom]
export function companion(edition: Edition) {
  return resolveWorks(stories, edition)
}
