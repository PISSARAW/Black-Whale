import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { launchBayStage, podTalk, positionCast } from '../launchBay'
import { podBoardingStage, poseBoarding } from '../podBoarding'
import { hatchY, hatchZ } from '../podFarewellSet'
import { approachHatch } from '../podFarewell'

const quiet = () => undefined
type Bay = ReturnType<typeof launchBayStage>
type Cabin = ReturnType<typeof podBoardingStage>

function dockLight(stage: Bay) {
  const rim = new THREE.PointLight(0xb2d0f0, 14.1, 7, 1.52)
  rim.position.set(-2.44, 2.18, -0.03)
  stage.bay.scene.add(rim)
}

function supportStep(stage: Cabin) {
  const riser = new THREE.Mesh(
    new THREE.BoxGeometry(0.61, 0.33, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x252730, roughness: 0.64 }),
  )
  riser.position.set(0, 0.692, -2.414)
  stage.cabin.scene.add(riser)
}

function nextToHatch(t: number, camera: THREE.PerspectiveCamera, stage: Bay) {
  const { cast, bay } = stage
  bay.gate.pose(20)
  positionCast(20, cast)
  podTalk(20, cast, quiet)
  approachHatch(t, stage)
  const rim = bay.hero.hatch!.root.getWorldPosition(v())
  if (t < 10.1) {
    frame(camera, {
      at: v(-4.81, 1.9, 0.35),
      look: rim.clone().lerp(cast.kacho.root.position.clone().add(v(0, 0.95, 0)), 0.38),
      fov: 51,
    })
    return
  }
  const drift = ease(10.08, 11.5, t)
  frame(camera, {
    at: v(-3.52 + 0.24 * drift, 1.78 + 0.09 * drift, 0.57),
    look: rim.add(v(0.29, -0.16, 0.009)),
    fov: 48 - 9 * drift,
  })
}

function fromTheDeck(t: number, camera: THREE.PerspectiveCamera, stage: Cabin) {
  const { kacho, fugetsu } = stage.twins
  if (t < 12.31) {
    frame(camera, { at: v(1.13, 1.28, -0.85), look: v(0.25, 1.37, -2.57), fov: 52 })
  } else if (t < 13.53) {
    const settles = ease(12.4, 13.5, t)
    frame(camera, {
      at: v(0.9, 1.15 - 0.12 * settles, -1.03),
      look: v(0.04, 0.98 - 0.14 * settles, -2.46 + 0.12 * settles),
      fov: 62,
    })
  } else if (t < 16.83) {
    const drift = ease(13.6, 16.76, t)
    const k = kacho.head.getWorldPosition(v())
    const f = fugetsu.head.getWorldPosition(v())
    frame(camera, {
      at: v(1.15 + 0.18 * drift, 1.12, -0.32),
      look: k.lerp(f, 0.49 + 0.19 * drift).add(v(0, -0.34, 0)),
      fov: 60,
    })
  } else {
    const seals = ease(16.85, 18.55, t)
    frame(camera, {
      at: v(0.12 - 0.16 * seals, 1.48, -0.48 - 0.21 * seals),
      look: v(0.05, hatchY, hatchZ),
      fov: 46,
    })
  }
}

export const hatchHandoff = {
  duration: 227 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const dock = launchBayStage(true)
    const aboard = podBoardingStage()
    dockLight(dock)
    supportStep(aboard)
    aboard.cabin.lights.dock.color.set(0xc0d9fa)
    aboard.cabin.lights.pendant.color.set(0xe4e9f2)
    return (t: number) => {
      const action = 8.86 + t * 1.043
      if (action < 11.5) {
        nextToHatch(action, camera, dock)
        renderer.render(dock.bay.scene, camera)
        return
      }
      poseBoarding(action, aboard)
      fromTheDeck(action, camera, aboard)
      renderer.render(aboard.cabin.scene, camera)
    }
  },
}

export const chooseThePod = {
  duration: 41 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = launchBayStage(true)
    dockLight(stage)
    return (t: number) => {
      const { bay, cast } = stage
      const action = 7.12 + t * 0.8
      positionCast(20, cast)
      bay.gate.pose(20)
      podTalk(15 + t, cast, quiet)
      approachHatch(action, stage)
      const eye = cast.keeney.head.getWorldPosition(v())
      const rim = bay.hero.hatch!.root.getWorldPosition(v())
      const chooses = ease(0.2, 1.15, t)
      cast.keeney.head.rotation.y += 0.44 * chooses
      cast.kacho.head.rotation.y += 0.19 * chooses
      frame(camera, {
        at: v(-5.43 + 0.17 * chooses, 2.52, 1.52),
        look: eye.lerp(rim, 0.55 + 0.22 * chooses),
        fov: 53,
      })
      renderer.render(bay.scene, camera)
    }
  },
}
