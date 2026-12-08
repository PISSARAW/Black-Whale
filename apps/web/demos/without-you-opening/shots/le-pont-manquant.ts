import * as THREE from 'three'
import { theShip } from '../../../src/lib/tour/blueprint'
import { ease } from '../cast'
import { concertDissolve } from '../concertVision'
import { frame, v } from '../escapeCamera'
import { arc, type MouthAt } from '../passage'
import { policeStation } from '../station'
import { litActor } from './routeMusicHall'
import score from './secondWaveCoreScore.json'

const cue = score['le-pont-manquant']
export const duration = cue.duration
const rooms = [
  'tier-3-central-police-station',
  'tier-2-ministry-of-justice',
  'tier-1-royal-residential-sector-room-1011',
]

function cutaway() {
  const ship = theShip()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x131921)
  const layers = rooms.map((id, index) => {
    const tier = ship.plans.get(`tier-${3 - index}`)!
    const hull = tier.tier.hull
    const group = new THREE.Group()
    const floor = new THREE.Shape(hull.map(([x, z]) => new THREE.Vector2(x, -z)))
    const steel = new THREE.Mesh(
      new THREE.ShapeGeometry(floor),
      new THREE.MeshStandardMaterial({
        color: [0x394452, 0x565861, 0x74624d][index],
        side: THREE.DoubleSide,
        roughness: 0.81,
      }),
    )
    steel.rotation.x = -Math.PI / 2
    const trim = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(hull.map(([x, z]) => v(x, 0.04, z))),
      new THREE.LineBasicMaterial({ color: 0x7c93a2 }),
    )
    group.add(steel, trim)
    for (const room of tier.spaces) {
      const focus = room.id === id
      const outline = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(room.footprint.map(([x, z]) => v(x, 0.1, z))),
        new THREE.LineBasicMaterial({
          color: focus ? [0xb4e0ff, 0xa6b9c3, 0xf6ba80][index] : 0x6a7782,
          transparent: !focus,
          opacity: focus ? 1 : 0.41,
        }),
      )
      group.add(outline)
      if (focus) {
        const zone = new THREE.Shape(room.footprint.map(([x, z]) => new THREE.Vector2(x, -z)))
        const light = new THREE.Mesh(
          new THREE.ShapeGeometry(zone),
          new THREE.MeshBasicMaterial({
            color: [0x84bbdc, 0x8e9ba8, 0xf9a668][index],
            transparent: true,
            opacity: 0.7,
            depthWrite: false,
          }),
        )
        light.rotation.x = -Math.PI / 2
        light.position.y = 0.075
        group.add(light)
      }
    }
    group.position.y = tier.tier.elevation
    scene.add(group)
    return group
  })
  const sun = new THREE.DirectionalLight(0xd2daf3, 2.1)
  sun.position.set(-0.5, 0.8, 0.35)
  scene.add(sun, new THREE.HemisphereLight(0xffeee2, 0x36475e, 1.15))
  return { scene, layers }
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const section = cutaway()
  const dissolve = concertDissolve(renderer)
  const beam = new THREE.PointLight(0xbedbfa, 6.8, 5.9, 1.69)
  const show = policeStation(renderer, camera, (t, camera, { scene, fugetsu, mizai }) => {
    if (!beam.parent) {
      litActor(fugetsu.root)
      litActor(mizai.root)
      beam.position.set(-4.53, 2.16, -13.78)
      scene.add(beam)
    }
    const rises = ease(6.23, 8.72, t)
    const waits = ease(11.64, 13.82, t)
    const who = fugetsu.head.getWorldPosition(v())
    const at = v(-5.01, 0.44 + 1.57 * rises, -13.34 - 0.35 * rises).lerp(
      v(-4.91, 1.23, -13.58),
      waits,
    )
    const look = v(-5.47, 0.18, -14.52).lerp(
      who.clone().add(v(0.016, -0.08, 0)),
      0.38 * rises + 0.62 * waits,
    )
    frame(camera, { at, look, fov: 43 - 7 * waits })
  })
  function geometry(t: number) {
    const move = ease(7.5, 11.8, t)
    const at = v(-48 - 7 * move, 79 + 94 * move, 77 + 151 * move)
    const look = v(-18, 62, 19).lerp(v(5, 92, -2), move)
    section.layers[1].visible = t > 8.32
    section.layers[2].visible = t > 9.48
    const far = camera.far
    camera.far = 545
    frame(camera, { at, look, fov: 47 + 12 * move })
    renderer.render(section.scene, camera)
    camera.far = far
    camera.updateProjectionMatrix()
  }
  return (t: number, speechAt: (time: number) => MouthAt) => {
    const time = t + cue.offset
    const outside = arc(time, [7.32, 8.06, 11.25, 12.14])
    const interview = () => show(time, speechAt(time))
    if (outside < 0.002) interview()
    else if (outside > 0.998) geometry(time)
    else dissolve(outside, [interview, () => geometry(time)])
  }
}
