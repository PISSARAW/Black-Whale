import { touchDisplacement, touchKind, touchTurn } from '$lib/tour/auraTouch'
import { aimedSolid, aimedSpace } from '$lib/tour/targeting'
import { solidById } from '$lib/tour/techniques/world'
import { reachOf } from '$lib/tour/techniques/limits'
import { applyTourSolidChange } from '$lib/tour/laplaceWorldPatch'
import { tourPicking } from '../tourPicking'
import { playNenObjectSound } from '$lib/audio/nenSounds'
import type { SceneSession } from './session'

export function createScenePicking(
  session: Pick<SceneSession, 'host' | 'view' | 'chains' | 'visitor' | 'levels' | 'actors'>,
) {
  const { host, view, levels, visitor, actors, chains } = session
  function syncFlash() {
    if (!host.options.flash || !view.hatsuEffects.play(host.options.flash)) return
    if (!host.options.laplace && host.options.flash.kind === 'rewind')
      view.hatsuEffects.startRewind()
    if (host.options.flash.kind === 'lash') {
      chains.lashing =
        host.options.flash.tierId === visitor.currentTierId
          ? { at: host.options.flash.at, y: host.options.flash.y, through: 0 }
          : null
    }
  }
  /** Plays the blast or the punch out, and puts it away when it is over. */
  const facing = () =>
    levels.activePlan
      ? aimedSpace(levels.activePlan, {
          at: visitor.pointer,
          heading: visitor.yaw,
          range: reachOf(host.options.world.body),
        })
      : null
  const facingSolid = () => {
    const plan = host.options.ship.plans.get(visitor.currentTierId)
    return plan
      ? aimedSolid({ ship: host.options.ship, world: host.options.world }, plan, {
          at: visitor.pointer,
          heading: visitor.yaw,
          range: Math.max(reachOf(host.options.world.body) / 2, host.effectiveNen.en?.radius ?? 0),
        })
      : null
  }

  function targetUnderHand() {
    const aimed = host.bindings.aimedSolidAt ?? facingSolid()
    if (!aimed) return null
    return solidById(host.options.ship, host.options.world, aimed.id) ?? aimed
  }
  type Target = NonNullable<ReturnType<typeof targetUnderHand>>
  function touch(target: Target, kind: ReturnType<typeof touchKind>) {
    if (kind === 'channel' && !host.effectiveNen.shu.includes(target.id)) {
      host.useNen({ type: 'SHU', objectId: target.id, on: true })
    }
    if (kind !== 'sense') {
      const dx = target.at[0] - visitor.pointer[0]
      const dz = target.at[1] - visitor.pointer[1]
      const distance = Math.max(0.001, Math.hypot(dx, dz))
      const force = touchDisplacement(
        kind,
        host.effectiveNen,
        host.effectiveNen.shu.includes(target.id),
      )
      const held = host.options.world.solids[target.id] ?? {}
      applyTourSolidChange(
        () => host.options.world.solids,
        {
          id: target.id,
          next: {
            ...held,
            at: [target.at[0] + (dx / distance) * force, target.at[1] + (dz / distance) * force],
            rotation: target.rotation + touchTurn(kind),
          },
        },
        host.options.laplace,
      )
    }
  }
  host.hud.interactWithNen = () => {
    if (host.effectiveNen.mode === 'zetsu' || !host.options.awakened) return
    const target = targetUnderHand()
    if (!target) return
    const kind = touchKind(host.effectiveNen)
    touch(target, kind)
    const contact = {
      id: target.id,
      at: target.at,
      y: visitor.ground + target.base,
      size: target.size,
      height: target.height,
    }
    const showContact = () => {
      playNenObjectSound(kind)
      view.nenAura.interact(contact, kind)
    }
    showContact()
    host.options.laplace?.gesture()
    if (kind !== 'sense') host.options.laplace?.recordCue('OBJECT', target.id)
    host.options.laplace?.record(showContact)
  }

  // ── What the hand can reach ──────────────────
  //
  // The one thing in the walk that is picked rather than computed. Every
  // other question the reticle asks — which room, which solid — is answered
  // by walking the deck plan, because a room is a polygon on a floor and a
  // ray is a needlessly exact way of asking. A card is not on any plan: it
  // is eleven centimetres of table a metre from a seated eye, and half a
  // degree either way is a different card. So this traces the ray.
  //
  // Only what the page marked `pick` is in the running, which is normally
  // nothing at all: the walk hands nothing over, and the raycaster is handed
  // an empty list and never runs.

  const picker = new host.THREE.Raycaster()
  /** The middle of the screen, where a held pointer is always looking. */
  const RETICLE = new host.THREE.Vector2(0, 0)

  /** And where a free cursor is, in clip space, for a page that has one. */
  const cursor = new host.THREE.Vector2()

  /** The cursor, or a finger, in the clip space the raycaster wants. */
  function aimFrom(clientX: number, clientY: number) {
    const box = host.canvas?.getBoundingClientRect()
    if (!box || !box.width || !box.height) return cursor
    cursor.set(
      ((clientX - box.left) / box.width) * 2 - 1,
      -((clientY - box.top) / box.height) * 2 + 1,
    )
    return cursor
  }

  /** Whether the pointer is the scene's, which decides where it is pointing. */
  const pointerIsHeld = () => document.pointerLockElement === host.canvas

  const { whatIsUnder, detailUnder } = tourPicking(picker, view.camera, actors.apparitions)
  /** Take hold of what is under a gesture, and say whether anything was. */
  function takeWhatIsUnder(aim: import('three').Vector2): boolean {
    if (!host.options.onPick) return false
    const picked = whatIsUnder(aim)
    if (!picked) return false
    host.bindings.aimedExtra = picked
    host.options.onPick(picked)
    return true
  }
  return {
    syncFlash,
    facing,
    facingSolid,
    picker,
    RETICLE,
    focusDistance: 10,
    cursor,
    aimFrom,
    pointerIsHeld,
    whatIsUnder,
    detailUnder,
    takeWhatIsUnder,
  }
}
