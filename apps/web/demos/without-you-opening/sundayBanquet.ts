import { banquetListener } from './banquetSeating'
import { royalThrone } from './royalThrone'
import * as THREE from 'three'
import { theShip } from '../../src/lib/tour/blueprint'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { ease, face, performer, type Performer } from './cast'
import { arc, type MouthAt } from './passage'
import { banquet, hall } from './sets'
import { pianoStart, poseSundayPiano, sundayPiano } from './sundayPiano'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Twins = { kacho: Performer; fugetsu: Performer }
const meeting = v(7.76, 0.835, -15.66)

function printedProgram() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 800
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#f3e4c7'
  ink.fillRect(0, 0, 640, 800)
  ink.strokeStyle = '#8e6c50'
  ink.lineWidth = 3
  ink.strokeRect(23, 23, 594, 754)
  ink.textAlign = 'center'
  ink.fillStyle = '#322632'
  ink.font = 'bold 34px Georgia'
  ink.fillText('SUNDAY EVENING BANQUET', 320, 89)
  ink.font = '24px Georgia'
  ink.fillText('Royal Family of Kakin', 320, 137)
  ink.fillRect(106, 165, 428, 2)
  ink.font = 'italic 26px Georgia'
  ink.fillText('Concert Program', 320, 219)
  for (const [i, title] of [
    'Freestyle Rap',
    'Staff Dance',
    'Rock Band',
    'A Cappella',
    'Talk Show',
  ].entries()) {
    ink.fillText(title, 320, 272 + i * 39)
  }
  ink.fillRect(115, 458, 410, 2)
  ink.font = 'bold 31px Georgia'
  for (const [i, title] of [
    'Keeney  ·  Piano Solo',
    'Melody  ·  Flute Solo',
    'Kacho and Fugetsu  ·  Glass Harp',
  ].entries()) {
    ink.fillText(title, 320, 520 + i * 76)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85 })
  return new THREE.Mesh(new THREE.PlaneGeometry(0.274, 0.3425), material)
}

function guestsAtTables() {
  const tables = theShip()
    .plans.get('tier-1')!
    .structures.filter((item) => item.spaceId === hall && item.kind === 'table' && item.at[1] > -13)
  return tables.flatMap((table, i) =>
    [0, 1].map((seat) => {
      const angle = Math.PI / 4 + (((i + seat * 2) % 4) * Math.PI) / 2
      const radius = table.size[0] / 2 + 0.18
      const x = table.at[0] + radius * Math.cos(angle)
      const z = table.at[1] + radius * Math.sin(angle)
      return banquetListener(`court-guest-${2 * i + seat}`, [x, z], -Math.PI / 2 - angle)
    }),
  )
}

export function audience(
  t: number,
  guests: Performer[],
  applause = arc(t, [2.76, 3.26, 4.12, 5.72]),
) {
  for (const [i, who] of guests.entries()) {
    who.update(t + i * 0.48)
    const heading = Math.atan2(-1 - who.root.position.x, 27.5 - who.root.position.z)
    const turn = Math.atan2(
      Math.sin(heading - who.root.rotation.y),
      Math.cos(heading - who.root.rotation.y),
    )
    who.rig.torso.rotation.y += THREE.MathUtils.clamp(turn * 0.21, -0.29, 0.29)
    who.head.rotation.y +=
      THREE.MathUtils.clamp(turn * 0.49, -0.74, 0.74) + 0.09 * Math.sin(i * 1.44 + t * 1.17)
    if (i % 3 === 0 && applause > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(t * (16.3 + 0.13 * (i % 9)) + 1.66 * i)
      const elbows = humanJointSlots(who.rig).elbows
      for (const [side, arm] of who.rig.arms.entries()) {
        arm.rotation.x -= 0.67 * applause
        arm.rotation.z += (side ? 1 : -1) * (0.21 + 0.2 * pulse) * applause
        elbows[side]!.rotation.x -= (0.6 + 0.13 * pulse) * applause
      }
    }
  }
}

