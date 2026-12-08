import * as THREE from 'three'
import { contactShadow } from '../../../src/lib/tour/contactShadow'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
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
        at: head.clone().add(v(-.68 + .077 * drift, -.015, -.88)),
        look: head.add(v(.048, -.126, -.026)),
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
    const shadows = [0, 1, 2, 3].map((i) => contactShadow(THREE, {
      radius: i < 2 ? .112 : .148, squash: .75, strength: .47,
    }))
    tunnel.scene.add(...shadows)
    return (t: number, speechAt: (time: number) => MouthAt) => {
      const action = t + 2.042
      if (action < 4.56) {
        poseEscapePush(action, boat, speechAt(action))
        const kacho = boat.twins.kacho.head.getWorldPosition(v())
        const fugetsu = boat.twins.fugetsu.head.getWorldPosition(v())
        const follows = ease(2.4, 4.55, action)
        const look = kacho.lerp(fugetsu, .40 + .18 * follows).add(v(0, -.30, 0))
        frame(camera, { at: v(.58 + .14 * follows, 1.24, .38), look, fov: 62 })
        renderer.render(boat.cabin.scene, camera)
        return
      }
      const emerges = 5.65 + (action - 4.56) * .73
      cool(emerges)
      poseTunnelDoor(emerges, tunnel)
      poseReunion(emerges, tunnel, quiet, true)
      const { fugetsu, kacho } = tunnel.twins
      kacho.root.position.y -= .23 * (1 - ease(6.6, 7.30, emerges))
      const { hands, knees } = humanJointSlots(fugetsu.rig)
      for (const [i, joint] of [...hands, ...knees].entries()) {
        const part = joint.getWorldPosition(v())
        shadows[i].visible = part.y < .115
        shadows[i].position.set(part.x, .009, part.z + (i < 2 ? .045 : 0))
      }
      const follows = ease(5.65, 6.45, emerges)
      frame(camera, {
        at: v(-.68, .94 + .06 * follows, 2.53 + .22 * follows),
        look: v(.02, .38, .48 + .18 * follows), fov: 57,
      })
      renderer.render(tunnel.scene, camera)
    }
  },
}
