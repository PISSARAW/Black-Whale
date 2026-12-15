import type { Match } from './razor'
import { gymMatch, type GymMatch } from './razorGymMatch'

export type RazorStart = { match: Match; onResult: () => void }
export type CourtSessionView = ReturnType<GymMatch['view']> & { mouseLocked: boolean }

export function makeRazorSession({ match, onResult }: RazorStart) {
  const play = gymMatch(match)
  const held = new Set<string>()
  let previous = 0
  let updated = -Infinity
  let settled = false
  let listener: ((view: CourtSessionView) => void) | undefined
  function movement(yaw: number) {
    const side = Number(held.has('right')) - Number(held.has('left'))
    const forward = Number(held.has('up')) - Number(held.has('down'))
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    return { x: c * side + s * forward, z: s * side - c * forward }
  }

  return {
    match,
    play,
    held,
    paused: false,
    yaw: 0,
    pitch: -0.085,
    mouseLocked: false,
    look(dx: number, dy: number) {
      this.yaw += dx * 0.004
      this.pitch = Math.max(-0.74, Math.min(0.47, this.pitch - dy * 0.004))
    },
    dodge() {
      const direction = movement(this.yaw)
      play.dodge(
        direction.x || direction.z ? direction : { x: Math.cos(this.yaw), z: Math.sin(this.yaw) },
      )
    },
    defend(nen = false) {
      const { phase, heavyIncoming, trio } = play.view()
      if (phase === 'return') play.prepareGum()
      else if (!nen) play.prepareReception()
      else if (heavyIncoming && !trio) play.formTrio()
    },
    subscribe(update: (view: CourtSessionView) => void) {
      listener = update
      update({ ...play.view(), mouseLocked: this.mouseLocked })
      return () => {
        if (listener === update) listener = undefined
      }
    },
    step(now: number) {
      const elapsed = () => {
        const dt =
          previous && !this.paused && !document.hidden ? Math.min((now - previous) / 1000, 0.1) : 0
        return dt
      }
      const dt = elapsed()
      previous = now
      if (dt && !match.winner) play.step({ dt, ...movement(this.yaw) })
      const view = play.view()
      const finished = match.winner && !settled
      if (finished || now - updated >= 45) {
        updated = now
        listener?.({ ...view, mouseLocked: this.mouseLocked })
      }
      if (finished) {
        settled = true
        onResult()
      }
      return { view, dt }
    },
  }
}
export type RazorSession = ReturnType<typeof makeRazorSession>
