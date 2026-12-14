import { base } from '$app/paths'
import catalogue from './catalogue.json'

const portraits = new Set(catalogue.portraits)
const approximatePortraits = new Set(catalogue.approximatePortraits)
const rooms = new Set(catalogue.rooms)

export function passengerPhoto(id: string): string | undefined {
  return portraits.has(id) ? `${base}/photos/portraits/${id}.webp` : undefined
}

export function isApproximatePortrait(id: string): boolean {
  return approximatePortraits.has(id)
}

export function roomPhoto(id: string | null | undefined): string | undefined {
  return id && rooms.has(id) ? `${base}/photos/rooms/${id}.webp` : undefined
}
