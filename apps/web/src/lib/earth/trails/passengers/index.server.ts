import { morena } from './morena.server'
import { guards } from './guards.server'
import { officers } from './zodiacs.server'
import type { Edition } from '../resolve.server'
import { manifest } from './manifest.server'
import { spiders } from './spiders.server'
export function passengers(edition: Edition) {
  return manifest([...spiders, ...officers, ...guards, morena], edition)
}
