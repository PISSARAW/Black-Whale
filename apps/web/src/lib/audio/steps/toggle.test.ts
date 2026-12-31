import { afterEach, expect, it, vi } from 'vitest'
import {
  currentGraph,
  setCurrentGraph,
  setStepsMuffled,
} from '@black-whale/scene-kit/audio/steps/graph'
import { releaseSteps } from './toggle'

function soundGraph() {
  const master = {
    gain: { cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() },
    disconnect: vi.fn(),
  }
  const muffle = { frequency: { cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() } }
  const graph = { master, muffle, context: { currentTime: 7 } } as unknown as NonNullable<
    ReturnType<typeof currentGraph>
  >
  setCurrentGraph(graph)
  return master
}

afterEach(() => {
  setCurrentGraph(null)
  setStepsMuffled(false)
  vi.useRealTimers()
})

it('disconnects the fading walk when another visit begins during the fade', () => {
  vi.useFakeTimers()
  const previous = soundGraph()
  releaseSteps()
  const current = soundGraph()
  expect(previous.gain.setTargetAtTime).toHaveBeenCalledWith(0.0001, 7, 0.15)
  vi.advanceTimersByTime(1199)
  expect(previous.disconnect).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(previous.disconnect).toHaveBeenCalledOnce()
  expect(current.disconnect).not.toHaveBeenCalled()
  expect(currentGraph()?.master).toBe(current)
})

it('does not reschedule the sealed-hearing fade on every animation frame', () => {
  const master = soundGraph()
  for (let frame = 0; frame < 60; frame++) setStepsMuffled(true)
  expect(master.gain.setTargetAtTime).toHaveBeenCalledOnce()
  expect(master.gain.setTargetAtTime).toHaveBeenCalledWith(0.12, 7, 0.3)
  setStepsMuffled(false)
  expect(master.gain.setTargetAtTime).toHaveBeenCalledTimes(2)
  expect(master.gain.setTargetAtTime).toHaveBeenLastCalledWith(0.9, 7, 0.3)
})
