import * as THREE from 'three'
import { contactShadow } from '@black-whale/scene-kit/tour/contactShadow'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease } from '../cast'
import { concertIntroStage, poseIntro } from '../concertIntro'
import { playFlute } from '../concertOpening'
import { frame, v } from '../escapeCamera'
import { poseEscapePush } from '../escapePush'
import { cabinAtSea } from '../escapeThreat'
import { passageColours } from '../escapeReturnStaging'
import type { MouthAt } from '../passage'
import { poseReunion } from '../reunionActing'
import { poseTunnelDoor, reunionTunnel } from '../reunionTunnel'

const quiet = () => undefined

export const melodyPlays = {
  duration: 130 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = concertIntroStage()
    return (t: number) => {
      poseIntro(60 + t, stage, quiet)
      playFlute(8.7 + t, stage)
      const head = stage.melody.head.getWorldPosition(v())
      const drift = ease(0, 5, t)
      frame(camera, {
        at: head.clone().add(v(-0.68 + 0.077 * drift, -0.015, -0.88)),
        look: head.add(v(0.048, -0.126, -0.026)),
        fov: 40,
      })
      renderer.render(stage.banquet.scene, camera)
    }
  },
}

export const thePush = {
  duration: 126 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const boat = cabinAtSea(true)
    const tunnel = reunionTunnel()
    const cool = passageColours(tunnel)
    const shadows = [0, 1, 2, 3].map((i) =>
      contactShadow(THREE, {
        radius: i < 2 ? 0.112 : 0.148,
        squash: 0.75,
        strength: 0.47,
      }),
    )
    tunnel.scene.add(...shadows)
    return (t: number, speechAt: (time: number) => MouthAt) => {
      const action = t + 2.042
      if (action < 4.56) {
        poseEscapePush(action, boat, speechAt(action))
        const kacho = boat.twins.kacho.head.getWorldPosition(v())
        const fugetsu = boat.twins.fugetsu.head.getWorldPosition(v())
        const follows = ease(2.4, 4.55, action)
        const look = kacho.lerp(fugetsu, 0.4 + 0.18 * follows).add(v(0, -0.3, 0))
        frame(camera, { at: v(0.58 + 0.14 * follows, 1.24, 0.38), look, fov: 62 })
        renderer.render(boat.cabin.scene, camera)
        return
      }
      const emerges = 5.65 + (action - 4.56) * 0.73
      cool(emerges)
      poseTunnelDoor(emerges, tunnel)
      poseReunion(emerges, tunnel, { mouthAt: quiet, supportedEntry: true })
      const { fugetsu, kacho } = tunnel.twins
      kacho.root.position.y -= 0.23 * (1 - ease(6.6, 7.3, emerges))
      const { hands, knees } = humanJointSlots(fugetsu.rig)
      for (const [i, joint] of [...hands, ...knees].entries()) {
        const part = joint.getWorldPosition(v())
        shadows[i].visible = part.y < 0.115
        shadows[i].position.set(part.x, 0.009, part.z + (i < 2 ? 0.045 : 0))
      }
      const follows = ease(5.65, 6.45, emerges)
      frame(camera, {
        at: v(-0.68, 0.94 + 0.06 * follows, 2.53 + 0.22 * follows),
        look: v(0.02, 0.38, 0.48 + 0.18 * follows),
        fov: 57,
      })
      renderer.render(tunnel.scene, camera)
    }
  },
}
