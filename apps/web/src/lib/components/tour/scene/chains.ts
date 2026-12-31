import type { Vector3 } from 'three'
import { spawnPoint } from '$lib/tour/blueprint'
import { isTheVisitors } from '$lib/tour/emperor'
import { ChainAuraView } from '$lib/tour/ChainAuraView'
import { chainMetal } from '@black-whale/scene-kit/tour/chainMetal'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { chainLinkGeometry } from '@black-whale/scene-kit/tour/chainTipKit'
import { ChrolloViewArms, TOUR_HAND_LAYER } from '$lib/tour/ChrolloViewArms'
import { CHAIN_LINKS } from '@black-whale/scene-kit/tour/apparitionObjectView'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { type Shown } from '../apparitionBuilder'
import { flockOrbit } from '../flockOrbit'
import type { SceneSession } from './session'

export function createChainMotion(
  session: Pick<SceneSession, 'actors' | 'host' | 'view' | 'visitor'>,
) {
  const { host, view, visitor, actors } = session
  let lashing: { at: Vec2; y: number; through: number } | null = null

  /** One frame of the throw, and it is put away when it has come back. */
  function runLash(delta: number) {
    if (!lashing) return
    lashing.through += delta
    if (
      lashing.through >=
      actors.LASH_OUT + actors.LASH_BACK + (host.options.world.holding === 'chain-rule' ? 0.24 : 0)
    )
      lashing = null
  }

  const flyTheBird = flockOrbit(host.THREE, view.camera, () => host.effectiveNen.gyo)

  function placeGrip(hand: Vector3, stage: number) {
    if (!actors.chainArms) {
      actors.chainArms = new ChrolloViewArms(host.THREE, actors.chainHand, {
        glow: actors.glow,
        identity: 'kurapika',
      })
      actors.chainArms.left.root.visible = false
      const rig = humanHandRig(actors.chainArms.right.end)
      if (rig) {
        actors.chainBands = [
          rig.fingers[2],
          rig.fingers[0],
          rig.fingers[1],
          rig.thumb,
          rig.fingers[3],
        ].map(({ proximal }, index) => {
          const width = index === 3 ? 0.013 : 0.0105
          const band = new host.THREE.Mesh(
            new host.THREE.CylinderGeometry(width, width, 0.01, 18, 1, true),
            chainMetal(host.THREE, 'fitting'),
          )
          band.position.y = -0.009
          proximal.add(band)
          return band
        })
      }
      actors.chainHand.traverse((part) => part.layers.set(TOUR_HAND_LAYER))
    }
    actors.chainHand.visible = true
    actors.chainHand.position.copy(view.camera.position)
    actors.chainHand.quaternion.copy(view.camera.quaternion)
    actors.chainHand.updateMatrixWorld(true)
    actors.chainArms.reach('right', hand)
    actors.chainArms.pose('right', 'guard')
    actors.chainBands[stage]?.getWorldPosition(hand)
    view.camera.layers.enable(TOUR_HAND_LAYER)
  }
  function hold(held: Shown, pov: boolean) {
    const reach = 0.55
    const halfWidth = Math.tan((view.camera.fov * Math.PI) / 360) * view.camera.aspect * reach
    const hand = pov
      ? view.camera.localToWorld(
          actors.chainAnchor.set(Math.min(0.25, halfWidth * 0.51), -0.19, -reach),
        )
      : actors.chainAnchor.set(
          view.camera.position.x + Math.cos(visitor.yaw) * 0.42 - Math.sin(visitor.yaw) * 0.34,
          view.camera.position.y - 0.5,
          view.camera.position.z - Math.sin(visitor.yaw) * 0.42 - Math.cos(visitor.yaw) * 0.34,
        )
    if (pov) placeGrip(hand, held.stage)
    held.root.position.copy(hand)
    held.root.rotation.set(0, 0, 0)
    return hand
  }
  function pendulum(phase: number, pov: boolean) {
    // The tip hangs beneath the grip, then swings to the point struck.
    const hang = new host.THREE.Vector3(
      (pov ? -0.19 : 0) + Math.sin(phase * 1.7) * 0.045,
      pov ? -0.13 : -0.62,
      (pov ? -0.22 : 0) + Math.cos(phase * 1.1) * 0.038,
    )
    if (pov) hang.applyQuaternion(view.camera.quaternion)
    return hang
  }
  function directTip(held: Shown, hand: Vector3, hang: Vector3) {
    if (held.stage === 0 && host.options.world.dowsing) {
      const room = host.options.ship.spaces.get(host.options.world.dowsing)
      if (room?.tierId === visitor.currentTierId) {
        const point = spawnPoint(room, [])
        const toward = actors.chainTipNormal.set(point[0] - hand.x, 0, point[1] - hand.z)
        if (toward.lengthSq() > 0.04) {
          toward.normalize()
          const lateral = actors.chainTipRight.set(1, 0, 0).applyQuaternion(view.camera.quaternion)
          hang.addScaledVector(lateral, toward.dot(lateral) * 0.075)
          const forward = view.camera.getWorldDirection(actors.chainTipRight)
          hang.addScaledVector(forward, Math.max(0, toward.dot(forward)) * 0.11)
        }
      }
    }
  }
  function trackTarget() {
    if (
      host.options.chainTarget &&
      host.options.chainTarget.sequence !== actors.chainTargetSequence
    ) {
      actors.chainTargetSequence = host.options.chainTarget.sequence
      const actor = actors.apparitions[host.options.chainTarget.id]
      const torso = actor?.root.getObjectByName('torso')
      if (torso) {
        const point = torso.getWorldPosition(new host.THREE.Vector3())
        lashing = { at: [point.x, point.z], y: point.y + 0.15, through: 0 }
        actors.chainPending = host.options.chainTarget.sequence
      } else host.options.onChainContact?.(host.options.chainTarget.sequence, false)
    }
  }
  function checkVow() {
    const selfVow = Boolean(host.options.world.vows.self)
    if (selfVow && !actors.chainSelfVow && host.options.world.holding === 'heart-vow') {
      const point = view.camera.localToWorld(new host.THREE.Vector3(-0.15, -0.228, -0.56))
      lashing = { at: [point.x, point.z], y: point.y, through: 0 }
    }
    actors.chainSelfVow = selfVow
  }
  function lash(held: Shown, hand: Vector3, hang: Vector3) {
    let ball = hang
    if (lashing) {
      const reach = new host.THREE.Vector3(lashing.at[0], lashing.y, lashing.at[1]).sub(hand)
      // Out fast and back slower: what makes a whip a whip is the return,
      // and the moment it is furthest out is the moment it lands.
      const out =
        lashing.through < actors.LASH_OUT
          ? (lashing.through / actors.LASH_OUT) ** 0.55
          : Math.max(
              0,
              1 -
                (lashing.through - actors.LASH_OUT - (held.stage === 1 ? 0.24 : 0)) /
                  actors.LASH_BACK,
            ) ** 1.4
      ball = hang.clone().lerp(reach, out)
      if (
        actors.chainPending !== null &&
        lashing.through >= actors.LASH_OUT + (held.stage === 1 ? 0.24 : 0)
      ) {
        const arrived = Boolean(
          host.options.chainTarget &&
          actors.apparitions[host.options.chainTarget.id]?.tierId === visitor.currentTierId,
        )
        host.options.onChainContact?.(actors.chainPending, arrived)
        actors.chainPending = null
      }
    }
    return ball
  }
  function fitLinks(held: Shown, hand: Vector3, ball: Vector3) {
    const [weight, chainLinks] = held.root.children
    const links = chainLinks as import('three').InstancedMesh
    weight.position.copy(ball)

    // Which way the chain runs, for the links to lie along — and straight
    // down for the frame where the ball is in the hand and there is no run.
    const run = ball.clone()
    run.normalize()
    if (!Number.isFinite(run.x) || run.lengthSq() < 0.5) run.set(0, -1, 0)
    const turn = new host.THREE.Quaternion().setFromUnitVectors(
      new host.THREE.Vector3(0, 0, 1),
      run,
    )
    // Face the flat of each fitting toward the eye while it follows the run.
    actors.chainTipNormal.copy(view.camera.position).sub(hand).sub(ball)
    actors.chainTipNormal.addScaledVector(run, -actors.chainTipNormal.dot(run)).normalize()
    if (actors.chainTipNormal.lengthSq() > 0.1) {
      actors.chainTipRight.crossVectors(actors.chainTipNormal, run).normalize()
      weight.quaternion.setFromRotationMatrix(
        actors.chainTipBasis.makeBasis(actors.chainTipRight, actors.chainTipNormal, run),
      )
    } else weight.quaternion.copy(turn)

    const reachLength = ball.length()
    const sag = Math.min(0.16, Math.hypot(ball.x, ball.z) * 0.1)
    const linkCount = Math.min(CHAIN_LINKS, Math.max(1, Math.round(reachLength / 0.038)))
    const spacing = Math.max(1, reachLength / (linkCount * 0.038))
    links.count = linkCount
    for (let i = 0; i < linkCount; i++) {
      const along = (i + 1) / (linkCount + 1)
      actors.linkPose.position.set(
        ball.x * along,
        ball.y * along - Math.sin(along * Math.PI) * sag,
        ball.z * along,
      )
      actors.linkPose.quaternion.copy(turn)
      actors.linkPose.rotateX(Math.PI / 2)
      if (i % 2) actors.linkPose.rotateY(Math.PI / 2)
      actors.linkPose.scale.set(1, spacing, 1)
      actors.linkPose.updateMatrix()
      links.setMatrixAt(i, actors.linkPose.matrix)
    }
    links.instanceMatrix.needsUpdate = true
    return sag
  }
  /**
   * The Dowsing Chain, hanging off the hand or out at what it just hit.
   *
   * The chain is fixed to the visitor: the group sits at their hand and is
   * never turned, so everything below is worked out in plain metres from
   * there — which is what lets the ball be sent to a point in the room
   * rather than to a point in front of the camera. Hanging, it is a
   * pendulum on two thirds of a metre of chain; struck out, it is the same
   * chain with the ball at the far end of it and the links strung between.
   */
  function swingTheChain(held: Shown, phase: number) {
    const pov = !host.options.thirdPerson && !visitor.authoredCameraDistance
    const hand = hold(held, pov)
    const hang = pendulum(phase, pov)
    directTip(held, hand, hang)
    trackTarget()
    checkVow()
    const ball = lash(held, hand, hang)
    const sag = fitLinks(held, hand, ball)
    actors.chainAura ??= new ChainAuraView(host.THREE, view.scene)
    actors.chainAura.update(view.camera, {
      hand,
      tip: ball,
      sag,
      stage: held.stage,
      age: lashing?.through ?? Infinity,
      seconds: phase,
      emperor: isTheVisitors(host.options.world.scarlet),
      calm: host.reducedMotion,
    })
  }

  function updateChainJail() {
    const prisoner = host.options.chainPrisoner
      ? actors.apparitions[`cast:${host.options.chainPrisoner}`]
      : null
    const torso = prisoner?.root.getObjectByName('torso')
    if (!prisoner || !torso || prisoner.tierId !== visitor.currentTierId) {
      if (actors.chainCoil) actors.chainCoil.visible = false
      return
    }
    if (!actors.chainCoil) {
      const count = 72
      actors.chainCoil = new host.THREE.InstancedMesh(
        chainLinkGeometry(host.THREE, 0.18),
        chainMetal(host.THREE),
        count,
      )
      const link = new host.THREE.Object3D()
      const axis = new host.THREE.Vector3(0, 1, 0)
      const tangent = new host.THREE.Vector3()
      for (let i = 0; i < count; i++) {
        const angle = (i * Math.PI * 4) / count
        link.position.set(
          0.37 * Math.cos(angle),
          -0.035 + (0.35 * i) / count,
          0.27 * Math.sin(angle),
        )
        tangent.set(-0.37 * Math.sin(angle), 0.027, 0.27 * Math.cos(angle)).normalize()
        link.quaternion.setFromUnitVectors(axis, tangent)
        if (i % 2) link.rotateY(Math.PI / 2)
        link.updateMatrix()
        actors.chainCoil.setMatrixAt(i, link.matrix)
      }
      actors.chainCoil.instanceMatrix.needsUpdate = true
      actors.chainCoil.computeBoundingSphere()
      view.scene.add(actors.chainCoil)
    }
    torso.getWorldPosition(actors.chainCoil.position)
    actors.chainCoil.position.y += 0.12
    actors.chainCoil.rotation.y = prisoner.root.rotation.y
    actors.chainCoil.visible = true
  }

  /**
   * The run of a snake, from the shoulder it came out of to the coil.
   *
   * Snake Arm is a limb, not a thing put down in a room: whatever it has
   * hold of, the other end of it is still on the visitor. So the beads are
   * strung between the hand and where the coil starts, every frame, the way
   * the Dowsing Chain's links are strung between the hand and the ball.
   *
   * Which hand is `stage`: nought is the left arm and one the right, which
   * is how two snakes out at once are two arms rather than one arm drawn
   * twice. The run is only drawn on the deck the coil is on — an arm that
   * crossed three decks of hull to reach the hand would be reaching through
   * steel, and off the deck the limb is simply out of sight.
   */
  function strungFromTheArm(held: Shown, phase: number) {
    const run = held.root.getObjectByName('run')
    if (!run) return
    run.visible = held.tierId === visitor.currentTierId
    if (!run.visible) return

    // The hand, at the visitor's side and a little in front, on the
    // shoulder this snake belongs to.
    const side = held.stage === 0 ? -1 : 1
    const sin = Math.sin(visitor.yaw)
    const cos = Math.cos(visitor.yaw)
    // Taken off the coil's own position rather than through `worldToLocal`:
    // the group was put where it stands this frame and is never turned, so
    // the subtraction is exact and does not wait on a matrix.
    const hand = new host.THREE.Vector3(
      view.camera.position.x + side * cos * 0.42 - sin * 0.4 - held.root.position.x,
      view.camera.position.y - 0.5 + Math.sin(phase * 1.6) * 0.02 - held.root.position.y,
      view.camera.position.z - side * sin * 0.42 - cos * 0.4 - held.root.position.z,
    )
    // Where the coil starts, which is where the run has to arrive: the
    // first point of the helix `buildApparition` wound.
    const coil = new host.THREE.Vector3(held.size, -0.04, 0)

    const along = new host.THREE.Vector3().subVectors(coil, hand)
    // The wave runs across the arm rather than along it, so it needs an
    // axis that is not the arm's own: the horizontal normal serves, and it
    // is what makes the limb crawl instead of hanging like a rope.
    const across = new host.THREE.Vector3(-along.z, 0, along.x)
    if (across.lengthSq() < 1e-6) across.set(1, 0, 0)
    across.normalize()
    const swell = Math.min(0.5, along.length() * 0.12)

    run.children.forEach((bead, i) => {
      const t = (i + 1) / (run.children.length + 1)
      const wave = Math.sin(t * Math.PI * 3 - phase * 2.4) * swell * Math.sin(t * Math.PI)
      bead.position.set(
        hand.x + along.x * t + across.x * wave,
        hand.y + along.y * t - Math.sin(t * Math.PI) * swell * 0.5,
        hand.z + along.z * t + across.z * wave,
      )
    })
  }
  return {
    get lashing() {
      return lashing
    },
    set lashing(value) {
      lashing = value
    },
    runLash,
    flyTheBird,
    swingTheChain,
    updateChainJail,
    strungFromTheArm,
  }
}
