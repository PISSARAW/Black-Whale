import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$film/tour/humanFigure'
import { addHumanHandRigs } from '$film/tour/humanHandRig'
import { humanAnimationRig } from '$film/tour/humanAnimation'
import { humanProfile, type HumanProfile } from '$film/tour/humanProfiles'
import { buildHumanFigure as buildFilmHisoka } from '$filmTour/tour/humanFigure'
import { humanAnimationRig as filmHisokaRig } from '$filmTour/tour/humanAnimation'
import { humanProfile as filmHisokaProfile } from '$filmTour/tour/humanProfiles'
import { dressBorrowed, dressChrollo, dressHisoka } from './filmWardrobe'
import { flat } from '../../src/lib/scenery/arena/set'
import type { Role } from '../../src/lib/scenery/arena/types'

const refereeCostume: Partial<HumanProfile> = {
  clothing: 'civilian',
  jacket: 0x232129,
  trousers: 0xe1d9c9,
  shirt: 0x232129,
  accent: 0xb4a99d,
  hairStyle: 'shaved',
  hair: 0x4c342d,
  skin: 0xd5a98d,
}
const borrowedCostume: Partial<HumanProfile> = {
  clothing: 'civilian',
  jacket: 0x312c3d,
  shirt: 0x5a4b51,
  trousers: 0x2b2732,
  accent: 0x594d55,
}
const revealedFace: Partial<HumanProfile> = {
  likeness: 'arena-spectator-352-0',
  build: 'broad',
  hairStyle: 'shaved',
  hair: 0x44362e,
  skin: 0xcaa78a,
}

function identity(role: Role, index: number, borrowed: boolean) {
  if (borrowed && role === 'civil') return 'arena-spectator-352-0'
  if (role === 'hisoka' || role === 'referee') return role
  if (role === 'decoy' || role === 'chrollo') return 'chrollo-lucilfer'
  return `arena-spectator-352-${index % 12}`
}

function mesh(
  parent: T.Object3D,
  options: { geometry: T.BufferGeometry; colour: number; at: [number, number, number] },
) {
  const model = new T.Mesh(options.geometry, flat(options.colour))
  model.position.set(...options.at)
  parent.add(model)
  return model
}

function drawRefereeFist(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#f1e7d0'
  ctx.beginPath()
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12
    const length = i % 2 ? 65 : 121
    ctx.lineTo(128 + Math.cos(angle) * length, 128 + Math.sin(angle) * length)
  }
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#211e28'
  ctx.lineWidth = 5
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke(
    new Path2D(
      'M68 145Q52 131 62 111L84 93Q91 78 106 83Q119 77 131 87Q145 80 154 91Q172 88 180 104L194 130Q198 148 180 158L153 164Q123 166 108 160L93 157Q73 161 68 145Z',
    ),
  )
  ctx.stroke(
    new Path2D(
      'M87 99Q104 101 110 124M108 89Q122 97 128 117M133 91Q148 98 151 117M156 94Q168 106 171 121M72 126Q91 118 103 130L114 147',
    ),
  )
}

function addRefereeBadge(torso: T.Object3D) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  drawRefereeFist(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const shape = new T.PlaneGeometry(0.348, 0.348, 24, 24)
  const positions = shape.getAttribute('position')
  const body = torso.children.slice(0, 2)
  const ray = new T.Raycaster()
  torso.updateWorldMatrix(true, true)
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i) + 0.066
    const near = torso.localToWorld(new T.Vector3(x, y, 1))
    const far = torso.localToWorld(new T.Vector3(x, y, -1))
    ray.set(near, far.sub(near).normalize())
    const surface = ray.intersectObjects(body, true)[0]
    const z = surface ? torso.worldToLocal(surface.point).z + 0.015 : 0.19
    positions.setXYZ(i, x, y, z)
  }
  const material = new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  torso.add(new T.Mesh(shape, material))
}