function poseProgram(t: number, who: Performer, program: THREE.Mesh) {
  const raises = arc(t, [3.22, 3.98, 7.45, 9.67])
  program.position.copy(who.root.localToWorld(v(-0.09, 0.83 + 0.37 * raises, 0.24)))
  program.rotation.set(-0.66 - 0.22 * raises, -0.08, 0.03 * Math.sin(t * 1.7), 'YXZ')
  program.visible = t < 10.75
  if (!program.visible) return
  for (const index of [0, 1]) {
    const side = index ? 1 : -1
    touch(who, index, {
      point: program.localToWorld(v(side * 0.119, -0.122, -0.016)),
      amount: index ? 0.98 * raises : 0.98,
      fingers: v(0.31 * -side, 0.67, 0.11).applyQuaternion(program.quaternion),
      palm: v(0.2 * -side, -0.29, 0.75).applyQuaternion(program.quaternion),
      pole: who.root.localToWorld(v(side * 0.36, 0.9, 0.075)),
      pose: 'book',
    })
  }
}

function joinHands(t: number, twins: Twins) {
  const closes = ease(16.04, 17.39, t) * (1 - ease(20.53, 22.37, t))
  const squeeze = arc(t, [17.43, 18.13, 18.5, 19.58])
  const nerves = arc(t, [15.74, 16.4, 17.3, 18.18])
  const shaking = Math.sin(t * 29) * 0.014 * nerves
  const at = meeting.clone().add(v(shaking, 0.026 * squeeze + shaking * 0.41, -0.019 * squeeze))
  for (const [index, who] of [
    [0, twins.kacho],
    [1, twins.fugetsu],
  ] as const) {
    const side = index ? 1 : -1
    touch(who, index, {
      point: at.clone().add(v(-side * (0.038 - 0.004 * squeeze), -side * 0.008, side * 0.025)),
      amount: index ? closes : Math.max(closes, 0.88 * nerves),
      fingers: v(side * 0.3, -0.92, 0.23),
      palm: v(side * 0.8, -0.17, -side * 0.59),
      pole: who.root.localToWorld(v(-side * 0.21, 0.98, -0.28)),
      pose: 'book',
    })
    const hand = humanHandRig(humanJointSlots(who.rig).hands[index]!)
    for (const [digit, finger] of (hand?.fingers ?? []).entries()) {
      finger.proximal.rotation.x -= (0.08 + digit * 0.03) * squeeze
      finger.middle.rotation.x -= 0.08 * squeeze
    }
  }
}

function poseTwins(t: number, { kacho, fugetsu }: Twins, mouthAt: MouthAt) {
  const asks = arc(t, [7.16, 7.71, 9.95, 10.52]) + arc(t, [14.09, 14.61, 16.13, 17.31])
  const replies = arc(t, [16.23, 16.95, 17.72, 18.64])
  fugetsu.update(t + 2.23)
  kacho.update(t + 0.74)
  fugetsu.rig.figure.rotation.z += 0.033 * asks
  fugetsu.head.rotation.x += 0.31 * arc(t, [3.22, 4.1, 7.28, 7.91]) + 0.04 * asks
  fugetsu.head.rotation.y += 0.51 * asks
  kacho.head.rotation.y -= 0.29 * asks + 0.52 * replies
  kacho.head.rotation.x += 0.066 * replies
  face(fugetsu, {
    t,
    mouth: mouthAt('fugetsu'),
    look: 0.46 * asks,
    details: { brow: 0.24 + 0.27 * asks, mouthPress: 0.08 },
  })
  face(kacho, {
    t: t + 1.45,
    mouth: mouthAt('kacho'),
    look: -0.18 * asks - 0.39 * replies,
    smile: 0.28 * replies,
    details: {
      brow: 0.16 + 0.27 * asks,
      mouthPress: 0.11,
      browAsymmetry: 0.17 * replies,
      sweat: 0.45 * replies,
    },
  })
}

function stageLight(scene: THREE.Scene, y: number) {
  const key = new THREE.SpotLight(0xffe0bc, 81, 24, 0.73, 0.78, 1.4)
  key.position.set(-2.8, 7.4, 22.49)
  key.target.position.set(-1.5, y + 0.2, 27.25)
  const edge = new THREE.PointLight(0xcbbdf1, 23, 13, 1.59)
  edge.position.set(-5.35, 3.97, 27.1)
  const ambient = new THREE.HemisphereLight(0xf6e1cf, 0x646474, 0.59)
  scene.add(key, key.target, edge, ambient)
}

function hostAt(stageY: number) {
  const who = performer({ id: 'gantai', position: [0.27, stageY, 26.94], heading: Math.PI })
  const mic = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.023, 0.108, 6, 10),
    new THREE.MeshStandardMaterial({ color: 0x34303b }),
  )
  who.root.add(mic)
  return { who, mic }
}

