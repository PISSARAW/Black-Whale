import { afterEach, describe, it, expect, vi } from 'vitest'
import { get } from 'svelte/store'
import { createReplayDirector } from './replayDirector'
import { frameRect, videoType, captureVideo } from './replayVideo'

const source = { width: 1600, height: 900 }
const shot = { vertical: false, zoom: 1, focus: 0.5 }
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})
describe('replay director', () => {
  it('keeps the original frame and centers a close-up', () => {
    expect(frameRect(source, shot)).toEqual({ ...source, x: 0, y: 0 })
    expect(frameRect(source, { ...shot, zoom: 2 })).toEqual({
      width: 800,
      height: 450,
      x: 400,
      y: 225,
    })
  })
  it('keeps portrait focus within the source', () => {
    const left = frameRect(source, { ...shot, vertical: true, focus: 0 })
    const right = frameRect(source, { ...shot, vertical: true, focus: 1 })
    expect(left.x).toBe(0)
    expect(right.x + right.width).toBe(source.width)
    expect(right.width / right.height).toBeCloseTo(9 / 16)
  })
  it('does not request screen or microphone access without canvas support', () => {
    vi.stubGlobal('MediaRecorder', undefined)
    expect(videoType()).toBe('')
    expect(createReplayDirector().start(5)).toBe(false)
  })
  it('releases the stream if the encoder fails to start', () => {
    const stop = vi.fn()
    vi.stubGlobal(
      'MediaRecorder',
      class {
        start() {
          throw Error('unsupported')
        }
      },
    )
    const canvas = {
      captureStream: () => ({ getTracks: () => [{ stop }] }),
    } as unknown as HTMLCanvasElement
    expect(() => captureVideo(canvas, 'video/webm', vi.fn())).toThrow('unsupported')
    expect(stop).toHaveBeenCalledOnce()
  })
  it('caps recording duration and revokes the local URL on teardown', () => {
    vi.useFakeTimers()
    const stop = vi.fn(),
      revoke = vi.spyOn(URL, 'revokeObjectURL')
    class Recorder {
      static isTypeSupported() {
        return true
      }
      ondataavailable!: (event: { data: Blob }) => void
      onstop!: () => void
      start() {}
      stop() {
        this.ondataavailable({ data: new Blob(['test']) })
        this.onstop()
      }
    }
    class Canvas {
      width = 0
      height = 0
      getContext() {
        return { drawImage: vi.fn() }
      }
      captureStream() {
        return { getTracks: () => [{ stop }] }
      }
    }
    vi.stubGlobal('MediaRecorder', Recorder)
    vi.stubGlobal('HTMLCanvasElement', Canvas)
    vi.stubGlobal('document', { createElement: () => new Canvas() })
    const director = createReplayDirector()
    const canvas = new Canvas() as unknown as HTMLCanvasElement
    director.preview(canvas, shot)
    expect(director.start(5)).toBe(false)
    director.draw(canvas)
    expect(director.start(90)).toBe(true)
    expect(director.start(5)).toBe(false)
    vi.advanceTimersByTime(60000)
    expect(stop).toHaveBeenCalledOnce()
    const take = get(director).take
    expect(take?.extension).toBe('webm')
    director.destroy()
    expect(revoke).toHaveBeenCalledWith(take?.url)
  })
})
