import { writable } from 'svelte/store'
import { captureVideo, paintShot, videoType, type Framing } from './replayVideo'

type Take = { url: string; extension: string }
type Phase = 'idle' | 'recording' | 'saving' | 'error'
export function createReplayDirector() {
  const shot: Framing = { vertical: false, zoom: 1, focus: 0.5 }
  let ready = false
  let phase: Phase = 'idle',
    take: Take | null = null
  const state = writable<{ phase: Phase; take: Take | null; ready: boolean }>({
    phase,
    take,
    ready,
  })
  let preview: HTMLCanvasElement | undefined, output: HTMLCanvasElement | undefined
  let stop: ReturnType<typeof captureVideo> | undefined
  let timeout: ReturnType<typeof setTimeout> | undefined
  let requested = false,
    disposed = false
  function update(next: Phase) {
    phase = next
    state.set({ phase, take, ready })
  }
  function clear() {
    if (take) URL.revokeObjectURL(take.url)
    take = null
  }
  function finish(blob: Blob | null) {
    clearTimeout(timeout)
    stop = undefined
    output = undefined
    if (disposed) return
    if (blob) {
      clear()
      take = {
        url: URL.createObjectURL(blob),
        extension: blob.type.startsWith('video/mp4') ? 'mp4' : 'webm',
      }
    }
    update(blob ? 'idle' : 'error')
  }
  function end(discard = false) {
    if (phase !== 'recording') return
    clearTimeout(timeout)
    update('saving')
    stop?.(discard)
  }
  function start(seconds: number) {
    if (stop || disposed || !preview || !ready || requested) return false
    try {
      output = document.createElement('canvas')
      output.width = preview.width
      output.height = preview.height
      const context = output.getContext('2d', { alpha: false })!
      // Seed the frame before captureStream, then mark the canvas dirty for the first sample.
      context.drawImage(preview, 0, 0)
      stop = captureVideo(output, videoType(), finish)
      context.drawImage(preview, 0, 0)
      timeout = setTimeout(() => end(), Math.min(seconds, 60) * 1000)
      update('recording')
      return true
    } catch {
      if (stop) stop(true)
      else finish(null)
      return false
    }
  }
  return {
    subscribe: state.subscribe,
    shot,
    start,
    end,
    get requested() {
      return requested
    },
    preview(canvas: HTMLCanvasElement, framing: Framing) {
      preview = canvas
      Object.assign(shot, framing)
      ready = false
      update(phase)
      requested = true
      return {
        destroy() {
          preview = undefined
          requested = false
          ready = false
        },
      }
    },
    draw(canvas: HTMLCanvasElement) {
      try {
        if (preview) {
          requested = false
          paintShot(preview, canvas, shot)
          if (!ready) {
            ready = true
            update(phase)
          }
        }
        if (phase === 'recording' && output) paintShot(output, canvas, shot)
      } catch {
        requested = false
        if (stop) end(true)
        else update('error')
      }
    },
    destroy() {
      disposed = true
      clearTimeout(timeout)
      stop?.(true)
      clear()
    },
  }
}
export type ReplayDirector = ReturnType<typeof createReplayDirector>
