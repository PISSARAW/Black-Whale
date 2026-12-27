import * as T from 'three'
import { contactShadow } from '../lighting'
import type { Cast357 } from './cast'
import { HISOKA_RIGHT } from './hisokaBlocking'
import { repairAt } from './powerTiming'

function shoeShadow(foot: T.Object3D) {
  const falloff = contactShadow()
  const contact = contactShadow()
  const bounds = new T.Box3()
  const centre = new T.Vector3()
  const forward = new T.Vector3()
  const rotation = new T.Quaternion()
  const root = new T.Group()
  root.add(falloff, contact)
  falloff.renderOrder = 1
  contact.renderOrder = 2
  return {
    root,
    move(visibility: number) {
      root.visible = visibility > 0
      if (!root.visible) return
      foot.updateWorldMatrix(true, true)
      bounds.setFromObject(foot, true).getCenter(centre)
      const height = Math.max(0, bounds.min.y)
      forward.set(0, 0, 1).applyQuaternion(foot.getWorldQuaternion(rotation))
      root.rotation.y = Math.atan2(forward.x, forward.z)
      root.position.set(centre.x, 0.001, centre.z)
      falloff.scale.set(0.52 + height, 0.62 + height, 1)
      falloff.material.opacity = (0.52 * visibility) / (1 + height * 8)
      contact.scale.set(0.24, 0.39, 1)
      contact.material.opacity = 0.91 * visibility * Math.exp(-height * 38)
    },
  }
}

export function floorContact(actor: Cast357) {
  const shadows = actor.built.joints.feet.map(shoeShadow)
  const root = new T.Group()
  root.add(...shadows.map((shadow) => shadow.root))
  return {
    root,
    move(t: number) {
      shadows.forEach((shadow, index) => {
        const foot = actor.built.joints.feet[index]
        const forming = actor.cue.repair === 'foot' && index === HISOKA_RIGHT
        const growth = forming ? repairAt('foot', t).foot.growth : 1
        const opacity = T.MathUtils.smoothstep(growth, 0.7, 1)
        shadow.move(foot.visible && foot.parent?.visible ? opacity : 0)
      })
    },
  }
}
