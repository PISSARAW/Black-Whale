import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { ease, face, performer, type Performer } from './cast'
import { arc, type MouthAt } from './passage'
import { briefingPose, phoneBriefingStage } from './phoneBriefing'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function familyFigure(child: boolean) {
  const id = child ? 'keeney-family-daughter' : 'keeney-family-wife'
  const seen: HumanLook = {
    kind: 'avatar',
    id,
    spaceId: 'portrait',
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xd1b09b,
    hidden: false,
    stage: 0,
    human: { identity: id, pose: 'idle', role: 'witness', aura: 'none' },
  }
  const profile = {
    ...humanProfile(seen),
    frame: child ? ('child' as const) : ('adult' as const),
    build: 'slim' as const,
    height: child ? 0.94 : 1.01,
    shoulders: child ? 0.93 : 0.86,
    hair: child ? 0x403530 : 0x47312b,
    hairStyle: child ? ('ponytail' as const) : ('long' as const),
    clothing: child ? ('civilian' as const) : ('gown' as const),
    jacket: child ? 0x9b7661 : 0x645f54,
    shirt: 0xe1c8a2,
    trousers: 0x655854,
    skin: 0xd3ab8e,
  }
  const figure = buildHumanFigure({
    THREE,
    seen,
    profile,
    glow: (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true }),
  })
  figure.root.position.set(child ? 0.29 : -0.24, 0, child ? 0.18 : 0)
  figure.root.scale.setScalar(child ? 0.84 : 1)
  figure.root.rotation.y = child ? -0.13 : 0.2
  figure.animate(child ? 1.2 : 0.4)
  figure.lod.far.visible = false
  figure.lod.near.visible = true
  return figure.root
}

function portrait(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x927f65)
  const key = new THREE.DirectionalLight(0xffdec0, 2)
  key.position.set(-2.33, 4, 3)
  scene.add(
    familyFigure(false),
    familyFigure(true),
    key,
    new THREE.HemisphereLight(0xf8e2cb, 0x79746f, 1.4),
  )
  const camera = new THREE.PerspectiveCamera(33, 1, 0.03, 15)
  camera.position.set(0, 1.35, 2.54)
  camera.lookAt(0.003, 1.28, 0)
  const buffer = new THREE.WebGLRenderTarget(540, 540, { samples: 2 })
  const saved = renderer.getRenderTarget()
  renderer.setRenderTarget(buffer)
  renderer.render(scene, camera)
  renderer.setRenderTarget(saved)
  return buffer.texture
}

function dialGraphic() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#ded0a8'
  ink.fillRect(0, 0, 512, 512)
  ink.translate(256, 256)
  ink.font = '38px Georgia'
  ink.textAlign = 'center'
  ink.textBaseline = 'middle'
  ink.fillStyle = '#40363a'
  for (const [i, text] of [
    'XII',
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
  ].entries()) {
    const angle = (i * Math.PI) / 6
    ink.fillText(text, 172 * Math.sin(angle), -172 * Math.cos(angle))
  }
  ink.lineCap = 'round'
  ink.strokeStyle = '#3c3136'
  ink.lineWidth = 12
  ink.beginPath()
  ink.moveTo(42, 44)
  ink.lineTo(0, 0)
  ink.lineTo(49, -113)
  ink.stroke()
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return map
}

function caseDisc(map: THREE.Texture, gold: THREE.MeshStandardMaterial, rear: boolean) {
  const holder = new THREE.Group()
  const back = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.106, 0.018, 40), gold)
  back.rotation.x = Math.PI / 2
  holder.add(back)
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.091, 48),
    new THREE.MeshBasicMaterial({ map }),
  )
  face.position.z = rear ? -0.011 : 0.011
  face.rotation.y = rear ? Math.PI : 0
  holder.add(face)
  return holder
}

function pocketWatch(renderer: THREE.WebGLRenderer) {
  const root = new THREE.Group()
  root.scale.setScalar(0.58)
  const hinge = new THREE.Group()
  const gold = new THREE.MeshStandardMaterial({ color: 0xc1a06e, roughness: 0.3, metalness: 0.5 })
  const body = caseDisc(dialGraphic(), gold, false)
  const lid = caseDisc(portrait(renderer), gold, true)
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0056, 9, 20), gold)
  bow.position.y = 0.127
  hinge.position.set(-0.103, 0, 0.016)
  lid.position.x = 0.103
  hinge.add(lid)
  root.add(body, hinge, bow)
  return { root, hinge, lid }
}

