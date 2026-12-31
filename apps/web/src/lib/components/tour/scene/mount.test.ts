import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mountScene, type SceneMount } from './mount'

const renderer = vi.hoisted(() => ({ createSceneRuntime: vi.fn(), disposeSceneRuntime: vi.fn() }))
const scene = vi.hoisted(() => ({ startScene: vi.fn() }))
vi.mock('$lib/tour/TourRenderer', () => renderer)
vi.mock('./session', () => scene)
const steps = vi.hoisted(() => ({ setStepsAuraQuiet: vi.fn(), setStepsMuffled: vi.fn() }))
vi.mock('$lib/audio/steps', () => steps)

function begin() {
  const bindings = { unavailable: false }
  const mount = {
    canvas: {},
    container: {},
    bridge: { bindings, comfort: { quality: 'standard', fov: 72 } },
  } as unknown as SceneMount
  return { bindings, stop: mountScene(mount) }
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('window', {})
})
afterEach(() => {
  vi.unstubAllGlobals()
})

it('disposes late renderer initialization when the visitor already left', async () => {
  let finish!: (runtime: object) => void
  renderer.createSceneRuntime.mockReturnValue(
    new Promise((resolve) => {
      finish = resolve
    }),
  )
  const { stop, bindings } = begin()
  await vi.waitFor(() => expect(renderer.createSceneRuntime).toHaveBeenCalledOnce())
  stop()
  const runtime = {}
  finish(runtime)
  await vi.waitFor(() => expect(renderer.disposeSceneRuntime).toHaveBeenCalledWith(runtime))
  expect(scene.startScene).not.toHaveBeenCalled()
  expect(bindings.unavailable).toBe(false)
})

it('shows the fallback instead of starting a scene when WebGL is unavailable', async () => {
  renderer.createSceneRuntime.mockRejectedValue(new Error('WebGL unavailable'))
  const { stop, bindings } = begin()
  await vi.waitFor(() => expect(bindings.unavailable).toBe(true))
  expect(scene.startScene).not.toHaveBeenCalled()
  stop()
})

it('disconnects the mounted scene exactly once on leave', async () => {
  const cleanup = vi.fn()
  scene.startScene.mockReturnValue(cleanup)
  renderer.createSceneRuntime.mockResolvedValue({})
  const { stop } = begin()
  await vi.waitFor(() => expect(scene.startScene).toHaveBeenCalledOnce())
  stop()
  stop()
  expect(steps.setStepsAuraQuiet).toHaveBeenCalledWith(false)
  expect(steps.setStepsMuffled).toHaveBeenCalledWith(false)
  expect(cleanup).toHaveBeenCalledOnce()
  expect(renderer.disposeSceneRuntime).toHaveBeenCalledOnce()
})

it('releases an initialized runtime if constructing the session fails', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  try {
    const runtime = {}
    renderer.createSceneRuntime.mockResolvedValue(runtime)
    scene.startScene.mockImplementation(() => {
      throw new Error('invalid deck')
    })
    const { stop, bindings } = begin()
    await vi.waitFor(() => expect(bindings.unavailable).toBe(true))
    stop()
    expect(renderer.disposeSceneRuntime).toHaveBeenCalledOnce()
    expect(renderer.disposeSceneRuntime).toHaveBeenCalledWith(runtime)
    expect(error).toHaveBeenCalledOnce()
  } finally {
    error.mockRestore()
  }
})
