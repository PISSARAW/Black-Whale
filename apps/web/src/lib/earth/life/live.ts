import { clock, release } from './clock'
import { settings } from './settings'
import { lights } from './lights'
import { sky } from './sky'
import { region } from '../nature/region'
import type { Atlas, Pose, Size } from '../types'
import type { Project } from '../sphere'
export function live(atlas: Atlas, refresh: () => void) {
  const state = region(atlas),
    timer = clock(state),
    cities = lights(atlas),
    air = sky(state)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0,
    last = 0,
    activity = true
  const unsubscribe = settings(state).subscribe((value) => {
    activity = value.activity
    refresh()
  })
  function run(now: number) {
    timer.tick(now, false)
    if (state.auto && !timer.synchronized && now - last > 350) {
      last = now
      refresh()
    }
    frame = requestAnimationFrame(run)
  }
  function resume() {
    cancelAnimationFrame(frame)
    timer.tick(performance.now(), true)
    if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(run)
  }
  document.addEventListener('visibilitychange', resume)
  reduced.addEventListener('change', resume)
  resume()
  return {
    seek(hours?: number) {
      timer.seek(hours)
      refresh()
    },
    paint(c: CanvasRenderingContext2D, project: Project, view: { pose: Pose; size: Size }) {
      air(c, view, timer.time)
      if (activity) cities(c, project, { zoom: view.pose.zoom, time: timer.time })
    },
    destroy() {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', resume)
      reduced.removeEventListener('change', resume)
      unsubscribe()
      release(state)
    },
  }
}
