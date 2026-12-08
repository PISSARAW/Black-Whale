import * as THREE from 'three'
import { ease } from '../cast'
import { concertIntroStage, poseIntro } from '../concertIntro'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { door, doorDuration } from './v11SegmentTwoDoor'
import { passageRules } from './exposition-v21'

export const failedDoor = {
  duration: 72 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const take = door(renderer, camera, true)
    return (t: number) => take(((7.73 + 1.31 * t) * doorDuration) / 13)
  },
}

export const ruleAtTheThreshold = {
  duration: 206 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const take = passageRules.build(renderer, camera)
    return (t: number) => take(t)
  },
}

export const insertEarplug = {
  duration: 34 / 24,
  build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    const stage = concertIntroStage()
    const { fugetsu } = stage.banquet.twins
    return (t: number) => {
      const time = 12.02 + t * 1.23
      poseIntro(time, stage, () => undefined)
      const ear = stage.plugs.fugetsu[0]!
      const fitted = ease(0.54, 1.2, t)
      const press = arc(t, [0.19, 0.45, 0.87, 1.3])
      const at = fugetsu.head.localToWorld(v(-0.66, 0.05 + 0.02 * press, 0.47))
      const focus = fugetsu.head.localToWorld(v(-0.145, -0.045, 0.032))
      const checks = ear.getWorldPosition(v())
      frame(camera, { at, look: focus.lerp(checks, 0.16 * (1 - fitted)), fov: 34 + 7 * fitted })
      renderer.render(stage.banquet.scene, camera)
    }
  },
}