function tightCurls(head: T.Object3D) {
  const cap = new T.SphereGeometry(0.188, 18, 9, 0, Math.PI * 2, 0, 1.18)
  mesh(head, { geometry: cap, colour: 0x4a322a, at: [0, 0.028, -0.005] }).scale.set(
    1.01,
    1.02,
    0.982,
  )
  const curl = new T.SphereGeometry(0.033, 8, 6)
  for (let ring = 0; ring < 3; ring++) {
    const count = [8, 13, 18][ring]
    const radius = [0.067, 0.117, 0.151][ring]
    for (let i = 0; i < count; i++) {
      const a = ((i + ring * 0.53) * Math.PI * 2) / count
      const y = [0.21, 0.174, 0.137][ring] + Math.cos(a * 3) * 0.007
      const colour = [0x4f362b, 0x584035, 0x52372c, 0x493129][(i + ring) % 4]
      mesh(head, {
        geometry: curl,
        colour,
        at: [Math.sin(a) * radius, y, Math.cos(a) * radius - 0.016],
      })
    }
  }
}

function dressReferee(model: ReturnType<typeof buildHumanFigure>) {
  const rig = humanAnimationRig(model.turns)!
  const colour = 0xeaddc6
  tightCurls(rig.head)
  for (const elbow of filmJoints(model.turns).elbows) {
    mesh(elbow, {
      geometry: new T.CylinderGeometry(0.057, 0.059, 0.043, 20),
      colour,
      at: [0, -0.265, 0],
    })
  }
  const collar = new T.CylinderGeometry(0.096, 0.101, 0.083, 30)
  mesh(rig.torso, { geometry: collar, colour, at: [0, 0.353, 0] }).scale.z = 0.93
  const waist = new T.CylinderGeometry(0.207, 0.202, 0.042, 36)
  mesh(rig.torso, { geometry: waist, colour, at: [0, -0.229, 0] }).scale.z = 1.02
  const defaultShirt = model.turns.children.find((node) => {
    const shape = (node as T.Mesh<T.PlaneGeometry>).geometry?.parameters
    return shape?.width === 0.16 && shape.height === 0.28 && Math.abs(node.position.y - 1.19) < 0.03
  })
  if (defaultShirt) defaultShirt.visible = false
  addRefereeBadge(rig.torso)
}

export function filmJoints(figure: T.Object3D) {
  const slots = (name: string) =>
    ['left', 'right'].map((side) => figure.getObjectByName(`${name}-${side}`)!)
  return { elbows: slots('elbow'), hands: slots('hand'), knees: slots('knee'), feet: slots('foot') }
}

export function makeFilmFigure(role: Role, index: number, borrowed = role === 'decoy') {
  const id = identity(role, index, borrowed)
  const seen: HumanLook = {
    id: 'chapter351:' + id,
    kind: 'combatant',
    spaceId: 'heavens-arena',
    tierId: 'ring',
    at: [0, 0],
    y: 0,
    size: 1,
    colour: 0x9769a2,
    stage: 0,
    hidden: false,
    human: {
      identity: id,
      role:
        role === 'referee'
          ? 'guard'
          : role === 'civil' || role === 'puppet'
            ? 'witness'
            : 'fighter',
      pose: 'idle',
      aura: 'none',
    },
  }
  const base = humanProfile(seen)
  const costume = role === 'referee' ? refereeCostume : borrowed ? borrowedCostume : {}
  const profile = { ...base, ...costume }
  const revealed = borrowed && role === 'civil'
  if (revealed) Object.assign(profile, revealedFace)
  const model =
    role === 'hisoka'
      ? buildFilmHisoka({ THREE: T, glow: flat, seen, profile: filmHisokaProfile(seen) })
      : buildHumanFigure({ THREE: T, glow: flat, seen, profile })
  const rig = role === 'hisoka' ? filmHisokaRig(model.turns)! : humanAnimationRig(model.turns)!
  if (role === 'referee') {
    addHumanHandRigs({ THREE: T, root: model.turns, profile: { ...profile, likeness: id } })
    dressReferee(model)
  }
  if (role === 'hisoka') dressHisoka(rig.head)
  if (role === 'chrollo' || role === 'decoy') dressChrollo(model, borrowed)
  if (borrowed) dressBorrowed(model, revealed)
  return { ...model, rig, joints: filmJoints(model.turns) }
}
