import * as THREE from 'three'
import { expect, it, vi } from 'vitest'
import { theShip, spaceAt, spawnPoint } from '$lib/tour/blueprint'
import { EMPTY_WORLD } from '$lib/tour/hatsu'
import { createVisitor } from './visitor'
import type { SceneSession } from './session'

const audio = vi.hoisted(() => ({ enterDeck: vi.fn(), listenFrom: vi.fn() }))
vi.mock('$lib/audio/steps', () => audio)

function board(tierId: string) {
  const ship = theShip()
  const host = { THREE, bindings: { tierId }, hud: {}, options: { ship, world: EMPTY_WORLD } }
  const view = { scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera() }
  const buildDeck = vi.fn((id: string) => ({ built: { root: new THREE.Group() }, key: id }))
  const session = {
    host,
    view,
    levels: { buildDeck, heldElsewhere: () => false },
    spaces: {},
  } as unknown as SceneSession
  const visitor = createVisitor(session)
  return { visitor, ship, host, session, buildDeck }
}

it.each(['', 'discarded-deck'])(
  'uses one fallback plan for geometry, collisions and sound after requesting "%s"',
  (requested) => {
    const { visitor, ship, host, session, buildDeck } = board(requested)
    const first = ship.tiers[0]
    expect(buildDeck).toHaveBeenCalledWith(first.id)
    expect(session.levels.activePlan?.tier.id).toBe(first.id)
    expect(visitor.currentTierId).toBe(first.id)
    expect(host.bindings.tierId).toBe(first.id)
    expect(audio.enterDeck).toHaveBeenLastCalledWith(first.elevation)
  },
)

it('moves the listener immediately when jumping without taking a step', () => {
  const { visitor, ship } = board('tier-1')
  const deck = ship.plans.get('tier-1')!
  const room = deck.spaces.find((s) => s.id !== spaceAt(deck, visitor.pointer)?.id)!
  const at = spawnPoint(room, deck.structures)
  visitor.goTo(room.id, { at, facing: 1, looking: 0.35 })
  expect(visitor.worth.stepped(at)).toBe(false)
  expect(audio.listenFrom).toHaveBeenLastCalledWith({ at, space: room, heading: 1, pitch: 0.35 })
})
