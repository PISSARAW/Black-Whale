import * as THREE from 'three'
import { ease } from '../cast'
import { concertIntroStage } from '../concertIntro'
import { v } from '../escapeCamera'
import { holdFlute } from '../rehearsal'
import { indexOn, keyFrame, pressure, routeInsertBay } from './routeInsertBay'

export const duration = 9
const matchCut = 1.5
const bayStarts = .4583333333

function keyStroke(t: number, stage: ReturnType<typeof concertIntroStage>) {
  const { melody, flute } = stage
  melody.update(55 + t * .18)
  melody.rig.torso.position.y += .005 * Math.sin(t * 3.02)
  holdFlute(melody, flute, { lift: 1, breath: .21 })
  const key = flute.getObjectByName('signature-flute-key-4')!
  const stroke = pressure(t - matchCut + bayStarts)
  key.position.z = .017 - .005 * stroke
  const point = key.getWorldPosition(v())
  const orient = flute.getWorldQuaternion(new THREE.Quaternion())
  const push = v(0, 0, -1).applyQuaternion(orient).normalize()
  const palm = v(.04, -.84, .23).applyQuaternion(orient).normalize()
  const tip = point.clone().addScaledVector(push, -.036 + .026 * stroke)
  indexOn(melody, { tip, direction: push, palm, weight: .38 + .20 * stroke, index: 0 })
  return { point, push }
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const concert = concertIntroStage()
  const bay = routeInsertBay(renderer, camera)
  const highlight = new THREE.PointLight(0xffdeba, .32, 2, 1.55)
  concert.banquet.scene.add(highlight)
  return (t: number) => {
    if (t >= matchCut) {
      bay(t - matchCut + bayStarts)
      return
    }
    const { point, push } = keyStroke(t, concert)
    keyFrame(camera, { key: point, push, distance: .17 - .026 * ease(0, 1.5, t) })
    camera.near = .006
    camera.updateProjectionMatrix()
    highlight.position.copy(camera.position).add(v(0, .19, 0))
    renderer.render(concert.banquet.scene, camera)
  }
}
