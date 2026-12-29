import type { FactionFilterId } from '$lib/roster'
import { getContext, setContext } from 'svelte'
import type { RoutePlace } from '$lib/shipRoutes'
import type { ShipEntry } from './voyageSearch'

export type Point = { x: number; y: number }
export type Area = { deck: string; slug: string; color: string; label: string }
export type Journey = {
  path: RoutePlace[]
  passages?: string[]
  reconstructed?: boolean[]
  landings?: Record<string, readonly number[]>
  step: number
  doors: Record<string, readonly number[]>
}
export type Bounds = Point & { width: number; height: number }
export class ShipSession {
  results = $state.raw<ShipEntry[]>([])
  active = $state('')
  route = $state.raw<Journey | null>(null)
  alternative = $state.raw<Journey | null>(null)
  switchRoute = $state<(() => void) | null>(null)
  pick = $state<((id: string) => void) | null>(null)
  landing: { deck: string; box: Bounds } | null = null
  focus = $state.raw<{ deck: string; box: Bounds } | null>(null)
  areas = $state.raw<Area[]>([])
  replay = $state<number | null>(null)
  faction = $state<FactionFilterId>('hunters')
  layer = $state<'off' | 'factions' | 'nen'>('off')
  bounds = $state.raw<Bounds | null>(null)
  clearRoute() {
    this.route = null
    this.pick = null
    this.alternative = null
    this.switchRoute = null
    this.focus = null
  }
}

export function createSession() {
  return setContext(ShipSession, new ShipSession())
}

export function shipSession() {
  return getContext<ShipSession>(ShipSession)
}
