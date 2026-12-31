import { TENTACLES } from '$lib/tour/apparitions'
import { animateDealerFace } from '@black-whale/scene-kit/tour/dealer'
import type { SceneSession } from './session'
import type { MotionTable } from './actorFrame'

export function createObjectMotion(
  session: Pick<SceneSession, 'visitor' | 'view' | 'chains' | 'actors' | 'host'>,
): MotionTable {
  const { visitor, view, chains, actors, host } = session
  return {
    hoover({ phase, held }) {
      // Worn at the hip, on the visitor's right, pointing where they are:
      // it is a thing they are carrying, not a thing in the room.
      const sin = Math.sin(visitor.yaw)
      const cos = Math.cos(visitor.yaw)
      held.root.position.set(
        view.camera.position.x + cos * 0.55 - sin * 0.5,
        view.camera.position.y - 0.85 + Math.sin(phase * 2) * 0.03,
        view.camera.position.z - sin * 0.55 - cos * 0.5,
      )
      held.root.rotation.y = visitor.yaw
    },

    gum({ phase, held }) {
      // A trip-line under tension, and the tension is the point: a strand
      // strung across a coursing and left perfectly still reads as a rod
      // laid on the floor. So it breathes along its own length and
      // shivers a centimetre, which is the whole of what a drawn elastic
      // does while it waits. Small on purpose — In is hiding it, and only
      // Gyo is looking at it at all.
      held.root.scale.x = 1 + Math.sin(phase * 1.7) * 0.015
      held.root.position.y = held.y + Math.sin(phase * 5.5) * 0.012
    },

    bird({ held, seconds }) {
      chains.flyTheBird(held, seconds)
    },

    chain({ held, phase }) {
      chains.swingTheChain(held, phase)
    },

    'vow-heart'({ id, seconds, held }) {
      if (id === 'vow:self') {
        // Worn at the sternum, a little to the left of it, the way the organ
        // is. Nothing about it is aimed and nothing about it swings: it is
        // carried the way the book and the ball are, and it is the only one
        // of the three that is not in a hand.
        const heart = actors.chainAnchor.set(-0.15, -0.228, -0.56)
        held.root.position.copy(view.camera.localToWorld(heart))
      } else {
        // Planted in another person's chest: it stays where the cast
        // landed, at chest height, and faces the visitor.
        held.root.position.set(held.at[0], held.y, held.at[1])
      }
      // Tipped back towards the face, for the same reason the open book
      // is: a thing worn on the chest is looked at from above, and a
      // heart seen from directly overhead is a shape nobody recognises.
      held.root.rotation.set(0, visitor.yaw, 0)
      held.root.rotateX(-0.95)
      // And it beats — twice, the way a heart does, a systole and the
      // smaller one behind it. Struck, it does not: `sworn-struck` is the
      // vow being collected, and the one thing the walk can say about that
      // is the thing that was moving stopping. It is the same sentence the
      // woman opposite is drawn with, and it is deliberate.
      if (held.turns) {
        const beat = (seconds * 1.15) % 1
        const thump = (at: number, width: number) => Math.exp(-((beat - at) ** 2) / width)
        const swell =
          held.stage === 2 ? 0 : (thump(0.06, 0.0025) + thump(0.24, 0.004) * 0.55) * 0.085
        held.turns.scale.setScalar(1 + swell)
      }
    },

    // A card lies where it was put. Nothing else in this list holds
    // perfectly still — everything Nen leaves standing is riding on the
    // air — and that is exactly why a card must: a card that bobbed would
    // be a card nobody had dealt.
    'game-card'({ id, held }) {
      // Except under a finger. A card the visitor is pointing at stands a
      // centimetre off the wood — which is not the card moving, it is the
      // hand about to take it, and it is the only way a table with no
      // cursor on it can say *this one*. It goes down again the moment the
      // reticle leaves, because nothing was played.
      const lifted = held.pick && id === host.bindings.aimedExtra ? 0.012 : 0
      held.root.position.set(held.at[0], held.y + lifted, held.at[1])
    },

    // And the contract, which obeys the same rule for the same reason: a
    // signed one lies in the corner and does not move, because a document
    // that drifted would be a document nobody had put down. Unsigned, it
    // is still aura being held up between two people, so it breathes the
    // way everything else in this list does.
    contract({ phase, held }) {
      const air = held.stage > 0 ? 0 : Math.sin(phase * 0.7) * 0.008
      held.root.position.set(held.at[0], held.y + air, held.at[1])
    },

    // And the woman opposite breathes, and looks at whoever sat down.
    //
    // Both of those are hers to lose, and losing one is the only way a
    // body that is already moving and already facing you can be seen to
    // react. Stage 3 is the room having told her something: the one thing
    // in the room that was moving stops, and a reader who was watching the
    // table rather than the transcript learns that they were seen. Stage 4
    // is Three Monkeys: she keeps breathing and stops finding you, which
    // is a different loss and has to read as one.
    dealer({ phase, held }) {
      const breath = held.stage === 3 ? 0 : Math.sin(phase * 0.5) * 0.012
      held.root.position.set(held.at[0], held.y + breath, held.at[1])
      if (held.stage !== 4) {
        held.facing = Math.atan2(
          view.camera.position.x - held.root.position.x,
          view.camera.position.z - held.root.position.z,
        )
      }
      // Held rather than read back off the mesh: a change of stage rebuilds
      // her, and a rebuilt dealer whose head snapped to due north the
      // instant she was blinded would read as a fault rather than as a
      // woman who has lost you.
      held.root.rotation.y = held.facing ?? 0
      animateDealerFace(held.root, held.stage, phase)
    },

    // ── The Guardian Spirit Beasts ───────────
    //
    // These are the apparitions that have to look alive rather than
    // merely present: everything above them is a mark riding on the air,
    // and an animal that only bobbed would be a prop of an animal.

    // The enormous crown breathes while the hanging hem moves in slow,
    // separate waves: a living curtain rather than a swimming jellyfish.
    medusa({ phase, held }) {
      held.root.position.set(held.at[0], held.y + Math.sin(phase * 0.6) * 0.18, held.at[1])
      const breath = 1 + Math.sin(phase * 0.72) * 0.025
      const canopy = held.root.getObjectByName('camilla-eye-canopy')
      if (canopy) canopy.scale.set(breath, 2 - breath, breath)
      if (!held.turns) return
      held.turns.children.forEach((lobe, i) => {
        const own = phase * 0.8 + (i * Math.PI * 2) / TENTACLES
        lobe.rotation.z = Math.sin(own) * 0.12
        lobe.position.y = -held.size * 1.72 + Math.sin(own) * held.size * 0.07
      })
    },

    // Tserriednich's stands where it last touched something, and looks at
    // whoever is in the room with it.
    chimera({ phase, held }) {
      held.root.position.set(held.at[0], held.y + Math.sin(phase * 0.5) * 0.03, held.at[1])
      held.root.rotation.y = Math.sin(phase * 0.22) * 0.5
      if (held.turns) {
        held.turns.rotation.y =
          Math.atan2(
            view.camera.position.x - held.root.position.x,
            view.camera.position.z - held.root.position.z,
          ) - held.root.rotation.y
        held.turns.rotation.z = Math.sin(phase * 0.7) * 0.12
      }
    },

    // What the third contact left, which does not stay where it was put:
    // whatever this is now, it is not furniture, and furniture is exactly
    // what it would read as if it held still.
    monster({ phase, held }) {
      const turn = phase * 0.3
      held.root.position.set(
        held.at[0] + Math.cos(turn) * held.spread,
        held.y + Math.abs(Math.sin(phase * 1.6)) * 0.14,
        held.at[1] + Math.sin(turn * 1.3) * held.spread,
      )
      held.root.rotation.y = turn * 1.7
    },

    // Tubeppa's sits and breathes. It is the one beast in the walk that
    // does not have to do anything to be doing something — the gas is
    // doing it — so all it does is fill and empty.
    toad({ phase, held }) {
      held.root.position.set(held.at[0], held.y, held.at[1])
      const breath = 1 + Math.sin(phase * 0.9) * 0.06
      held.root.scale.set(breath, 2 - breath, breath)
      held.root.rotation.y = Math.sin(phase * 0.2) * 0.35
    },

    // And the gas it is making: slow, large, going nowhere in particular
    // and swelling as it goes. Three sines that do not divide into each
    // other, so the room never settles into a pattern.
    gas({ phase, held }) {
      held.root.position.set(
        held.at[0] + Math.sin(phase * 0.23 + held.stage) * held.spread,
        held.y + Math.sin(phase * 0.31 + held.stage * 1.4) * 0.4,
        held.at[1] + Math.sin(phase * 0.19 + held.stage * 2.1) * held.spread,
      )
      const swell = 1 + Math.sin(phase * 0.4 + held.stage) * 0.22
      held.root.scale.setScalar(swell)
      held.root.rotation.y = phase * 0.12 + held.stage
    },

    // Zhang Lei's turns, and burns while it turns. The rim and the fire
    // are on separate counts — a corona that rotated with its own wheel
    // would read as a pinwheel rather than as something alight — and the
    // face stays upright, facing whoever is in front of it.
    wheel({ phase, held }) {
      held.root.position.set(held.at[0], held.y + Math.sin(phase * 0.5) * 0.1, held.at[1])
      held.root.rotation.y = Math.atan2(
        view.camera.position.x - held.root.position.x,
        view.camera.position.z - held.root.position.z,
      )
      const spun = held.root.children[0]
      if (spun) spun.rotation.z = phase * 0.35
      const fire = held.root.getObjectByName('corona')
      if (fire) {
        fire.children.forEach((flame, i) => {
          const lick = 1 + Math.sin(phase * 4 + i * 1.7) * 0.4
          flame.scale.set(1, lick, 1)
        })
      }
    },

    // The coin at its mouth: turning on the spot, so it is a disc from one
    // side and an edge from the other, which is what a coin hanging in the
    // air does and what tells it from a plate.
    coin({ phase, held }) {
      held.root.position.set(held.at[0], held.y + Math.sin(phase * 1.2) * 0.06, held.at[1])
      held.root.rotation.y = phase * 1.6
    },

    // Luzurus's crawls on the spot and works its jaw: it has hold of
    // things across the room and is pulling them in, so what it has to
    // look like is something eating rather than something waiting.
    centipede({ phase, held }) {
      held.root.position.set(held.at[0], held.y, held.at[1])
      held.root.rotation.y = Math.sin(phase * 0.18) * 0.8
      const segments = held.root.getObjectByName('segments')
      if (segments) {
        segments.children.forEach((part, i) => {
          part.position.y = Math.sin(phase * 2.2 - i * 0.5) * held.size * 0.1
        })
      }
      // The jaw only works when it has something to work on, which is
      // what `stage` carries: a mouth chewing at nothing reads as idle.
      if (held.turns) {
        const bite = held.stage ? Math.abs(Math.sin(phase * 2.6)) : 0.1
        held.turns.position.y = -bite * held.size * 0.3
      }
    },

    // Salé-salé's hangs and breathes out of every mouth at once, until
    // the room is full: then they shut, and that is the one thing about
    // the technique a visitor is meant to be able to see from outside.
    mouths({ phase, held }) {
      held.root.position.set(held.at[0], held.y + Math.sin(phase * 0.55) * 0.12, held.at[1])
      held.root.rotation.y = phase * 0.16
      if (held.turns) {
        held.turns.children.forEach((mouth, i) => {
          const open = held.stage ? 0.06 : 0.55 + Math.sin(phase * 1.8 + i) * 0.45
          mouth.scale.set(1, Math.max(0.06, open), 1)
        })
      }
    },
  }
}