export function holdHostMic(t: number, { who, mic }: ReturnType<typeof hostAt>) {
  const lift = ease(-0.17, 0.34, t)
  mic.position.set(-0.15, 1.14 + 0.19 * lift, 0.235)
  mic.rotation.x = 0.32
  touch(who, 0, {
    point: mic.localToWorld(v(-0.013, -0.035, -0.012)),
    amount: 1,
    fingers: v(0.24, 0.39, -0.62),
    palm: v(0.22, 0.1, 0.76),
    pole: who.root.localToWorld(v(-0.5, 0.89, -0.04)),
    pose: 'book',
  })
}

function announce(t: number, host: ReturnType<typeof hostAt>, mouthAt: MouthAt) {
  host.who.update(t + 2.43)
  face(host.who, { t: t + 1.39, mouth: mouthAt('caller'), details: { brow: 0.18 } })
  holdHostMic(t, host)
}

function frame(t: number, camera: THREE.PerspectiveCamera, stage: ReturnType<typeof setup>) {
  const { program, twins, piano } = stage
  camera.up.set(0, 1, 0)
  if (t < 4) {
    const drift = ease(0, 4, t)
    camera.position.set(-1.25 + 0.71 * drift, 5.84 - 0.32 * drift, 5.85 + 0.92 * drift)
    camera.lookAt(-1.3, 2.97, 26.9)
    camera.fov = 62
  } else if (t < 7) {
    const p = program.position
    const drift = ease(4, 7, t)
    camera.position.copy(v(p.x + 0.021, p.y + 0.238 - 0.026 * drift, p.z + 0.327))
    camera.lookAt(p.clone().add(v(0, -0.009, 0)))
    camera.fov = 54
  } else if (t < pianoStart) {
    const drift = ease(7, pianoStart, t)
    camera.position.set(7.29, 1.56 - 0.04 * drift, -15.13)
    camera.lookAt(7.74, 1.53, -15.85)
    camera.fov = 68
  } else if (t < 14.25) {
    const drift = ease(pianoStart, 14.25, t)
    camera.position.copy(piano.root.localToWorld(v(0.57 - 0.08 * drift, 1.29, -0.82)))
    camera.lookAt(piano.root.localToWorld(v(-0.045, 0.786, -0.49)))
    camera.fov = 52
  } else {
    const down = ease(16.88, 19.34, t)
    const centre = twins.kacho.head
      .getWorldPosition(v())
      .lerp(twins.fugetsu.head.getWorldPosition(v()), 0.5)
    camera.position.set(7.29 + 0.31 * down, 1.56 - 0.45 * down, -14.97 - 0.06 * down)
    camera.lookAt(centre.add(v(0, -0.12, 0)).lerp(meeting, down))
    camera.fov = 54 - 13 * down
  }
  camera.updateProjectionMatrix()
}

function setup() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b141c)
  scene.add(banquet(true))
  const piano = sundayPiano()
  const host = hostAt(piano.root.position.y)
  const kacho = performer({
    id: 'prince-kacho',
    position: [8.09, 0, -15.91],
    heading: -0.1,
    royalCostume: 'twins-banquet',
  })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [7.43, 0, -15.83],
    heading: 0.12,
    royalCostume: 'twins-banquet',
  })
  const guests = guestsAtTables()
  const nasubi = royalThrone(scene)
  const program = printedProgram()
  stageLight(scene, piano.root.position.y)
  scene.add(
    piano.root,
    host.who.root,
    kacho.root,
    fugetsu.root,
    program,
    ...guests.map(({ root }) => root),
  )
  return { scene, program, guests, nasubi, host, twins: { kacho, fugetsu }, piano }
}

export { announce, frame as sundayBanquetFrame, joinHands, poseTwins, setup as sundayBanquetStage }

export function sundayBanquet(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = setup()
  const { scene, program, guests, nasubi, host, twins, piano } = stage
  return (t: number, mouthAt: MouthAt) => {
    audience(t, guests)
    nasubi.update(t + 2.9)
    host.who.root.visible = t < 10.75
    announce(t, host, mouthAt)
    poseTwins(t, twins, mouthAt)
    poseProgram(t, twins.fugetsu, program)
    if (t >= 16) joinHands(t, twins)
    piano.root.visible = t >= pianoStart
    if (piano.root.visible) poseSundayPiano(t, piano)
    frame(t, camera, stage)
    renderer.render(scene, camera)
  }
}
