import { positionHeldFlute } from '$lib/tour/heldFlute'
import type { SceneSession } from './session'
import type { MotionTable } from './actorFrame'

export function createCreatureMotion(
  session: Pick<SceneSession, 'host' | 'view' | 'controls' | 'visitor' | 'chains'>,
): MotionTable {
  const { host, view, visitor, chains } = session
  /** Where the insect has been told to be, held once rather than per frame. */
  const FLY_TO = new host.THREE.Vector3()
  return {
    fume({ phase, held }) {
      held.root.position.set(
        held.at[0] + Math.sin(phase * 0.21 + held.stage) * held.spread,
        held.y + Math.sin(phase * 0.27 + held.stage * 1.3) * 0.45,
        held.at[1] + Math.sin(phase * 0.17 + held.stage * 1.9) * held.spread,
      )
      held.root.scale.setScalar(1 + Math.sin(phase * 0.35 + held.stage) * 0.2)
    },

    // Marayam's does not move: it is sitting in the way, and a beast that
    // paced would be a beast you could time. It breathes, it follows you
    // round the room with its head, and it opens its jaws when somebody
    // tries the door — `roaring` is the clock the walk sets on that, and
    // it is the only animation in the scene that is triggered rather than
    // ambient.
    dragon({ phase, held }) {
      held.root.position.set(held.at[0], held.y, held.at[1])
      held.root.rotation.y = (held.stage * Math.PI) / 180
      if (!held.turns) return
      // The head turns to whoever is in the room with it, in the group's
      // own frame, and never further than a neck goes.
      const toward =
        Math.atan2(
          view.camera.position.x - held.root.position.x,
          view.camera.position.z - held.root.position.z,
        ) - held.root.rotation.y
      const wrapped = Math.atan2(Math.sin(toward), Math.cos(toward))
      held.turns.rotation.y = Math.max(-1.1, Math.min(1.1, wrapped))
      held.turns.rotation.x = Math.sin(phase * 0.6) * 0.05
      const jaw = held.turns.getObjectByName('jaw')
      if (jaw) {
        // Open on the roar, shut the rest of the time. The roar runs
        // itself down, so nothing has to remember to close it.
        const open =
          session.controls.roaring > 0
            ? Math.sin((1 - session.controls.roaring / session.controls.ROAR_SECONDS) * Math.PI)
            : 0
        jaw.rotation.x = 0.15 + open * 0.7
        jaw.position.y = -held.size * (0.26 + open * 0.18)
      }
    },

    // The guardian and the small replicas retain the same upright mouse anatomy.
    sprite({ held }) {
      held.root.position.set(held.at[0], held.y, held.at[1])
      held.root.rotation.y = Math.atan2(
        view.camera.position.x - held.root.position.x,
        view.camera.position.z - held.root.position.z,
      )
    },

    'tyson-guardian'({ phase, held }) {
      const sin = Math.sin(visitor.yaw)
      const cos = Math.cos(visitor.yaw)
      held.root.position.set(
        view.camera.position.x + cos * 1.15,
        view.camera.position.y + 0.08 + Math.sin(phase * 1.1) * 0.05,
        view.camera.position.z - sin * 1.15,
      )
      // Facing back at the visitor: the eye is built looking down +Z, so
      // it is turned to the camera rather than away with it.
      held.root.rotation.set(0, visitor.yaw + Math.PI / 2, 0)
      const wings = held.turns
      if (wings) {
        wings.children.forEach((wing, i) => {
          wing.rotation.z = Math.sin(phase * 5 + i * Math.PI) * 0.5
        })
      }
    },

    wog({ phase, held }) {
      const sin = Math.sin(visitor.yaw)
      const cos = Math.cos(visitor.yaw)
      held.root.position.set(
        view.camera.position.x + cos * 0.72,
        view.camera.position.y - 0.08 + Math.sin(phase * 2.1) * 0.035,
        view.camera.position.z - sin * 0.72,
      )
      held.root.rotation.set(0, visitor.yaw + Math.PI / 2, Math.sin(phase * 1.6) * 0.08)
      if (held.turns) {
        held.turns.children.forEach((limb, i) => {
          if (i < 3 || i > 6) return
          limb.rotation.z = Math.sin(phase * 2.4 + i) * 0.18
        })
      }
    },

    flute({ phase, held }) {
      positionHeldFlute(held.root, view.camera.position, {
        yaw: visitor.yaw,
        seconds: phase,
        playing: held.stage > 0,
      })
    },

    bloom({ phase, held }) {
      // Rooted, and swaying from the root: the position is where it grew
      // and never changes, and the whole plant leans on a slow air. Each
      // flower is on its own phase, so a bed of them moves like a bed of
      // them rather than like one flower drawn sixteen times.
      held.root.position.set(held.at[0], held.y, held.at[1])
      held.root.rotation.z = Math.sin(phase * 0.7 + held.stage) * 0.09
      held.root.rotation.x = Math.sin(phase * 0.5 + held.stage * 2) * 0.06
    },

    note({ phase, held }) {
      // Loose in the air and going nowhere in particular: two sines that
      // do not divide into each other, the way the insect drifts, but
      // slow — these were shaken out of an instrument, not flown.
      held.root.position.set(
        held.at[0] + Math.sin(phase * 0.42 + held.stage) * held.spread,
        held.y + Math.sin(phase * 0.65 + held.stage * 1.7) * 0.28,
        held.at[1] + Math.sin(phase * 0.31 + held.stage * 2.3) * held.spread,
      )
      // Face on to whoever is reading them, with a rock of their own:
      // what is written on the air has to be legible from the deck.
      if (held.turns) {
        held.turns.rotation.y = Math.atan2(
          view.camera.position.x - held.root.position.x,
          view.camera.position.z - held.root.position.z,
        )
        held.turns.rotation.z = Math.sin(phase * 0.9 + held.stage) * 0.16
      }
    },

    book({ phase, held }) {
      // Held open in front of the visitor at reading distance and a
      // little below the eye, turned with them: it is the one apparition
      // they are looking *at* rather than looking *for*, so it sits under
      // the reticle without covering it, and breathes the way a thing
      // being carried does.
      const sin = Math.sin(visitor.yaw)
      const cos = Math.cos(visitor.yaw)
      held.root.position.set(
        view.camera.position.x + cos * 0.52,
        view.camera.position.y - 0.42 + Math.sin(phase * 1.6) * 0.008,
        view.camera.position.z - sin * 0.52,
      )
      // A quarter turn off the walk's own yaw, because the book is built
      // with its spine along Z and its pages across X: that puts the left
      // page on the visitor's left. Then it is tipped up towards the face
      // — a book held flat is a book nobody is reading.
      held.root.rotation.set(0, visitor.yaw + Math.PI / 2, 0)
      held.root.rotateX(-0.55)
    },

    puppet({ phase, held }) {
      // Standing, gone, standing again somewhere else in the same room.
      // The clock is hers: a station is held for a few seconds, and the
      // going and the coming back are the same second of it.
      const beat = 5.5
      const step = Math.floor(phase / beat)
      const through = (phase % beat) / beat
      // Where she is this time round: a fixed wander about her station,
      // inside the water the room gave her, so she never stands in steel.
      const angle = step * 2.399963
      const reach = held.spread * (0.35 + ((step * 7) % 5) * 0.13)
      held.root.position.set(
        held.at[0] + Math.cos(angle) * reach,
        held.y,
        held.at[1] + Math.sin(angle) * reach,
      )
      // Gone for the last fifth of the beat, and back for the first: she
      // is not seen arriving or leaving, which is the whole of her.
      const there = through > 0.08 && through < 0.82
      held.root.visible = there
      // And now and then she turns and looks at you. Every third station,
      // which is often enough to notice and seldom enough to be a look.
      const watching = step % 3 === 0
      held.root.rotation.y = watching
        ? Math.atan2(
            view.camera.position.x - held.root.position.x,
            view.camera.position.z - held.root.position.z,
          )
        : angle * 1.7
    },

    // The arm does not move — it is holding something fast, and an arm
    // that swayed would be an arm that had let go. The head does: it
    // watches whoever comes near the thing, breathes on the neck, and
    // tastes the air the way the animal it is drawn as does.
    snake({ held, phase }) {
      held.root.position.set(held.at[0], held.y, held.at[1])
      chains.strungFromTheArm(held, phase)
      if (!held.turns) return
      held.turns.rotation.y =
        Math.atan2(
          view.camera.position.x - held.root.position.x,
          view.camera.position.z - held.root.position.z,
        ) +
        Math.PI +
        Math.sin(phase * 0.7) * 0.22
      held.turns.rotation.z = Math.sin(phase * 0.5) * 0.1
      // Out, held a moment, and back: a flick every two seconds or so,
      // rather than a tongue that is permanently out.
      const tongue = held.turns.getObjectByName('tongue')
      if (tongue) {
        const flick = Math.max(0, Math.sin(phase * 1.5) - 0.62) / 0.38
        tongue.visible = flick > 0
        tongue.scale.setScalar(0.3 + flick * 0.7)
        tongue.rotation.x = Math.sin(phase * 9) * 0.25 * flick
      }
    },

    fish({ phase, held }) {
      // An aquarium: each fish on its own ellipse about the middle of the
      // room, at its own speed and its own depth, nose first.
      const turn = phase * (0.25 + (held.stage % 4) * 0.06) + held.stage
      const reach = held.spread * (0.45 + (held.stage % 3) * 0.22)
      const x = held.at[0] + Math.cos(turn) * reach
      const z = held.at[1] + Math.sin(turn) * reach * 0.7
      held.root.position.set(x, held.y + Math.sin(phase * 0.7 + held.stage) * 0.35, z)
      // Nose along the way it is going: the tail is on +x, so the body
      // points the other way round.
      held.root.rotation.y = -turn + Math.PI / 2
    },

    insect({ delta, phase, held }) {
      // Where it is working, which is not always where it has been told
      // to work: an order to go and film something else is a flight
      // across the room, and the walk has always shown that flight —
      // over Morena's table it is the whole of what a cast looks like,
      // the camera coming down off the deckhead onto her fan. Two
      // seconds or so to cross, which is a fly crossing a room.
      const told = held.flown ?? new host.THREE.Vector3(held.at[0], held.y, held.at[1])
      told.lerp(FLY_TO.set(held.at[0], held.y, held.at[1]), 1 - Math.exp(-delta * 1.6))
      held.flown = told
      // Not a ring: a fly does not orbit. Two sines that do not divide
      // into each other, so it never comes back round the same way, and
      // a fast one on the height because that is what reads as wings.
      held.root.position.set(
        told.x + Math.sin(phase * 1.7) * held.spread,
        told.y + Math.sin(phase * 2.6) * 0.18,
        told.z + Math.sin(phase * 1.1 + 1.3) * held.spread,
      )
      // Nose along the way it is going, which for two sines is where it
      // was a breath ago compared with where it is now.
      held.root.rotation.y =
        Math.atan2(Math.cos(phase * 1.7) * 1.7, Math.cos(phase * 1.1 + 1.3) * 1.1) + Math.PI / 2
      if (held.turns) {
        held.turns.children.forEach((leg, i) => {
          leg.rotation.y = Math.sin(phase * 8 + i * Math.PI) * 0.24
        })
      }
    },
  }
}
