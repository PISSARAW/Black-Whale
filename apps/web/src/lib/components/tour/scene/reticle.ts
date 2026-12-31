import type { SceneSession } from './session'

export function createReticle(session: Pick<SceneSession, 'picking' | 'time' | 'host' | 'levels'>) {
  const { picking, time, host, levels } = session

  function target() {
    const faced = picking.facing()
    const id = faced?.id ?? null
    if (id !== time.aimedId) {
      time.aimedId = id
      host.bindings.aimedAt = faced
    }
    const solid = picking.facingSolid()
    const solidId = solid?.id ?? null
    if (solidId !== time.aimedSolidId) {
      time.aimedSolidId = solidId
      host.bindings.aimedSolidAt = solid
    }
    return solid
  }
  function detail() {
    const solid = target()
    const detail = picking.detailUnder(levels.visible, picking.RETICLE, !!solid)
    if ((detail?.id ?? null) !== (host.bindings.aimedDetailAt?.id ?? null))
      host.bindings.aimedDetailAt = detail
  }
  function canClearTarget(nenCanTarget: boolean) {
    return (
      !host.options.aiming &&
      !nenCanTarget &&
      (time.aimedId !== null || time.aimedSolidId !== null || host.bindings.aimedDetailAt !== null)
    )
  }
  function poll() {
    // The reticle is polled rather than traced every frame: it walks the
    // floor plan, and nothing about it changes in a sixtieth of a second.
    const nenCanTarget = host.effectiveNen.mode !== 'zetsu'
    if ((host.options.aiming || nenCanTarget) && ++time.sinceAim >= 6) {
      time.sinceAim = 0
      detail()
    } else if (canClearTarget(nenCanTarget)) {
      time.aimedId = null
      host.bindings.aimedAt = null
      time.aimedSolidId = null
      host.bindings.aimedSolidAt = null
      host.bindings.aimedDetailAt = null
    }
  }
  return function reticle() {
    poll()
    // And the card, on the same slow poll and for the same reason: a hand
    // lying on a table is not going anywhere between two frames. Traced
    // rather than walked — see `whatIsUnder` — and skipped outright where
    // nothing was handed over, which is everywhere but Morena's table.
    if (host.options.onPick && ++time.sincePick >= 6) {
      time.sincePick = 0
      const picked = picking.whatIsUnder(
        picking.pointerIsHeld() || host.bindings.touch ? picking.RETICLE : picking.cursor,
      )
      if (picked !== host.bindings.aimedExtra) host.bindings.aimedExtra = picked
    }
  }
}
