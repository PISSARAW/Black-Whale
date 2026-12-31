import * as THREE from 'three'
import { afterEach, expect, it, vi } from 'vitest'
import {
  animateVisibleScene,
  createSceneRuntime,
  disposeSceneRuntime,
  observeSceneResize,
  type SceneRuntime,
} from './TourRenderer'
import { LensDirtPass } from './lensDirt'

const addedPass = vi.hoisted(() => ({ dispose: vi.fn(), setSize: vi.fn() }))
vi.mock('./postChain', () => ({
  assemblePostChain: (composer: { addPass: (pass: unknown) => void }) => {
    composer.addPass(addedPass)
    throw new Error('material unavailable')
  },
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function renderer() {
  return {
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
    setPixelRatio: vi.fn(),
    setClearColor: vi.fn(),
    getPixelRatio: () => 1,
    getContext: () => ({ getExtension: () => null }),
    getSize: () => ({ width: 800, height: 600 }),
    setAnimationLoop: vi.fn(),
    setSize: vi.fn(),
  }
}

it('releases the WebGL context and each already installed pass if initialization fails', async () => {
  vi.stubGlobal('window', { devicePixelRatio: 1 })
  const driver = renderer()
  const engine = { ...THREE, WebGLRenderer: vi.fn(() => driver) } as unknown as typeof THREE
  const runtime = createSceneRuntime(engine, {} as HTMLCanvasElement, {
    coarse: false,
    fov: 72,
    nearPlane: 0.1,
    viewDistance: 90,
    quality: 'low',
  })
  await expect(runtime).rejects.toThrow('material unavailable')
  expect(addedPass.dispose).toHaveBeenCalledOnce()
  expect(driver.dispose).toHaveBeenCalledOnce()
  expect(driver.forceContextLoss).toHaveBeenCalledOnce()
})

it('releases the post chain and its texture without disposing the composer target twice', () => {
  const dust = new THREE.Texture()
  const lens = new LensDirtPass(dust)
  const texture = vi.spyOn(dust, 'dispose')
  const material = vi.spyOn(lens.material, 'dispose')
  const target = { dispose: vi.fn() }
  const composer = { passes: [lens], dispose: () => target.dispose() }
  const driver = renderer()
  disposeSceneRuntime({
    renderer: driver,
    scene: new THREE.Scene(),
    renderTarget: target,
    composer,
  } as unknown as SceneRuntime)
  expect(target.dispose).toHaveBeenCalledOnce()
  expect(texture).toHaveBeenCalledOnce()
  expect(material).toHaveBeenCalledOnce()
  expect(driver.forceContextLoss).toHaveBeenCalledOnce()
})

it('ignores a visibility notification queued before the visitor left', () => {
  let notify!: (entries: { isIntersecting: boolean }[]) => void
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof notify) {
        notify = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  const driver = renderer()
  const onResume = vi.fn()
  const stop = animateVisibleScene({
    container: {} as HTMLElement,
    renderer: driver as unknown as THREE.WebGLRenderer,
    frame: vi.fn(),
    onResume,
  })
  notify([{ isIntersecting: true }])
  stop()
  notify([{ isIntersecting: true }])
  expect(onResume).toHaveBeenCalledOnce()
  expect(driver.setAnimationLoop).toHaveBeenCalledTimes(2)
  expect(driver.setAnimationLoop).toHaveBeenLastCalledWith(null)
})

it('never allocates a drawing buffer from stale resize work', () => {
  let notify!: () => void
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: typeof notify) {
        notify = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  const request = vi.fn(() => 9)
  const cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', request)
  vi.stubGlobal('cancelAnimationFrame', cancel)
  const driver = renderer()
  const resize = observeSceneResize({
    THREE,
    container: { clientWidth: 960, clientHeight: 720 } as HTMLElement,
    runtime: { renderer: driver } as unknown as SceneRuntime,
    targets: () => [],
  })
  notify()
  resize.dispose()
  notify()
  resize.apply()
  expect(request).toHaveBeenCalledOnce()
  expect(cancel).toHaveBeenCalledWith(9)
  expect(driver.setSize).not.toHaveBeenCalled()
})
