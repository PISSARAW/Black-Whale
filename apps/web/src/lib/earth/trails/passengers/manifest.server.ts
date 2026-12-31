import { archive } from '../audit/archive.server'
import { resolve, type Edition } from '../resolve.server'
import type { Trip } from '../types'
import { aboard } from './ship'

// Only expose a passenger supplement once the reader knows they are aboard.
export function manifest(trips: Trip[], edition: Edition) {
  return resolve(trips, edition).filter((p) => p.stops.some(aboard))
}
export function fourthDay(en: string, fr: string) {
  return archive(115, 'ch-380-a-cutaway-of-the-ship-places-everyone-at-ten-in-the-morning', {
    en,
    fr,
  })
}
