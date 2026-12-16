import type { Crossing, Ship } from './blueprint'
import type { Link, Space } from './types'

export interface LinkWords {
  takeLink: (destination: string) => string
  takeBulkhead: (destination: string) => string
  retractable: (destination: string) => string
  enterInterior: (destination: string) => string
  leaveInterior: (destination: string) => string
}

type NameOf = (entity: { name: string; nameFr: string }) => string

interface PromptOptions {
  available: { link: Link; to: string; shortcut?: boolean; metres?: number } | null
  ship: Ship
  nameOf: NameOf
  shortcutLabel?: string
  french?: boolean
  touch?: boolean
  words: LinkWords
}
export function linkPrompt(options: PromptOptions): string | null {
  if (!options.available) return null
  const destination = options.ship.spaces.get(options.available.to)
  if (!destination) return null
  const tier = options.ship.plans.get(destination.tierId)!.tier
  const label = `${options.nameOf(destination)} — ${options.nameOf(tier)}`
  const described = options.available.link.retractable ? options.words.retractable(label) : label
  if (options.available.link.kind === 'door') {
    const action =
      tier.kind === 'interior'
        ? options.words.enterInterior(options.nameOf(tier))
        : options.words.leaveInterior(options.nameOf(destination))
    return accessPrompt(options, action)
  }
  if (options.available.link.kind === 'stair' && !options.available.link.retractable)
    return stairPrompt(options, destination, described)
  return options.available.link.kind === 'bulkhead'
    ? options.words.takeBulkhead(described)
    : options.words.takeLink(described)
}

function accessPrompt(options: PromptOptions, action: string) {
  const { shortcut, metres } = options.available!
  if (!shortcut) return action
  const distance = metres ? ` · ↔ ${metres} m` : ''
  return `${options.shortcutLabel ?? 'Shortcut'}${distance} · ${action}`
}

function stairPrompt(options: PromptOptions, destination: Space, described: string) {
  const { link, to } = options.available!
  const source = options.ship.spaces.get(to === link.to ? link.from : link.to)!
  const origin = options.ship.plans.get(source.tierId)!.tier
  const tier = options.ship.plans.get(destination.tierId)!.tier
  if (origin.elevation === tier.elevation) return options.words.takeLink(described)
  const up = origin.elevation < tier.elevation
  const arrow = up ? '↑' : '↓'
  if (!options.french || !/^tier-[1-5]$/.test(tier.id))
    return arrow + ' ' + options.words.takeLink(described)
  const action = up ? 'Monter au' : 'Descendre au'
  return `${arrow} ${options.touch ? '' : 'E · '}${action} pont ${tier.id.slice(-1)} — ${options.nameOf(destination)}`
}

export function crossingLabel(options: {
  crossing: Crossing
  ship: Ship
  nameOf: NameOf
  named: (space: Space) => Space
  up: (label: string) => string
  down: (label: string) => string
  across: (label: string) => string
  retractableLabel?: string
}): string {
  const destination = options.ship.spaces.get(options.crossing.to)
  const tier = destination
    ? options.ship.tiers.find((candidate) => candidate.id === destination.tierId)
    : null
  const label = destination
    ? `${options.nameOf(options.named(destination))}${tier ? ` — ${options.nameOf(tier)}` : ''}`
    : options.crossing.to
  const described = options.crossing.link.retractable
    ? `${label} · ${options.retractableLabel ?? 'retractable gangway'}`
    : label
  if (options.crossing.rise > 0.5) return options.up(described)
  if (options.crossing.rise < -0.5) return options.down(described)
  return options.across(described)
}

export function viewpointUrl(options: {
  current: URL
  spaceId: string | null
  tierId: string
}): URL {
  const url = new URL(options.current)
  url.searchParams.delete('deck')
  url.searchParams.delete('space')
  url.searchParams.set(options.spaceId ? 'space' : 'deck', options.spaceId ?? options.tierId)
  return url
}
