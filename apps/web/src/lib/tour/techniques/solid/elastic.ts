import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { galleryFakeCanCloseBook, galleryFakeTouch } from '../../galleryFake'
import { pointInPolygon, structureFootprint } from '../../geometry'
import type { Structure, Vec2 } from '@black-whale/scene-kit/tour/types'
import { aimGum, gumLanding, gumTension } from '../../gum'
import { ripperIsCharged, ripperReach, ripperShatters } from '../../ripper'
import { nextForgery, takesAMask } from '../../texture'
import { solidById, solidNow } from '../world'
import {
  withHold,
  clearanceOf,
  VISITOR_CLEARANCE,
  shove,
  STAMP_LIMIT,
  stampedPuppets,
  lockedPuppets,
  orderThePuppets,
} from '../movement'
import { type SolidCast } from '../solidContext'
import { FAKE_HOURS } from '../limits'

export const elasticSolidCasts = {
  // Bungee Gum on a solid. The filament goes out of the wrist and takes hold;
  // cast at the same thing again it contracts and the thing crosses the room,
  // because that is the gesture ch. 39 draws first. The arithmetic — where a
  // thing comes to rest, and how much the strand is holding — is `gum.ts`'s;
  // all that happens here is the ship's own objection, which is that a cabinet
  // cannot be dragged through a bulkhead.
  elastic: ({ world, ship, structure, hold, id, at, standingIn }) => {
    const now = solidNow(structure, hold)
    const act = aimGum({
      strand: world.gum,
      solidId: id,
      at,
      anchorAt: now.at,
      clearance: clearanceOf(now) + VISITOR_CLEARANCE,
      together: standingIn === structure.spaceId,
    })
    if (act.act === 'stick') {
      return {
        world: { ...world, gum: { solidId: id, rest: act.rest } },
        report: { kind: 'gum-set', solidId: id, metres: act.rest },
      }
    }
    if (act.act === 'taut') {
      return {
        world,
        report: { kind: 'gum-taut', solidId: id, tension: gumTension(world.gum!, act.metres) },
      }
    }
    if (act.act === 'reel') {
      const room = ship.spaces.get(structure.spaceId)
      const outline = structureFootprint({ ...now, at: act.landing })
      const fits = room && outline.every((corner) => pointInPolygon(corner, room.footprint))
      const drawn = Math.hypot(now.at[0] - at[0], now.at[1] - at[1])
      return {
        world: { ...withHold(world, id, fits ? { at: act.landing } : {}), gum: null },
        report: {
          kind: 'gum-reeled',
          solidId: id,
          metres: fits ? act.metres : 0,
          tension: gumTension(world.gum!, drawn),
        },
      }
    }
    // A second solid with the first still stuck: the strand joins the two and
    // lets go of the wrist, which is the other half of what ch. 39 draws.
    const anchorId = world.gum!.solidId
    const anchor = solidById(ship, world, anchorId)
    const reached = Math.hypot(now.at[0] - at[0], now.at[1] - at[1])
    if (!anchor) {
      return {
        world: { ...world, gum: { solidId: id, rest: reached } },
        report: { kind: 'gum-set', solidId: id, metres: reached },
      }
    }
    const anchorNow = solidNow(anchor, world.solids[anchorId])
    const landing = gumLanding({
      at: anchorNow.at,
      anchorAt: now.at,
      clearance: clearanceOf(anchorNow) + clearanceOf(now),
    })
    const room = ship.spaces.get(structure.spaceId)
    const outline = structureFootprint({ ...now, at: landing })
    const fits = room && outline.every((corner) => pointInPolygon(corner, room.footprint))
    return {
      world: { ...withHold(world, id, fits ? { at: landing } : {}), gum: null },
      report: { kind: 'gum-pulled', solidId: id, otherId: anchorId },
    }
  },

  // Only the look changes; the thing underneath goes on being what it was,
  // and goes on stopping you exactly where it did.
  //
  // And the change leaves nothing to find. The crate that becomes an armchair
  // in ch. 61 is an armchair to the room and to Gyo alike — see `texture.ts` —
  // so the hold carries the fact that this face is forged and the scene draws
  // no aura for it. What gives it away is the touch, which here is the solid
  // going on measuring, blocking and citing exactly what it always did.
  disguise: ({ world, structure, hold, id }) => {
    // The limit stated in the same breath as the technique: a flat surface, and
    // a limited one. A pillar has no flat face and a rail is a bent bar, so the
    // key comes back with the condition rather than doing nothing — the refusal
    // is a fact about Texture Surprise and the silence was not.
    const face = hold?.kind ?? structure.kind
    if (!takesAMask(face)) return { world, report: { kind: 'mask-refused', solidId: id } }
    const next = nextForgery(face)
    return {
      world: withHold(world, id, { kind: next, forged: true }),
      report: { kind: 'forged', solidId: id, as: next },
    }
  },

  /**
   * Fun Fun Cloth: the thing goes into the cloth, and the cloth goes with you.
   *
   * The walk used to shrink a solid where it stood, which is the one thing
   * ch. 372 does not draw: what it draws is furniture *leaving the room* in
   * Chrollo's hand and coming out again somewhere else, the size it was. So the
   * wrap takes it out of the room it was in, and the unwrap puts it down where
   * the visitor is standing — not where it started.
   *
   * Nothing is ever damaged by any of it. That is the cloth's own rule, and it
   * is kept here by there being no code that could do otherwise: the wrap
   * changes `pocketed` and `scale`, and the unwrap changes them back and moves
   * the thing. Nothing touches `hits`, `gone`, `squash` or anything else a
   * technique uses to hurt a solid.
   */
  pocket: ({ world, hold, id, at, standingIn }) => {
    if (hold?.pocketed) {
      if (!standingIn) return { world, report: { kind: 'no-target' } }
      return {
        world: withHold(world, id, {
          pocketed: false,
          scale: 1,
          squash: 1,
          at,
          spaceId: standingIn,
        }),
        report: { kind: 'unwrapped', solidId: id, spaceId: standingIn },
      }
    }
    return {
      world: withHold(world, id, { pocketed: true, scale: 0.25, squash: 0.25 }),
      report: { kind: 'wrapped', solidId: id },
    }
  },

  // The stamp is not a push: it is a 人 put on a head, and the thing wearing it
  // does what it is told afterwards. Three clicks, three states — stamp a solid
  // that has none, lock or unlock one that has, and once twenty are wearing it
  // a click on anything else is the order rather than a twenty-first stamp.
  command: ({ world, ship, structure, hold, id }) => {
    if (hold?.stamped) {
      const locked = !hold.locked
      const after = withHold(world, id, { locked })
      return {
        world: after,
        report: {
          kind: 'stamp-locked',
          solidId: id,
          locked,
          locks: lockedPuppets(after).length,
        },
      }
    }

    // The lock is what tells stamping from ordering: turn one and the crowd is
    // closed, so the next cast at anything else is where they are being sent
    // rather than a twenty-first head. Unlock them all and the stamp goes back
    // to taking heads. The walk holds to the web's rule here, because a visitor
    // who has learnt the technique on the archive has learnt it aboard as well.
    if (!lockedPuppets(world).length && stampedPuppets(world).length < STAMP_LIMIT) {
      const after = withHold(world, id, { stamped: true, locked: false })
      return {
        world: after,
        report: { kind: 'stamped', solidId: id, puppets: stampedPuppets(after).length },
      }
    }

    // Otherwise this cast is a place to send them, and the solid under the
    // reticle is the place. It is told the way a room is told.
    const room = ship.spaces.get(structure.spaceId)
    const to = solidNow(structure, hold).at
    return room
      ? orderThePuppets(world, room, to)
      : { world, report: { kind: 'no-lock', stamped: stampedPuppets(world).length } }
  },

  clone: ({ world, ship, structure, hold, id, heading, at, standingIn }) => {
    const now = solidNow(structure, hold)
    if (!galleryFakeCanCloseBook(world.holding, world.book.bookmark))
      return { world, report: { kind: 'copy-needs-bookmark' } }
    if (!galleryFakeTouch(now, at, standingIn))
      return { world, report: { kind: 'copy-out-of-reach' } }
    const outline = structureFootprint(now)
    let beside: Vec2 | null = null
    for (const offset of [0, -0.5, 0.5, -1.02, 1.02]) {
      const x = Math.cos(heading + offset)
      const z = -Math.sin(heading + offset)
      const across = outline.map(([u, v]) => u * x + v * z)
      const step = Math.max(...across) - Math.min(...across) + 0.12
      beside = shove(ship, { structure, hold }, [x * step, z * step])
      if (beside) break
    }
    if (!beside) return { world, report: { kind: 'copy-no-space' } }
    const copyId = `${id}::fake${world.copies.length + 1}`
    const copy: Structure = { ...now, id: copyId, at: beside }
    return {
      world: {
        ...world,
        copies: [...world.copies, copy],
        solids: { ...world.solids, [copyId]: { copyOf: id, life: FAKE_HOURS } },
      },
      report: { kind: 'copied', solidId: id, hours: FAKE_HOURS },
    }
  },

  puppet: ({ world, id }) => {
    if (world.puppet === id) {
      return {
        world: { ...world, puppet: null },
        report: { kind: 'puppet-released', solidId: id },
      }
    }
    return {
      world: { ...world, puppet: id },
      report: { kind: 'puppeted', solidId: id },
    }
  },

  impact: ({ world, id }) => ({
    world: withHold(world, id, { squash: 0.12 }),
    report: { kind: 'crushed', solidId: id },
  }),

  // A sustained volley: the thing is driven back, and the third burst is the
  // one that ends it.
  barrage: ({ world, ship, structure, hold, id, away }) => {
    const hits = (hold?.hits ?? 0) + 1
    if (hits >= 3) {
      return {
        world: withHold(world, id, { hits, gone: true }),
        report: { kind: 'shattered', solidId: id, by: 'barrage' },
      }
    }
    const landing = shove(ship, { structure, hold }, away(2))
    return {
      world: withHold(world, id, landing ? { hits, at: landing } : { hits }),
      report: { kind: 'volley', solidId: id, hits },
    }
  },

  windup: ({ world, ship, structure, hold, id, away }) => {
    // The refusal its own bearer names: calibration is the weak point, and an
    // arm that has not been turned has nothing in it to let go of. Shown with
    // its condition rather than swallowed — see `ripper.ts`.
    if (!ripperIsCharged(world.windup)) {
      return { world, report: { kind: 'not-wound', solidId: id } }
    }

    const turns = world.windup
    const metres = ripperReach(turns)
    const landing = shove(ship, { structure, hold }, away(metres))

    // Ch. 226's one figure: fifteen turns, and what fifteen turns did to a body
    // that was not going to be moved by being pushed. At or over it the thing
    // is broken rather than relocated, and the arm is empty either way — the
    // charge does not divide, which is the whole reason guessing wrong is
    // expensive.
    if (ripperShatters(turns)) {
      return {
        world: { ...withHold(world, id, { gone: true }), windup: 0 },
        report: { kind: 'shattered', solidId: id, by: 'windup' },
      }
    }

    return {
      world: { ...withHold(world, id, landing ? { at: landing } : {}), windup: 0 },
      report: { kind: 'launched', solidId: id, metres: landing ? metres : 0 },
    }
  },

  staff: ({ world, ship, structure, hold, id, away }) => {
    const now = solidNow(structure, hold)
    const landing = shove(ship, { structure, hold }, away(1.5))
    return {
      world: withHold(world, id, {
        rotation: now.rotation + 25,
        ...(landing ? { at: landing } : {}),
      }),
      report: { kind: 'struck', solidId: id },
    }
  },
} satisfies Partial<Record<HatsuInteractionKind, SolidCast>>
