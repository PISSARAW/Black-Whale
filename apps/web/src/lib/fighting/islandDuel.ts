import { createFight } from '@black-whale/clash/engine'
import type { FightState, FighterId } from '@black-whale/clash/types'
import type { FightControls } from '../../routes/fighting/fightingControls'
import { coarsePointer } from './controlSchemePreference'

const islandFighters = [
  'biscuit',
  'gon',
  'kurapika',
  'leorio',
  'melody',
] as const satisfies readonly FighterId[]

export interface IslandDuel {
  player: (typeof islandFighters)[number]
  returnTo: string
}

export function readIslandDuel(url: URL, configuredOrigin?: string): IslandDuel | null {
  const params = url.searchParams
  const player = islandFighters.find((id) => id === params.get('fighter'))
  const ticket = params.get('ticket')
  const origin = params.get('origin')
  const allowedOrigins = [
    configuredOrigin,
    'http://localhost:3004',
    'http://127.0.0.1:3004',
    'http://[::1]:3004',
  ]
  if (
    !player ||
    !ticket ||
    !/^[a-f0-9-]{36}$/.test(ticket) ||
    !origin ||
    !allowedOrigins.includes(origin)
  )
    return null

  // The expedition lives at the island app's root. The URL can only carry the duel ticket.
  if (!URL.canParse('/', origin)) return null
  const returnTo = new URL('/', origin)
  if (returnTo.origin !== origin || !['http:', 'https:'].includes(returnTo.protocol)) return null
  returnTo.searchParams.set('hanzo-duel', ticket)
  return { player, returnTo: returnTo.href }
}

export function createIslandFight(duel: IslandDuel, controls: FightControls): FightState {
  return createFight(duel.player, 'hanzo', {
    formatId: 'shiso-sparring',
    mode: 'versus-ai',
    environment: { stageId: 'shiso-prairie' },
    controls: controls.schemesFor('versus-ai', coarsePointer()),
  })
}

export function islandDuelReturn(duel: IslandDuel, state: FightState | null) {
  const url = new URL(duel.returnTo)
  const outcome = state?.phase === 'finished' ? state.winner : null
  url.searchParams.set('clash-result', outcome ?? 'left')
  return url.href
}