function holdWatch(t: number, who: Performer, watch: ReturnType<typeof pocketWatch>) {
  const releases = ease(11.51, 12.2, t) * (1 - ease(25.97, 27.34, t))
  const gives = ease(12.62, 13.41, t)
  watch.root.position.set(-4.25 - 0.018 * gives, 0.991 + 0.026 * gives, 0.574 + 0.029 * gives)
  watch.root.rotation.set(-0.58 - 0.05 * gives, -0.89 + 0.07 * gives, 0.047, 'YXZ')
  watch.hinge.rotation.y = -2.91 * releases
  const facing = watch.root.getWorldQuaternion(new THREE.Quaternion())
  touch(who, 1, {
    point: watch.root.localToWorld(v(0.067, -0.152, 0.026)),
    amount: 0.99,
    fingers: v(-0.37, 0.88, 0.215).applyQuaternion(facing),
    palm: v(0.24, 0.16, 0.9).applyQuaternion(facing),
    pole: who.root.localToWorld(v(0.4, 0.74, -0.035)),
    pose: 'book',
  })
  const opens = arc(t, [11.25, 11.48, 12.18, 12.61]) + arc(t, [25.55, 25.96, 27.36, 27.91])
  touch(who, 0, {
    point: watch.lid.localToWorld(v(0.096, 0.034, 0.01)),
    amount: opens * 0.99,
    fingers: v(-0.58, 0.41, 0.26).applyQuaternion(facing),
    palm: v(-0.42, -0.47, 0.54).applyQuaternion(facing),
    pole: who.root.localToWorld(v(-0.36, 0.73, 0.18)),
    pose: 'book',
  })
}

export function keeneyMemoryStage(renderer: THREE.WebGLRenderer) {
  const room = phoneBriefingStage()
  const keeney = performer({ id: 'keeney', position: [-3.96, 0, 0.32], heading: -0.87 })
  const watch = pocketWatch(renderer)
  room.scene.add(keeney.root, watch.root)
  return { ...room, keeney, watch }
}

export function poseKeeneyMemory(
  t: number,
  stage: ReturnType<typeof keeneyMemoryStage>,
  mouthAt: MouthAt,
) {
  const { who, keeney, watch } = stage
  const looksUp = ease(15.56, 17.92, t)
  const takesItIn = ease(17.4, 19.49, t)
  who.root.rotation.y = -3.91
  briefingPose(t + 11.9, stage)
  who.head.rotation.x += 0.27 - 0.26 * looksUp
  who.head.rotation.y += 0.13 * takesItIn
  who.head.rotation.z -= 0.041 * takesItIn
  face(who, {
    t: t + 18.1,
    look: 0.13 + 0.23 * looksUp,
    details: {
      brow: 0.14 + 0.22 * takesItIn,
      gazeY: -0.009 + 0.013 * looksUp,
      mouthPress: 0.17 + 0.07 * takesItIn,
      frown: 0.19 * takesItIn,
    },
  })
  keeney.update(t + 12.4)
  keeney.head.rotation.x += 0.135 - 0.076 * looksUp
  face(keeney, {
    t: t + 29.06,
    mouth: mouthAt('keeney'),
    details: { brow: 0.18, mouthPress: 0.075 },
  })
  holdWatch(t, keeney, watch)
}

export function memoryFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  { who, watch }: ReturnType<typeof keeneyMemoryStage>,
) {
  camera.up.set(0, 1, 0)
  if (t < 15) {
    const opening = ease(11.29, 12.32, t)
    const mark = watch.root.localToWorld(v(-0.09 * opening, 0.002, 0.005))
    camera.position.copy(mark).add(v(-0.285 + 0.022 * opening, 0.16, 0.181))
    camera.lookAt(mark.add(v(0, -0.023, 0)))
    camera.fov = 44
  } else {
    const drift = ease(15, 20, t)
    const head = who.head.getWorldPosition(v())
    camera.position.set(-4.11 - 0.058 * drift, 1.37, 0.62 + 0.069 * drift)
    camera.lookAt(head.add(v(0.018, 0.02 + 0.021 * drift, 0)))
    camera.fov = 39 - 2 * drift
  }
  camera.updateProjectionMatrix()
}
