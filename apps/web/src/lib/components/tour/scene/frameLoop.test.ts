import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createFrameLoop, type FrameTime } from './frameLoop'
import type { SceneSession } from './session'

const stages = vi.hoisted(() => ({
  preparation: vi.fn<(frame: FrameTime) => void>(),
  cadence: vi.fn(),
  move: vi.fn(),
  camera: vi.fn(),
  hands: vi.fn(),
  effects: vi.fn(),
  room: vi.fn(),
  arrived: vi.fn(),
  reticle: vi.fn(),
  paint: vi.fn(),
}))

vi.mock('./preparation', () => ({ createPreparation: () => stages.preparation }))
vi.mock('./cadence', () => ({ createCadence: () => stages.cadence }))
vi.mock('./movement', () => ({ createMovement: () => stages.move }))
vi.mock('./camera', () => ({ createCameraStep: () => stages.camera }))
vi.mock('./handPose', () => ({ createHandPose: () => stages.hands }))
vi.mock('./effects', () => ({ createEffects: () => stages.effects }))
vi.mock('./roomFrame', () => ({ createRoomFrame: () => stages.room }))
vi.mock('./arrivals', () => ({ createArrivals: () => stages.arrived }))
vi.mock('./reticle', () => ({ createReticle: () => stages.reticle }))
vi.mock('./paint', () => ({ createPaint: () => stages.paint }))

function walk() {
  const phase = { ready: false, phase: 'idle', elapsed: 0, clock: (at: number) => at - 0.25 }
  const time = { previous: 1000, puppetId: null, stepLaplace: vi.fn() }
  const visitor = { currentTierId: 'A', photographing: false }
  const host = {
    options: { ship: { plans: new Map([['A', {}]]) }, world: { puppet: null }, laplace: phase },
    reducedMotion: false,
  }
  const archery = { stepGrimmel: vi.fn() }
  const session = { time, visitor, host, archery } as unknown as SceneSession
  const { tick } = createFrameLoop(session)
  return { time, visitor, host, archery, phase, tick }
}

describe('tour frame orchestration', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    stages.move.mockReturnValue({})
    stages.room.mockReturnValue({})
  })

  it('updates the clock while taking pictures without advancing the simulation', () => {
    const { visitor, tick, time, phase } = walk()
    visitor.photographing = true
    tick(5000)
    expect(phase.ready).toBe(true)
    expect(time.previous).toBe(5000)
    expect(time.stepLaplace).not.toHaveBeenCalled()
    visitor.photographing = false
    tick(5016)
    expect(time.stepLaplace).toHaveBeenCalledWith(0.016, 5.016)
    expect(stages.paint).toHaveBeenCalledTimes(1)
  })

  it('keeps canonical time during reduced motion and executes each phase in order', () => {
    const { host, tick } = walk()
    host.reducedMotion = true
    tick(1800)
    const timing = stages.preparation.mock.calls[0][0]
    expect(timing).toMatchObject({ now: 1800, delta: 0.1, clock: 1.55, visualClock: 0 })
    const calls = Object.values(stages).map((stage) => {
      expect(stage).toHaveBeenCalledTimes(1)
      return stage.mock.invocationCallOrder[0]
    })
    expect(calls).toEqual([...calls].sort((a, b) => a - b))
  })

  it('uses the vision delta for both combat and walking', () => {
    const { time, archery, phase, tick } = walk()
    phase.phase = 'vision'
    time.stepLaplace.mockImplementation(() => {
      phase.elapsed += 0.003
    })
    tick(1075)
    expect(archery.stepGrimmel).toHaveBeenCalledWith(0.003)
    expect(stages.move).toHaveBeenCalledWith(expect.objectContaining({ delta: 0.003 }))
  })

  it('skips the rest of the old room after a change of deck or a tunnel crossing', () => {
    const { tick } = walk()
    stages.move.mockReturnValueOnce(undefined)
    tick(1016)
    expect(stages.camera).not.toHaveBeenCalled()
    stages.arrived.mockReturnValueOnce(true)
    tick(1032)
    expect(stages.room).toHaveBeenCalledTimes(1)
    expect(stages.paint).not.toHaveBeenCalled()
    expect(stages.reticle).not.toHaveBeenCalled()
  })
})
