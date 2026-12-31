import { spaceAt } from '$lib/tour/blueprint'
import { GrimmelView } from '$lib/tour/GrimmelView'
import {
  exchangeGrimmelBodies,
  grimmelArcher,
  grimmelFacing,
  GRIMMEL_DRAW_SECONDS,
  GRIMMEL_IMPACT_SECONDS,
} from '$lib/tour/grimmel'
import { loostAnArrow } from '$lib/audio/hatsuSounds'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'

export function createArchery(
  session: Pick<SceneSession, 'host' | 'actors' | 'visitor' | 'picking' | 'time' | 'view'>,
) {
  const { host, view, visitor, actors, picking } = session
  function grimmelTarget(id: string) {
    const seen = host.options.extras.find((each) => each.id === id)
    const actor = actors.apparitions[id]
    if (
      !seen?.human ||
      seen.human.pose === 'fallen' ||
      !actor ||
      seen.tierId !== visitor.currentTierId
    )
      return null
    const plan = host.options.ship.plans.get(visitor.currentTierId)
    if (!plan) return null
    const p = actor.root.position
    const at: Vec2 = [p.x, p.z]
    const room = spaceAt(plan, at)
    if (!room) return null
    return { ...seen, at, y: p.y, spaceId: room.id }
  }

  function cancelGrimmel() {
    visitor.grimmelShot = null
    host.hud.grimmelStatus = 'idle'
  }

  function shootGrimmel() {
    if (
      !host.options.grimmelActive ||
      !host.options.grimmelCanCast ||
      host.options.inputDisabled ||
      host.hatsuBlockedByMode() ||
      visitor.grimmelShot
    )
      return
    const id = picking.whatIsUnder(
      picking.RETICLE,
      (id, shown) =>
        shown.tierId === visitor.currentTierId &&
        shown.kind === 'avatar' &&
        shown.root.visible &&
        id.startsWith('cast:') &&
        !id.endsWith(':projection') &&
        Boolean(grimmelTarget(id)),
    )
    if (!id) {
      host.hud.grimmelStatus = 'aim'
      return
    }
    visitor.grimmelShot = { targetId: id, tierId: visitor.currentTierId, age: 0 }
    host.hud.grimmelStatus = 'draw'
  }

  function settle(delta: number) {
    if (visitor.grimmelSettle > 0) {
      visitor.grimmelSettle = Math.max(0, visitor.grimmelSettle - delta)
      if (visitor.grimmelSettle === 0 && host.hud.grimmelStatus === 'impact')
        host.hud.grimmelStatus = 'idle'
    }
  }
  function shouldCancel(shot: NonNullable<typeof visitor.grimmelShot>) {
    return (
      shot.tierId !== visitor.currentTierId ||
      !host.options.grimmelActive ||
      (shot.age < GRIMMEL_DRAW_SECONDS &&
        (!host.options.grimmelCanCast || host.options.inputDisabled || host.hatsuBlockedByMode()))
    )
  }
  function stepGrimmel(delta: number) {
    settle(delta)
    const shot = visitor.grimmelShot
    if (!shot) return
    if (shouldCancel(shot)) return cancelGrimmel()
    const target = grimmelTarget(shot.targetId)
    const plan = host.options.ship.plans.get(visitor.currentTierId)
    const origin = plan && spaceAt(plan, visitor.pointer)
    if (!target || !origin) {
      cancelGrimmel()
      return
    }
    const nextAge = shot.age + delta
    if (shot.age < GRIMMEL_DRAW_SECONDS && nextAge >= GRIMMEL_DRAW_SECONDS) {
      loostAnArrow()
      host.hud.grimmelStatus = 'flight'
    }
    shot.age = nextAge
    if (nextAge < GRIMMEL_IMPACT_SECONDS) return
    impact(origin.id, target)
  }
  function impact(spaceId: string, target: NonNullable<ReturnType<typeof grimmelTarget>>) {
    const from = visitor.pointer
    const possession = exchangeGrimmelBodies(
      host.options.grimmelPossession,
      {
        spaceId,
        tierId: visitor.currentTierId,
        at: from,
        y: visitor.ground,
        heading: visitor.yaw + Math.PI,
      },
      target,
    )
    visitor.grimmelShot = null
    session.time.velocity = [0, 0]
    visitor.goTo(target.spaceId, {
      at: target.at,
      facing: grimmelFacing(target.at, from),
      surfaceHeight: target.y,
    })
    visitor.grimmelSettle = visitor.GRIMMEL_SETTLE_SECONDS
    host.hud.grimmelStatus = 'impact'
    host.options.onGrimmelImpact?.(possession)
  }

  function archer() {
    return (
      host.options.grimmelPossession?.body ??
      grimmelArcher({
        spaceId:
          spaceAt(host.options.ship.plans.get(visitor.currentTierId)!, visitor.pointer)?.id ?? '',
        tierId: visitor.currentTierId,
        at: visitor.pointer,
        y: visitor.ground,
        heading: visitor.yaw,
      })
    )
  }
  function frameGrimmel() {
    if (!visitor.grimmelShot && visitor.grimmelSettle <= 0) {
      actors.grimmelView?.hide()
      return
    }
    actors.grimmelView ??= new GrimmelView({
      THREE: host.THREE,
      scene: view.scene,
      glow: actors.glow,
    })
    const target = visitor.grimmelShot ? grimmelTarget(visitor.grimmelShot.targetId) : null
    const body = archer()
    actors.grimmelView.update({
      camera: view.camera,
      body,
      target: target ? new host.THREE.Vector3(target.at[0], target.y + 1.27, target.at[1]) : null,
      shotAge: visitor.grimmelShot?.age ?? null,
      settle: visitor.grimmelSettle,
    })
  }
  return {
    cancelGrimmel,
    shootGrimmel,
    stepGrimmel,
    frameGrimmel,
  }
}
