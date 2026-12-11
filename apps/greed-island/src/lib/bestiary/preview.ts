import type { Group } from 'three'
import type { CreatureCue, CreatureId } from './creatures'
import { createCreatureMotion } from './motion'

export function createCreaturePreview(
  model: Group,
  id: CreatureId,
  { draw: render, onPreference }: { draw: () => void; onPreference: (reduced: boolean) => void },
) {
  const rig = createCreatureMotion(model, id)
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new AbortController()
  let frame = 0
  let idle = false
  let job: { pose: (phase: number) => void; start: number } | undefined

  function updatePose(now: number) {
    if (preference.matches) job = undefined
    if (job) {
      const phase = Math.max(0, (now - job.start) / rig.duration)
      job.pose(phase)
      if (phase >= 1) job = undefined
    } else if (idle && !preference.matches) rig.idle(now / 1000)
    else rig.reset()
  }

  function draw(now: number) {
    frame = 0
    if (document.hidden) return
    updatePose(now)
    render()
    if (job || (idle && !preference.matches)) requestDraw()
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function play(pose: (phase: number) => void, start = performance.now()) {
    job = { pose, start }
    requestDraw()
  }

  function syncPreference() {
    onPreference(preference.matches)
    requestDraw()
  }

  syncPreference()
  document.addEventListener('visibilitychange', requestDraw, {
    signal: lifetime.signal,
  })
  preference.addEventListener('change', syncPreference, {
    signal: lifetime.signal,
  })

  return {
    play: (cue: CreatureCue, start?: number) => play(rig.react(cue), start),
    locomote: () => play(rig.locomote),
    setIdle(enabled: boolean) {
      idle = enabled
      requestDraw()
    },
    dispose() {
      cancelAnimationFrame(frame)
      lifetime.abort()
    },
  }
}
