import type { MarkerGroup } from '../map/markerGroups'
import { MediaQuery } from 'svelte/reactivity'
import type { FactionFilterId } from '$lib/roster'
import { getContext, setContext } from 'svelte'
import type { RoutePlace } from '$lib/shipRoutes'
import type { ShipEntry } from './voyageSearch'

export type Point = { x: number; y: number }
export type Area = { deck: string; slug: string; color: string; label: string }
export type Journey = {
  path: RoutePlace[]
  stops?: number[]
  passages?: string[]
  reconstructed?: boolean[]
  landings?: Record<string, readonly number[]>
  step: number
  doors: Record<string, readonly number[]>
}
export type Bounds = Point & { width: number; height: number }
export class ShipSession {
  portrait = new MediaQuery('(max-width: 560px) and (min-height: 735px)')
  levelGroups = $state.raw<MarkerGroup[]>([])
  results = $state.raw<ShipEntry[]>([])
  active = $state('')
  route = $state.raw<Journey | null>(null)
  routeQuery = $state('')
  resume = $state<(() => void) | null>(null)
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
    this.routeQuery = ''
    this.resume = null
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
