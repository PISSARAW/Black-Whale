import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { Foot } from '../footsteps'
import type { TourCharacter } from '../tourCharacters'
import { adventurerGait } from './adventurerGait'
import { expeditionModels } from '../expeditionModels'
import type { WardrobeEdition } from '../expeditionWardrobe'
import { restoreTourReach } from './tourReach'

const paceLength = 4
const avatarHeight = 1.86
const tourHeights: Readonly<Record<string, number>> = {
  'genthru-boomer': 2.12,
  'gon-freecss': 1.59,
  'kirua-zoldyck-killua': 1.62,
  'biscuit-krueger': 1.58,
}
export type FightPose = 'guard' | 'attack' | 'fallen'

function contactShadow() {
  const textureCanvas = document.createElement('canvas')
  textureCanvas.width = textureCanvas.height = 64
  const context = textureCanvas.getContext('2d')
  if (context) {
    const fade = context.createRadialGradient(32, 32, 2, 32, 32, 31)
    fade.addColorStop(0, '#161b16b8')
    fade.addColorStop(0.6, '#161b165c')
    fade.addColorStop(1, '#161b1600')
    context.fillStyle = fade
    context.fillRect(0, 0, 64, 64)
  }
  const map = new THREE.CanvasTexture(textureCanvas)
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.87),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.09
  return shadow
}

async function loadRig(file: string, height: number) {
  const { scene: body, animations } = await new GLTFLoader().loadAsync('/' + file)
  const idle = THREE.AnimationClip.findByName(animations, 'idle')
  const walk = THREE.AnimationClip.findByName(animations, 'walk')
  const left = body.getObjectByName('ground-contact-left')
  const right = body.getObjectByName('ground-contact-right')
  if (!idle || !walk || !left || !right) throw new Error(`Incomplete Tour rig: ${file}`)

  const floor = Math.min(
    left.getWorldPosition(new THREE.Vector3()).y,
    right.getWorldPosition(new THREE.Vector3()).y,
  )
  const bounds = new THREE.Box3().setFromObject(body, true)
  const scale = height / (bounds.max.y - floor)
  body.scale.setScalar(scale)
  body.position.y = -floor * scale

  const mixer = new THREE.AnimationMixer(body)
  const idleAction = mixer.clipAction(idle).play()
  const walkAction = mixer.clipAction(adventurerGait(walk, body, false)).play()
  const runAction = mixer.clipAction(adventurerGait(walk, body, true)).play()
  idleAction.paused = true
  walkAction.paused = true
  runAction.paused = true
  const contacts = { left, right }
  const fightActions = (['guard', 'attack', 'fallen'] as const).flatMap((name) => {
    const clip = THREE.AnimationClip.findByName(animations, name)
    if (!clip) return []
    const action = mixer.clipAction(clip).play()
    action.paused = true
    return [{ name, action }]
  })
  return { body, mixer, idle, walk, idleAction, walkAction, runAction, contacts, fightActions }
}

export async function makeAdventurer(
  character: TourCharacter,
  readWardrobe: () => WardrobeEdition = () => 1,
) {
  const files = expeditionModels(character)
  const height = tourHeights[character.id] ?? avatarHeight
  const [primary, alternate] = await Promise.all([
    loadRig(files.primary, height),
    files.alternate ? loadRig(files.alternate, height) : undefined,
  ])
  const root = new THREE.Group()
  const body = new THREE.Group()
  body.add(primary.body)
  if (alternate) body.add(alternate.body)
  root.add(body, contactShadow())

  let rig = primary
  function setWardrobe(next: WardrobeEdition) {
    rig = next === 2 ? (alternate ?? primary) : primary
    primary.body.visible = rig === primary
    if (alternate) alternate.body.visible = rig === alternate
  }
  setWardrobe(readWardrobe())

  let phase = 0.61
  let blend = 0
  let runBlend = 0
  let running = false
  let fightPose: FightPose | undefined
  let poseWeight = 0

  function animate(time: number, travelled: number, elapsed: number): Foot | undefined {
    setWardrobe(readWardrobe())
    restoreTourReach(rig.body)
    const lastPace = Math.floor(phase)
    runBlend = THREE.MathUtils.damp(runBlend, running ? 1 : 0, 14, elapsed)
    phase += travelled / (paceLength + 0.68 * runBlend)
    blend = THREE.MathUtils.damp(blend, travelled > 0.001 ? 1 : 0, 27, elapsed)
    const { idleAction, walkAction, runAction } = rig
    idleAction.time = time % rig.idle.duration
    // The exported Tour cycle starts on the left contact and plants the right at half a stride.
    walkAction.time = runAction.time = ((phase % 2) / 2) * rig.walk.duration
    idleAction.setEffectiveWeight((1 - blend) * (1 - poseWeight))
    const movement = blend * (1 - poseWeight)
    walkAction.setEffectiveWeight(movement * (1 - runBlend))
    runAction.setEffectiveWeight(movement * runBlend)
    for (const { name, action } of rig.fightActions) {
      action.setEffectiveWeight(fightPose === name ? poseWeight : 0)
    }
    rig.mixer.update(0)

    const pace = Math.floor(phase)
    if (pace !== lastPace) return pace % 2 === 0 ? 'left' : 'right'
  }

  function sole(foot: Foot, target: THREE.Vector3) {
    return rig.contacts[foot].getWorldPosition(target)
  }

  function dispose() {
    for (const variant of [primary, alternate]) {
      variant?.mixer.stopAllAction()
      if (variant) variant.mixer.uncacheRoot(variant.body)
    }
  }

  return {
    root,
    body,
    animate,
    setRunning(active: boolean) {
      running = active
    },
    sole,
    dispose,
    pose(name: FightPose | undefined, weight = 1) {
      fightPose = name
      poseWeight = name ? weight : 0
    },
  }
}
