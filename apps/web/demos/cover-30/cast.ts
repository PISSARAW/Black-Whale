import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile, type HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { flat, receiveLight } from '../succession-opening/stage'
import { beyondSeated } from './beyondPose'

interface Mark {
  id: string
  x: number
  y?: number
  depth?: number
  size?: number
  turn?: number
  colour?: Partial<HumanProfile>
}

const marks: Mark[] = [
  {
    id: 'botobai-gigante',
    x: -0.83,
    y: 0.19,
    depth: -0.36,
    size: 1.53,
    turn: 13.2,
    colour: { jacket: 0x9b2b35, trousers: 0x242031, accent: 0x271c2f, shirt: 0xbd3541 },
  },
  {
    id: 'ginta',
    x: 1.42,
    y: 0.055,
    depth: -0.46,
    size: 1.66,
    turn: 14.03,
    colour: { jacket: 0x65c5d5, trousers: 0x564f6b, accent: 0x4ab6cc, hair: 0x191c25 },
  },
  { id: 'cluck', x: -2.04, size: 0.9, turn: 4.55 },
  { id: 'saiyu', x: -1.6, depth: -0.14, size: 1.01, turn: 10.02 },
  {
    id: 'kanzai',
    x: -1.19,
    depth: 0.16,
    size: 0.96,
    turn: 10.56,
    colour: { hair: 0xc98d36, jacket: 0xcba13c, trousers: 0xcba13c, accent: 0x251d2a },
  },
  {
    id: 'cheadle-yorkshire',
    x: -0.72,
    depth: 0.26,
    size: 0.92,
    turn: 5.26,
    colour: { jacket: 0x87bd72, shirt: 0xe7f0db, trousers: 0xd9e8dc, accent: 0x3e8a55 },
  },
  {
    id: 'ging-freecss',
    x: -0.19,
    depth: 0.52,
    size: 1,
    colour: {
      likeness: null,
      jacket: 0x6c8499,
      trousers: 0x565e63,
      shirt: 0x9bacae,
      accent: 0x3f6791,
      hairStyle: 'short',
    },
  },
  {
    id: 'pariston-hill',
    x: 0.39,
    depth: 0.28,
    size: 1.09,
    colour: {
      likeness: null,
      jacket: 0xa26548,
      trousers: 0x87513d,
      shirt: 0xf2e5d6,
      accent: 0x5e4439,
      hair: 0xdba04f,
      hairStyle: 'swept',
      clothing: 'suit',
    },
  },
  {
    id: 'pyon',
    x: 0.83,
    depth: 0.56,
    size: 0.88,
    turn: 5.96,
    colour: {
      build: 'slim',
      face: 'round',
      hair: 0xc48191,
      hairStyle: 'bob',
      jacket: 0x633f5c,
      trousers: 0x37283d,
      accent: 0xd98096,
      shirt: 0xe7a1ab,
    },
  },
  { id: 'mizaistom-nana', x: 1.27, depth: 0.25, size: 1.0, turn: 8.6 },
  {
    id: 'saccho-kobayakawa',
    x: 1.73,
    depth: 0.44,
    size: 0.96,
    turn: 11.04,
    colour: {
      jacket: 0x64547f,
      trousers: 0x695482,
      accent: 0x9582b5,
      shirt: 0x342746,
      hairStyle: 'ponytail',
      clothing: 'kimono',
    },
  },
  { id: 'gel', x: 2.18, depth: 0.5, size: 0.91, turn: 9.1 },
]

