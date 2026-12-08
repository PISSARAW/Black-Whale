import { createEmptyWorld } from '@black-whale/canon-engine'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { findBranch, getBranchState } = vi.hoisted(() => ({
  findBranch: vi.fn(),
  getBranchState: vi.fn(),
}))

vi.mock('./db', () => ({ prisma: { worldBranch: { findFirst: findBranch } } }))
vi.mock('./simulations', () => ({ simulationStore: { getBranchState } }))

import {
  canSeeMorenaGame,
  canUseSimulationAction,
  loadVisibleSimulationBranch,
  type SimulationVisibility,
} from './simulation-spoilers'

function limitedTo(cap: number): SimulationVisibility {
  return {
    cap,
    ability: () => true,
    characterBySlug: new Map(),
    characterIds: new Set(),
    locationIds: new Set(),
  }
}

function cursor(chapterNumber: number) {
  return { branchId: 'branch', chapterNumber, eventId: 'event', ordinal: 1, localSequence: 1 }
}

describe('persisted simulation visibility', () => {
  beforeEach(() => vi.resetAllMocks())

  it('keeps hidden history out of the store for a capped reader but allows uncapped reads', async () => {
    getBranchState.mockResolvedValue({ snapshot: createEmptyWorld(cursor(417)) })
    findBranch.mockResolvedValue(null)

    await expect(loadVisibleSimulationBranch('branch', limitedTo(359))).rejects.toThrow(
      'Unknown or hidden simulation branch.',
    )
    expect(getBranchState).not.toHaveBeenCalled()
    expect(findBranch).toHaveBeenCalledWith({
      where: {
        id: 'branch',
        forkEvent: { chapter: { number: { lte: 359 } } },
        events: {
          none: { OR: [{ chapterNumber: { gt: 359 } }, { revealedAtChapter: { gt: 359 } }] },
        },
      },
      select: { id: true },
    })
    await expect(loadVisibleSimulationBranch('branch', null)).resolves.toMatchObject({
      snapshot: { cursor: { chapterNumber: 417 } },
    })
  })

  it('checks the loaded snapshot cursor separately from the persisted fork', async () => {
    findBranch.mockResolvedValue({ id: 'branch' })
    getBranchState.mockResolvedValue({
      branch: { forkCursor: cursor(359) },
      snapshot: createEmptyWorld(cursor(417)),
    })
    await expect(loadVisibleSimulationBranch('branch', limitedTo(359))).rejects.toThrow(
      'Unknown or hidden simulation branch.',
    )
    await expect(loadVisibleSimulationBranch('branch', limitedTo(417))).resolves.toMatchObject({
      snapshot: { cursor: { chapterNumber: 417 } },
    })
  })

  it('preserves independent chapter boundaries for available actions and the Morena game', () => {
    const action = {
      id: 'later-action',
      abilityId: 'contagion',
      label: 'Later action',
      visibility: 'available',
      source: { kind: 'chapter', chapter: 417, label: 'Chapter 417' },
    } as const
    expect(canUseSimulationAction(limitedTo(0), action)).toBe(false)
    expect(canUseSimulationAction(limitedTo(416), action)).toBe(false)
    expect(canUseSimulationAction(limitedTo(417), action)).toBe(true)
    expect(canUseSimulationAction(null, action)).toBe(true)
    expect(canSeeMorenaGame(limitedTo(406))).toBe(false)
    expect(canSeeMorenaGame(limitedTo(407))).toBe(true)
  })
})
