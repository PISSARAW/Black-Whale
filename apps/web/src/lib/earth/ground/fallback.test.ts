import { it, expect, vi } from 'vitest'
import { renderStreet } from './render'
import { frameInterval } from '../budget'
it('draws two independent software frames without a GPU', () => {
  const ctx = {
    resetTransform: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
  }
  const canvas = {
    clientWidth: 320,
    clientHeight: 210,
    getContext: (name: string) => (name === '2d' ? ctx : null),
  } as unknown as HTMLCanvasElement
  const view = renderStreet(canvas, [])
  const eye = { x: 1, z: 1, yaw: 0, height: 1.6, pitch: 0, roll: 0, walked: 0, rain: false }
  view.paint(eye, [])
  view.paint({ ...eye, rain: true }, [])
  expect(ctx.fillRect).toHaveBeenCalledTimes(4)
  expect(ctx.resetTransform).toHaveBeenCalledTimes(2)
  view.destroy()
  expect(ctx.clearRect).toHaveBeenCalledOnce()
  expect(frameInterval(2, 1200)).toBeGreaterThan(40)
})
it('reports complete canvas loss to the walker', () => {
  expect(() =>
    renderStreet({ getContext: () => null } as unknown as HTMLCanvasElement, []),
  ).toThrow('Canvas unavailable')
})
