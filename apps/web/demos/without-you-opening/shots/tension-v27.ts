import * as THREE from 'three'
import { ease, face } from '../cast'
import { frame, v } from '../escapeCamera'
import { firstHandFrame, frightFrame, roughWaterCamera } from '../escapeHorror'
import { cabinAtSea, lateCabinFrame, poseEscapeCabin } from '../escapeThreat'
import { cabinAdrift } from '../driftingPod'
import { finalKacho } from '../withoutYou'

import { passageColours } from '../escapeReturnStaging'
import { poseReunion, reset } from '../reunionActing'
import { poseTunnelDoor, reunionTunnel } from '../reunionTunnel'

import { wingStage } from '../justiceEnding'
import { arc, progress, walk } from '../passage'
import { groundStride } from '../physicalContact'
import { doorway, lamp, portal, room } from './opticsBanquet'

type Cabin = ReturnType<typeof cabinAtSea>
const quiet = () => undefined

function watches(t: number, camera: THREE.PerspectiveCamera, stage: Cabin) {
  const finds = ease(9.12, 10.37, t)
  const head = stage.twins.kacho.head.getWorldPosition(v())
  frame(camera, {
    at: v(0.08 - 0.12 * finds, 1.5, -0.64),
    look: head.add(v(-0.14 - 0.15 * finds, -0.1, 0)),
    fov: 40 - 4 * finds,
  })
}

function notices(camera: THREE.PerspectiveCamera, stage: Cabin) {
  const head = stage.twins.fugetsu.head.getWorldPosition(v())
  frame(camera, {
    at: v(0.13, 1.54, -0.72),
    look: head.add(v(-0.11, -0.09, -0.02)),
    fov: 39,
  })
}

function threatFrame(t: number, camera: THREE.PerspectiveCamera, stage: Cabin) {
  camera.up.set(0, 1, 0)
  if (t < 10.37) watches(t, camera, stage)
  else if (t < 11.66) firstHandFrame(t, camera)
  else if (t < 12.58) notices(camera, stage)
  else if (t < 13.36) lateCabinFrame(t, camera, stage)
  else frightFrame(t, camera, stage)
  roughWaterCamera(camera, { time: t, amount: 0.75 * ease(10.27, 13.26, t) })
  camera.updateProjectionMatrix()
}

export const theCabinTightens = {
  duration: 142 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = cabinAtSea()
    return (t: number) => {
      const action = t + 9
      poseEscapeCabin(action, stage, quiet)
      threatFrame(action, camera, stage)
      renderer.render(stage.cabin.scene, camera)
    }
  },
}

export const theBody = {
  duration: 96 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = cabinAdrift()
    return (t: number) => {
      finalKacho(camera, stage, t + 0.45)
      renderer.render(stage.cabin.scene, camera)
    }
  },
}

export const atTheClosedDoor = {
  duration: 52 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = reunionTunnel()
    const cool = passageColours(stage)
    return (t: number) => {
      const action = 7.3 + t
      cool(action)
      poseTunnelDoor(Math.max(7.74, action), stage)
      poseReunion(action, stage, { mouthAt: quiet })
      stage.twins.kacho.root.visible = false
      if (t < 0.83) {
        const handle = stage.entry.handle.getWorldPosition(v())
        frame(camera, { at: v(-0.4, 0.78, 1.53), look: handle.add(v(0.01, 0.13, 0)), fov: 34 })
      } else {
        const head = stage.twins.fugetsu.head.getWorldPosition(v())
        const turns = ease(0.83, 2.17, t)
        frame(camera, {
          at: v(-0.53 + 0.06 * turns, 0.94, 1.61 - 0.12 * turns),
          look: head.add(v(-0.03, -0.09, -0.12)),
          fov: 41,
        })
      }
      renderer.render(stage.scene, camera)
    }
  },
}

export const nothingOnTheBed = {
  duration: 89 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = wingStage()
    const { kacho, scene, portal, fugetsu, kaiser, steiner } = stage
    for (const actor of [fugetsu, kaiser, steiner]) actor.root.visible = false
    portal.door.visible = false
    return (t: number) => {
      const roomTime = 39.29 + t
      const enters = progress(roomTime, [38.32, 43.62, 1.14])
      const searches = ease(0.2, 2.45, t)
      reset(kacho, roomTime)
      kacho.root.position.set(2.89 - 1.6 * enters, 0, -3.62 + 1.67 * enters)
      kacho.root.rotation.y = -0.79
      walk(kacho, enters * 2.31, arc(roomTime, [38.32, 39.1, 42.8, 43.65]))
      kacho.head.rotation.y -= 0.35 * searches
      kacho.head.rotation.x += 0.15 * searches
      face(kacho, {
        t: roomTime + 0.46,
        look: -0.36 * searches,
        details: { brow: 0.47 + 0.13 * searches, mouthPress: 0.12 },
      })
      groundStride(kacho)
      stage.shadeKacho()
      if (t < 2.42) {
        const head = kacho.head.getWorldPosition(v())
        frame(camera, {
          at: head.clone().add(v(-0.66 - 0.15 * searches, -0.02, 0.87)),
          look: head.add(v(-0.04, -0.04, 0)),
          fov: 37,
        })
      } else {
        const sees = ease(2.42, 3.7, t)
        frame(camera, {
          at: v(2.0 - 0.1 * sees, 1.36 - 0.1 * sees, -1.65 + 0.13 * sees),
          look: v(0.38, 0.51, 0.11),
          fov: 54,
        })
      }
      renderer.render(scene, camera)
    }
  },
}

export const theGuardLooksBack = {
  duration: 42 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const { cast, scene } = room()
    const leaveOpen = portal(scene)
    const guard = cast.intro.guard
    for (const actor of [cast.keeney, ...Object.values(cast.intro.banquet.twins)])
      actor.root.visible = false
    lamp(scene, { at: v(7.86, 2.72, -15.75), target: doorway, tint: 0xffc48b, power: 12 })
    return (t: number) => {
      guard.root.visible = true
      guard.root.position.set(6.41, 0, -16.76)
      leaveOpen(0.82)
      guard.update(65 + t)
      guard.root.rotation.y = 0.27
      const eyes = ease(0.15, 0.66, t)
      const turns = ease(0.35, 1.1, t)
      guard.head.rotation.y += 0.76 * turns
      guard.rig.torso.rotation.y += 0.13 * turns
      face(guard, {
        t: t + 9.6,
        look: 0.4 * eyes,
        details: { brow: 0.39 + 0.22 * eyes, mouthPress: 0.13 },
      })
      groundStride(guard)
      const head = guard.head.getWorldPosition(v())
      frame(camera, {
        at: head.clone().add(v(0.55 + 0.06 * turns, 0.01, 1.04)),
        look: head.add(v(0.17 + 0.075 * turns, -0.12, -0.04)),
        fov: 47,
      })
      renderer.render(scene, camera)
    }
  },
}
