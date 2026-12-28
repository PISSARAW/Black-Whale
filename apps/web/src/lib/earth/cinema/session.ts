import { get } from 'svelte/store'
import { settings } from '../life/settings'
import { region } from '../nature/region'
import type { Atlas } from '../types'
import type { Viewer } from '../viewer'
import type { Shot } from './shot'
export type Light = 'day' | 'night' | 'mist' | 'cycle'
export function session(atlas: Atlas, viewer: Viewer, light: Light) {
  const controls = settings(region(atlas))
  const saved = get(controls)
  controls.set({
    ...saved,
    night: light === 'night',
    rain: light === 'mist',
    auto: light === 'cycle',
  })
  let raf = 0
  function pause() {
    cancelAnimationFrame(raf)
  }
  function play(
    track: (seconds: number) => Shot,
    options: { duration: number; speed: number; start: number },
    progress: (n: number, finished: boolean) => void,
  ) {
    pause()
    const start = performance.now()
    function tick(now: number) {
      const t = Math.min(
        options.duration,
        options.start + (Math.max(0, now - start) * options.speed) / 1000,
      )
      viewer.direct(track(t))
      progress(t, t >= options.duration)
      if (t < options.duration) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  return {
    play,
    pause,
    close() {
      pause()
      viewer.direct()
      controls.set(saved)
    },
  }
}
