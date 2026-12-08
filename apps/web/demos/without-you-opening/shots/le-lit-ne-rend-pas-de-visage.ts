import * as THREE from 'three'
import { ease } from '../cast'
import { concertDissolve } from '../concertVision'
import { frame, v } from '../escapeCamera'
import { kachoRoom } from '../kachoArrival'
import { keeneyConversation } from '../keeney'
import { arc, type MouthAt } from '../passage'
import { litActor } from './routeMusicHall'
import score from './secondWaveCoreScore.json'

const cue = score['le-lit-ne-rend-pas-de-visage']
export const duration = cue.duration

function spring() {
  const edge = new THREE.CatmullRomCurve3(Array.from({ length: 70 }, (_, i) => {
    const height = i / 69
    return v(.031 * Math.cos(height * 46), .137 * height, .031 * Math.sin(height * 46))
  }))
  return new THREE.Mesh(new THREE.TubeGeometry(edge, 69, .0053, 5),
    new THREE.MeshStandardMaterial({ color: 0x51463c, roughness: .56, metalness: .49 }))
}

function memoryBed() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x130d0b)
  const room = kachoRoom(false)
  scene.add(room)
  const grid = new THREE.PlaneGeometry(1.84, 1.96, 36, 39).rotateX(-Math.PI / 2)
  const cloth = new THREE.Mesh(grid, new THREE.MeshStandardMaterial({
    color: 0x93806a, roughness: .94, side: THREE.DoubleSide,
  }))
  cloth.position.set(-9.3, .520, 7)
  const underside = new THREE.Group()
  underside.position.set(-9.30, .30, 7)
  const beech = new THREE.MeshStandardMaterial({ color: 0x5b3824, roughness: .83 })
  const springs: THREE.Mesh[] = []
  for (const z of [-.81, -.56, -.31, -.06, .19, .44, .69, .91]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.84, .035, .083), beech)
    slat.position.z = z
    underside.add(slat)
    for (const x of [-.69, -.37, -.05, .25, .57]) {
      const coil = spring()
      coil.position.set(x, .082, z)
      underside.add(coil)
      springs.push(coil)
    }
  }
  const side = new THREE.PointLight(0xeeb280, 0, 2.1, 1.77)
  const edge = new THREE.PointLight(0x7694c5, .18, 3, 1.64)
  edge.position.set(-8.51, .65, 7.83)
  scene.add(cloth, underside, side, edge, new THREE.HemisphereLight(0xe5b99a, 0x4d3b37, .34))
  return { scene, grid, cloth, underside, springs, side, room }
}

function passThroughBed(t: number, camera: THREE.PerspectiveCamera, bed: ReturnType<typeof memoryBed>) {
  const { grid, cloth, underside, springs, side, room } = bed
  const below = ease(4.34, 5.08, t)
  const tracks = ease(4.76, 8.29, t)
  const strike = arc(t, [4.92, 5.48, 7.06, 8.09])
  const z = .81 - 1.35 * tracks
  const x = -.25 + .38 * tracks
  const pressure = (xx: number, zz: number) => strike * Math.exp(-((xx - x)**2 * 7 + (zz - z)**2 * 11))
  const points = grid.attributes.position
  for (let index = 0; index < points.count; index++) points.setY(index, -.097 * pressure(points.getX(index), points.getZ(index)))
  points.needsUpdate = true
  grid.computeVertexNormals()
  springs.forEach((coil) => (coil.scale.y = 1 - .71 * pressure(coil.position.x, coil.position.z)))
  side.position.set(-8.47, .448, 6.65 + z * .45)
  side.intensity = below * (1.08 + 1.68 * strike)
  room.visible = below < .53
  cloth.visible = underside.visible = below > .20
  const at = v(-8.19, .69, 7.88).lerp(v(-8.58 - .36 * tracks, .369, 7.95 - 1.31 * tracks), below)
  const look = v(-9.41, .568, 7.53).lerp(v(-9.41 + .28 * tracks, .535, 7 + z - .09), below)
  frame(camera, { at, look, fov: 44 + below * 14 })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const pulse = new THREE.PointLight(0xffd8a8, 9.1, 4.7, 1.55)
  const hall = keeneyConversation(renderer, camera, (t, camera, { scene, keeney, melody }) => {
    const k = keeney.head.getWorldPosition(v())
    const m = melody.head.getWorldPosition(v())
    if (!pulse.parent) {
      litActor(keeney.root)
      litActor(melody.root)
      scene.add(pulse)
    }
    const holds = arc(t, [8.75, 9.08, 9.26, 9.48])
    keeney.head.rotation.x += .097 * holds
    const listens = ease(13.92, 18.62, t)
    const near = ease(3.0, 4.6, t) * (1 - ease(8.1, 9.18, t))
    const at = v(-4.26 - .11 * near, 1.44 - .21 * near, 1.41 - .34 * near)
      .lerp(v(-4.04, 1.35, 1.28), listens)
    const glance = k.clone().lerp(m, .30 + .70 * listens).add(v(-.04, -.101, .03))
    frame(camera, { at, look: glance, fov: 52 - 12 * listens - 11 * near })
    pulse.position.copy(k).add(v(-.22, .73, .45))
  })
  const bed = memoryBed()
  const dissolve = concertDissolve(renderer)
  return (t: number, speechAt: (time: number) => MouthAt) => {
    const time = t + cue.offset
    const recalls = arc(time, [3.94, 4.54, 8.01, 8.61])
    const here = () => hall(time, speechAt(time))
    const memory = () => {
      passThroughBed(time, camera, bed)
      renderer.render(bed.scene, camera)
    }
    if (recalls < .002) here()
    else if (recalls > .998) memory()
    else dissolve(recalls, [here, memory])
  }
}
