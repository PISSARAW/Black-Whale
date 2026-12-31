import FightResources from '../../components/fighting/FightResources.svelte'
import { expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import FightFieldNotes from '../../components/fighting/FightFieldNotes.svelte'
import { createFightState } from '@black-whale/clash/fightState'
import {
  advanceOpponentIntel,
  carryOpponentIntel,
} from '@black-whale/clash/perception/opponentIntel'
import { projectFightState } from '@black-whale/clash/perception/stateProjection'
import { likelyZone } from '@black-whale/clash/perception/fieldNotes'
import type { FightImpact, FightNenZone } from '@black-whale/clash/types'

vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return { page: readable({ url: new URL('http://localhost/fr/fighting'), data: {} }) }
})
function duel() {
  const state = createFightState('gel', 'bill', { mode: 'versus-ai' })
  state.phase = 'fighting'
  return state
}
function hit(sequence: number, zone: FightNenZone = 'head'): FightImpact {
  return {
    attacker: 'opponent',
    kind: 'special',
    damage: 14,
    damageScale: 1,
    points: 1,
    zone,
    concealed: false,
    projectileId: null,
    position: { x: 50, y: 0 },
    blocked: false,
    parried: false,
    avoided: false,
    invulnerable: false,
    counterHit: false,
    punish: false,
    antiAir: false,
    wallSplat: false,
    comboHits: 1,
    critical: false,
    knockdown: false,
    sequence,
  }
}
it('learns a reversible tendency over six distinct contacts and forgets it next round', () => {
  let state = duel()
  for (let n = 1; n <= 3; n++) state = advanceOpponentIntel({ ...state, impact: hit(n) })
  expect(advanceOpponentIntel(state)).toBe(state)
  expect(likelyZone(state.opponentIntel?.player.notes?.recent)).toEqual({
    zone: 'head',
    count: 3,
    total: 3,
  })
  for (let n = 4; n <= 6; n++) state = advanceOpponentIntel({ ...state, impact: hit(n, 'feet') })
  expect(likelyZone(state.opponentIntel?.player.notes?.recent)).toBeNull()
  state = advanceOpponentIntel({ ...state, impact: hit(7, 'feet') })
  expect(likelyZone(state.opponentIntel?.player.notes?.recent)).toEqual({
    zone: 'feet',
    count: 4,
    total: 6,
  })
  expect(carryOpponentIntel(state.opponentIntel).player.notes?.recent).toBeUndefined()
})
it('never learns a missed contact after sight returns', () => {
  const state = duel()
  state.player.parallelEyesClosed = true
  state.impact = hit(1)
  const blind = advanceOpponentIntel(state)
  blind.player.parallelEyesClosed = false
  expect(advanceOpponentIntel(blind).opponentIntel?.player.notes?.recent).toBeUndefined()
})
it('keeps concealed conditions and traps out of weak Gyo and records visible evidence across rounds', () => {
  const state = duel()
  state.player.nen.gyo = true
  state.player.gyoLow = true
  state.opponent.nen.in = true
  state.opponent.cyclotronWindup = { frame: 1 }
  state.opponent.machiTraps = [{ x: 42, length: 8 }]
  state.opponent.seiyaku = { kind: 'speed', remainingFrames: 3, breached: true, backHoldFrames: 0 }
  state.impact = { ...hit(1), concealed: true }
  const weak = advanceOpponentIntel(state)
  expect(weak.opponentIntel?.player.revealedConditions).toEqual([])
  expect(weak.opponentIntel?.player.notes).toEqual({ sequence: 1 })
  weak.player.gyoLow = false
  const full = advanceOpponentIntel(weak)
  expect(full.opponentIntel?.player.revealedConditions).toEqual(['cyclotron'])
  expect(carryOpponentIntel(full.opponentIntel).player.notes).toMatchObject({
    trapSeen: true,
    restrictions: ['speed'],
  })
  expect(full.opponentIntel?.player.notes?.recent).toBeUndefined()
})
it('deduces a manifested technique category only from a new direct contact with Gyo', () => {
  let state = duel()
  state.opponent.attack = {
    kind: 'special',
    moveId: 'bill:neutralSpecial',
    frame: 8,
    impacted: true,
    auraCharged: false,
    concealed: false,
    hatsuSource: 'bill',
    projectileSpawned: false,
    reversal: false,
  }
  state = advanceOpponentIntel({ ...state, impact: hit(1) })
  expect(state.opponentIntel?.player.notes?.categories).toBeUndefined()
  state.player.nen.gyo = true
  state = advanceOpponentIntel({ ...state, impact: { ...hit(2), projectileId: 3 } })
  expect(state.opponentIntel?.player.notes?.categories).toBeUndefined()
  state = advanceOpponentIntel({ ...state, impact: hit(3) })
  expect(state.opponentIntel?.player.notes?.categories).toEqual(['enhancer'])
})
it('projects only the local notebook for either seat and neither for spectators', () => {
  const state = duel()
  state.opponentIntel!.player.notes = { recent: ['feet'] }
  state.opponentIntel!.opponent.notes = { recent: ['hands'] }
  for (const side of ['opponent', 'player'] as const) {
    const view = projectFightState(state, { kind: 'fighter', side })
    expect(view.opponentIntel?.player.notes).toEqual(state.opponentIntel![side].notes)
    expect(view.opponentIntel?.opponent.notes).toBeUndefined()
  }
  const view = projectFightState(state, { kind: 'spectator' })
  expect(view.opponentIntel?.player.notes).toBeUndefined()
  expect(view.opponentIntel?.opponent.notes).toBeUndefined()
})
it('renders only the right notebook, hiding both on shared screens', () => {
  const state = duel()
  state.opponentIntel!.player.notes = { recent: ['feet', 'feet', 'feet'] }
  const props = { state, language: 'fr' as const, side: 'opponent' as const }
  expect(render(FightFieldNotes, { props }).body).toContain('Cible probable')
  expect(render(FightFieldNotes, { props: { ...props, language: 'en' } }).body).toContain(
    'Likely target',
  )
  state.mode = 'versus-local'
  expect(render(FightFieldNotes, { props }).body).not.toContain('Cible probable')
})

it('replaces rival resources with notes in tactical mode only', () => {
  const props = { state: duel(), language: 'en' as const, onAura: () => {}, onEmperor: () => {} }
  const tactical = render(FightResources, { props: { ...props, hudMode: 'tactical' } }).body
  expect(tactical).toContain('Field notes')
  expect(tactical).not.toContain('Enhancement')
  expect(render(FightResources, { props: { ...props, hudMode: 'omniscient' } }).body).not.toContain(
    'Field notes',
  )
})
