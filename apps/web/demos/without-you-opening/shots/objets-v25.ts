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
    return (t: number) => take((7.73 + 1.31 * t) * doorDuration / 13)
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
      const fitted = ease(.54, 1.2, t)
      const press = arc(t, [.19, .45, .87, 1.30])
      const at = fugetsu.head.localToWorld(v(-.66, .05 + .02 * press, .47))
      const focus = fugetsu.head.localToWorld(v(-.145, -.045, .032))
      const checks = ear.getWorldPosition(v())
      frame(camera, { at, look: focus.lerp(checks, .16 * (1 - fitted)), fov: 34 + 7 * fitted })
      renderer.render(stage.banquet.scene, camera)
    }
  },
}
