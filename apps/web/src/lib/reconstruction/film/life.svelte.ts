import { smooth } from './model'
import type { Player } from './player.svelte'

// A shared clock keeps people in step across views. Scrubbing, takes and
// comparisons use only the explicit timeline, including when rewinding.
export function atmosphere(p: Player, enabled: () => boolean) {
  let time = $state(0),
    lift = $state(0)
  const living = $derived(
    p.life && p.mode !== 'overview' && p.progress === 0 && !p.trip && p.take < 0 && !p.running,
  )
  $effect(() => {
    if (
      !enabled() ||
      p.take >= 0 ||
      p.panel ||
      p.running ||
      p.atlas ||
      !(p.mode === 'overview' || living)
    )
      return
    let id = 0,
      previous = performance.now()
    function drift(now: number) {
      id = requestAnimationFrame(drift)
      if (now - previous < 1000 / 24) return
      if (!document.hidden) time += Math.min(0.1, (now - previous) / 1000)
      previous = now
    }
    id = requestAnimationFrame(drift)
    return () => cancelAnimationFrame(id)
  })
  $effect(() => {
    const to = p.atlas ? 1 : 0
    if (!enabled()) {
      lift = 0
      return
    }
    let id = 0,
      from = 0,
      start = 0
    function fly(now: number) {
      if (!start) {
        start = now
        from = lift
      }
      const t = Math.min(1, (now - start) / 820)
      lift = from + (to - from) * smooth(t)
      if (t < 1 && from !== to) id = requestAnimationFrame(fly)
    }
    id = requestAnimationFrame(fly)
    return () => cancelAnimationFrame(id)
  })
  return {
    get time() {
      return time
    },
    get idle() {
      return living && enabled() ? time : undefined
    },
    get lift() {
      return lift
    },
  }
}
