import * as THREE from 'three'
import { ease } from '../cast'
import { concertStairStage, poseConcertStair } from '../concertRun'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { litActor, routeMusicHall } from './routeMusicHall'
import score from './routeMusicScore.json'
import { passingSleeve } from './routeMusicWipe'

const cue = score['la-note-ouvre-l-issue']
export const duration = cue.duration
const hallMotion = { start: 7.16, stop: 11.9 }

function alongTheFlute(t: number, camera: THREE.PerspectiveCamera, hall: ReturnType<typeof routeMusicHall>) {
  const head = hall.stage.melody.head.getWorldPosition(v())
  const breath = ease(.2, 2.55, t)
  const departs = ease(1.92, cue.tables, t)
  const at = head.clone().add(v(-.91 + .31 * breath, .015 - 1.51 * departs, -.96 - 2.25 * departs))
  const look = head.clone().add(v(.10, -.018 - 1.48 * departs, -.031 - 3.1 * departs))
  frame(camera, { at, look, fov: 39 + 13 * departs })
}

function betweenTheGlasses(t: number, camera: THREE.PerspectiveCamera, hall: ReturnType<typeof routeMusicHall>) {
  const fugetsu = hall.stage.banquet.twins.fugetsu.root.position
  const slide = ease(cue.tables - .13, 7.12, t)
  const follows = ease(7.18, cue.threshold, t)
  const at = v(5.21 + .87 * slide + 1.28 * follows, 1.16 + .30 * slide - .22 * follows, -15.04 - .27 * slide)
  const look = fugetsu.clone().add(v(.32 + .7 * follows, 1.27 + .22 * slide - .49 * follows, .10))
  frame(camera, { at, look, fov: 47 + 7 * follows })
}

function throughThePassage(t: number, camera: THREE.PerspectiveCamera, route: ReturnType<typeof concertStairStage>) {
  const run = ease(cue.threshold - .26, duration + .32, t)
  const oldTime = 13.52 + 8.72 * run
  poseConcertStair(oldTime, route)
  const fugetsu = route.runners.fugetsu.root.position
  const climb = ease(12.48, 14.98, t)
  const at = v(fugetsu.x + 1.31 + .63 * climb, 1.01 + 2.18 * climb, fugetsu.z + 2.36 - .21 * climb)
  const hold = ease(14.32, duration, t)
  at.z = THREE.MathUtils.lerp(at.z, -9.22, hold)
  const look = fugetsu.clone().add(v(-.22, .94, -.64 - .22 * climb))
  frame(camera, { at, look, fov: 52 + 6 * climb })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const hall = routeMusicHall()
  const route = concertStairStage()
  for (const who of Object.values(route.runners)) litActor(who.root)
  const steel = new THREE.PointLight(0xb4d5fc, 15, 8, 1.61)
  steel.position.set(5.30, 3.24, -9.55)
  route.route.scene.add(steel)
  const wipe = passingSleeve(renderer)
  return (t: number) => {
    if (t < cue.threshold) {
      hall.pose(t, t - cue.attack, hallMotion)
      if (t < cue.tables) alongTheFlute(t, camera, hall)
      else betweenTheGlasses(t, camera, hall)
      renderer.render(hall.scene, camera)
    } else {
      throughThePassage(t, camera, route)
      steel.intensity = 9 + 7 * arc(t, [10.11, 11.2, 14.15, duration])
      renderer.render(route.route.scene, camera)
    }
    wipe((t - cue.tables) / .25)
    wipe((t - cue.threshold) / .21, -1)
  }
}