function build(mark: Mark) {
  const seen: HumanLook = {
    id: mark.id,
    kind: 'avatar',
    spaceId: 'cover-30',
    tierId: 'cover',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0,
    stage: 0,
    hidden: false,
    human: { identity: mark.id, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const profile = { ...humanProfile(seen), ...mark.colour }
  const model = buildHumanFigure({ THREE: T, seen, glow: flat, profile })
  const rig = humanAnimationRig(model.turns)!
  model.root.position.set(mark.x * 0.69, mark.y ?? 0, mark.depth ?? 0)
  model.root.scale.setScalar(mark.size ? mark.size * (mark.y ? 1 : 1.14) : 1)
  receiveLight(model.root)
  return { model, rig }
}

function trimFrontRow(id: string, rig: ReturnType<typeof build>['rig']) {
  if (id === 'ginta') {
    const coat = new T.Mesh(new T.SphereGeometry(1, 32, 24), flat(0x64becd))
    coat.position.set(0, 1.09, -0.012)
    coat.scale.set(0.318, 0.365, 0.211)
    rig.figure.add(coat)
    rig.head.getObjectByName('manga-layered-hair')?.removeFromParent()
    const curls = new T.SphereGeometry(1, 45, 28, 0, Math.PI * 2, 0, 2.15)
    const vertex = new T.Vector3()
    const positions = curls.getAttribute('position')
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i)
      const ripple =
        1 +
        0.035 * Math.sin(vertex.x * 47 + vertex.y * 22) * Math.sin(vertex.z * 41 - vertex.x * 15)
      vertex.multiplyScalar(ripple)
      positions.setXYZ(i, vertex.x, vertex.y, vertex.z)
    }
    curls.computeVertexNormals()
    const afro = new T.Mesh(curls, new T.MeshStandardMaterial({ color: 0x211e26, roughness: 0.96 }))
    afro.position.set(0, 0.197, -0.026)
    afro.scale.set(0.26, 0.149, 0.182)
    rig.head.add(afro)
  }
  if (id === 'pyon') {
    for (const sign of [-1, 1]) {
      const ear = new T.Mesh(new T.SphereGeometry(1, 18, 12), flat(0xc87c94))
      ear.position.set(sign * 0.059, 0.245, -0.019)
      ear.scale.set(0.027, 0.127, 0.037)
      ear.rotation.z = -sign * 0.24
      rig.head.add(ear)
    }
  }
  if (id === 'pariston-hill') {
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.037
      const seam = new T.Mesh(new T.BoxGeometry(0.006, 0.43, 0.006), flat(0xc29161))
      seam.position.set(x, 1.126, -0.167 + 1.42 * x * x)
      rig.figure.add(seam)
    }
  }
  if (id === 'ging-freecss') {
    const cap = new T.Mesh(
      new T.SphereGeometry(0.165, 28, 16, 0, Math.PI * 2, 0, 1.47),
      flat(0x697b7e),
    )
    cap.position.y = 0.095
    rig.head.add(cap)
    const scarf = new T.Mesh(new T.BoxGeometry(0.24, 0.56, 0.028), flat(0x345f89))
    scarf.position.set(0.035, 1.15, -0.123)
    scarf.rotation.z = -0.13
    rig.figure.add(scarf)
  }
  if (id === 'botobai-gigante') {
    for (const sign of [-1, 1]) {
      const plate = new T.Mesh(new T.SphereGeometry(0.128, 24, 12), flat(0x242631))
      plate.position.set(sign * 0.25, 1.3, 0)
      plate.scale.set(1.18, 0.54, 1)
      rig.figure.add(plate)
      const crest = new T.Mesh(new T.ConeGeometry(0.071, 0.24, 5), flat(0xdfe3e1))
      crest.rotation.z = -sign * 0.4
      crest.position.set(sign * 0.148, 0.221, -0.065)
      rig.head.add(crest)
    }
  }
}

function castTurn(mark: Mark, actor: ReturnType<typeof build>, time: number) {
  const { model } = actor
  const turn = mark.turn ?? 60
  const body = T.MathUtils.smoothstep(time, turn, turn + 1.53)
  const head = T.MathUtils.smoothstep(time, turn - 0.29, turn + 0.64)
  const step = Math.sin(Math.PI * body)
  const side = mark.x < 0 ? 1 : -1
  // 0 and 2π face the viewer, π shows the back. Start every character at π.
  model.root.rotation.y = Math.PI - side * Math.PI * body
  model.animate(time, 'idle', {
    motion(rig) {
      rig.head.rotation.y = -side * (head - body) * 0.8
      rig.figure.position.y += step * 0.055
      rig.figure.rotation.z = step * side * 0.12
      rig.torso.rotation.y = -side * step * 0.18
      rig.legs[0].rotation.x -= step * 0.26
      rig.knees[0].rotation.x += step * 0.34
      rig.legs[1].rotation.z += step * 0.12
      if (mark.id === 'saiyu') {
        rig.arms[0].rotation.set(-2.2 * (1 - body), 0, 0.48 * (1 - body))
        rig.arms[1].rotation.set(-2.2 * (1 - body), 0, -0.48 * (1 - body))
        model.joints.elbows.forEach((elbow) => {
          elbow.rotation.x = -0.88 * (1 - body)
        })
      }
    },
  })
}

export function zodiacCast(scene: T.Scene) {
  const actors = marks.map((mark) => {
    const actor = build(mark)
    trimFrontRow(mark.id, actor.rig)
    scene.add(actor.model.root)
    return { mark, actor }
  })
  return (time: number) => actors.forEach(({ mark, actor }) => castTurn(mark, actor, time))
}

export function beyondPortrait(scene: T.Scene) {
  const { model, rig } = build({ id: 'beyond-netero', x: 0 })
  const beard = rig.head.getObjectByName('signature-beard')
  if (beard) beard.position.z += 0.013
  const skin = rig.head.getObjectByName('manga-face')!.children[1]
  model.root.updateMatrixWorld(true)
  for (const sign of [-1, 1]) {
    const ray = new T.Raycaster()
    const points = Array.from({ length: 10 }, (_, index) => {
      const t = index / 9
      const x = sign * (-0.083 + 0.151 * t)
      const y = 0.176 - 0.193 * t + 0.007 * Math.sin(index * 2.45)
      const front = rig.head.localToWorld(new T.Vector3(x, y, 0.8))
      const direction = rig.head
        .localToWorld(new T.Vector3(x, y, -0.8))
        .sub(front)
        .normalize()
      ray.set(front, direction)
      const hit = ray.intersectObject(skin, false)[0]
      const mark = hit ? rig.head.worldToLocal(hit.point) : new T.Vector3(x, y, 0.157)
      mark.z += 0.0025
      return mark
    })
    const line = new T.CatmullRomCurve3(points)
    rig.head.add(new T.Mesh(new T.TubeGeometry(line, 22, 0.0039, 7, false), flat(0x86553e)))
  }
  scene.add(model.root)
  return beyondSeated({ scene, model, rig })
}
