import * as THREE from 'three'
import { digits, type BiscuitLesson, type TrialInput } from '../biscuitTraining'
import { expeditionCastAppearance } from '../cast/expeditionLook'
import type { WardrobeEdition } from '../expeditionWardrobe'
import { buildCastHuman } from '../cast/tourModel'
import type { TourCharacterId } from '../tourCharacters'
import type { buildHumanFigure } from '$lib/tour/humanFigure'
import type { HumanPose, HumanMotion } from '$lib/tour/humanAnimation'
import { disposeMeshes } from './disposeMeshes'
import { sceneFrame, sceneTiming, type SceneFrame } from './nenEncounterTiming'

export type EncounterReaction = {
  at: number
  success: boolean
}

export type EncounterFrame = {
  started?: number
  share: number
  choice?: TrialInput['choice']
  number?: number
  segments?: string
  reaction?: EncounterReaction
}

export type Encounter = {
  character: TourCharacterId
  kind: 'training'
  lesson: BiscuitLesson
}

const biscuitId = 'biscuit-krueger-bisky'

type SceneFigure = {
  root: THREE.Group
  turns: THREE.Object3D
  joints: { hands: readonly THREE.Object3D[] }
  animate: ReturnType<typeof buildHumanFigure>['animate']
}

function castFigure(id: string, edition: WardrobeEdition) {
  const appearance = expeditionCastAppearance(id, edition)
  if (!appearance) throw new Error(`Tenue de l’expédition introuvable pour ${id}`)
  return buildCastHuman(appearance).figure as unknown as SceneFigure
}

function landscape(scene: THREE.Scene) {
  scene.background = new THREE.Color(0xb9c3aa)
  scene.fog = new THREE.FogExp2(scene.background, 0.075)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x686947, roughness: 1 }),
  )
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)
  const edge = new THREE.Shape()
  for (let i = 0; i < 32; i++) {
    const theta = (i * Math.PI) / 16
    const radius = 3.4 + Math.sin(theta * 3) * 0.28 + Math.cos(theta * 7) * 0.17
    const x = Math.cos(theta) * radius
    const y = Math.sin(theta) * radius
    if (i === 0) edge.moveTo(x, y)
    else edge.lineTo(x, y)
  }
  edge.closePath()
  const floor = new THREE.Mesh(
    new THREE.ShapeGeometry(edge),
    new THREE.MeshStandardMaterial({ color: 0x99805e, roughness: 1 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.006
  scene.add(floor)
  const bark = new THREE.MeshStandardMaterial({ color: 0x5b4635 })
  const stone = new THREE.MeshStandardMaterial({
    color: 0x77705a,
    flatShading: true,
  })
  const leaves = new THREE.MeshStandardMaterial({
    color: 0x536d44,
    flatShading: true,
  })
  const crag = new THREE.IcosahedronGeometry(1, 0)
  const trunk = new THREE.CylinderGeometry(0.13, 0.25, 4)
  const crown = new THREE.IcosahedronGeometry(1.6, 1)
  for (let index = 0; index < 24; index++) {
    const x = ((index * 37) % 79) / 5 - 8
    const z = -3.8 - ((index * 19) % 37) / 6
    const object = new THREE.Mesh(crag, stone)
    object.scale.set(0.8 + (index % 4) * 0.19, 0.85 + (index % 5) * 0.4, 0.82)
    object.rotation.y = index * 0.67
    object.position.set(x, -0.02, z)
    scene.add(object)
    if (index % 4 !== 0) continue
    const tree = new THREE.Mesh(trunk, bark)
    const canopy = new THREE.Mesh(crown, leaves)
    tree.position.set(x, 1.9, z)
    canopy.position.set(x, 4.1 + (index % 3) * 0.2, z)
    scene.add(tree, canopy)
  }
  scene.add(new THREE.HemisphereLight(0xfff0d7, 0x666d4b, 2.45))
}

function energy(colour: number) {
  const root = new THREE.Group()
  const material = new THREE.MeshBasicMaterial({
    color: colour,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const ring = new THREE.TorusGeometry(1, 0.038, 6, 40)
  for (const [index, angle] of [0.95, 1.86].entries()) {
    const loop = new THREE.Mesh(ring, material)
    loop.rotation.set(angle, index * 0.86, 0)
    root.add(loop)
  }
  const draw = (
    point: THREE.Vector3,
    [x, y]: readonly [number, number],
    { intensity, time }: { intensity: number; time: number },
  ) => {
    root.visible = intensity > 0.02
    root.position.copy(point)
    root.rotation.y = time * 1.8
    root.scale.set(x, y, x * 0.83)
    material.opacity = intensity * (0.63 + 0.14 * Math.sin(time * 16))
  }
  return { root, draw }
}

function emissionSphere() {
  const shape = new THREE.SphereGeometry(0.145, 18, 12)
  const core = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: 0xc3ffe8 }))
  const edge = new THREE.Mesh(
    shape,
    new THREE.MeshBasicMaterial({
      color: 0x7affda,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
  )
  edge.scale.setScalar(1.43)
  core.add(edge)
  return core
}

function auraBlade() {
  const edge = new THREE.Shape()
  edge.moveTo(0, -0.02)
  edge.lineTo(0.06, 0.1)
  edge.lineTo(0.018, 0.49)
  edge.lineTo(-0.027, 0.38)
  edge.lineTo(-0.045, 0.08)
  edge.closePath()
  const blade = new THREE.Mesh(
    new THREE.ShapeGeometry(edge),
    new THREE.MeshBasicMaterial({ color: 0xc4fff2, side: THREE.DoubleSide }),
  )
  blade.rotation.z = -1.23
  return blade
}

const palm: HumanMotion = ({ arms, joints }) => {
  arms[1].rotation.set(-1.06, 0, -0.28)
  joints?.elbows[1].rotation.set(-0.74, 0, 0)
}
const strike: HumanMotion = ({ figure, torso, arms, joints }) => {
  figure.rotation.x = 0.19
  torso.rotation.y = -0.23
  arms[0].rotation.set(-0.49, 0, -0.23)
  arms[1].rotation.set(-1.48, 0, -0.05)
  joints?.elbows[1].rotation.set(-0.17, 0, 0)
}
const swing: HumanMotion = ({ figure, arms, joints }) => {
  figure.rotation.x = 0.25
  arms[0].rotation.set(-1.02, 0.25, -0.32)
  arms[1].rotation.set(-1.34, -0.16, 0.22)
  joints?.elbows[1].rotation.set(-0.26, 0, 0)
}
const handstand: HumanMotion = ({ arms, joints, legs }) => {
  arms[1].rotation.set(3.02, 0, -0.06)
  joints?.elbows[1].rotation.set(0, 0, 0)
  legs[0].rotation.z = 0.13
  legs[1].rotation.z = -0.14
}

function trainingProp(lesson: string) {
  const root = new THREE.Group()
  if (lesson === 'shu') {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.023, 0.023, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x96693f }),
    )
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.21, 0.038),
      new THREE.MeshStandardMaterial({ color: 0x939fa1, metalness: 0.4 }),
    )
    blade.position.y = -0.33
    root.add(shaft, blade)
  } else if (lesson === 'renforcement' || lesson === 'rope') {
    const rock = new THREE.Mesh(
      new THREE.IcosahedronGeometry(lesson === 'rope' ? 0.26 : 0.11, 0),
      new THREE.MeshStandardMaterial({ color: 0x887661, flatShading: true }),
    )
    root.add(rock)
    if (lesson === 'rope') {
      const rope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x9b7850 }),
      )
      rope.position.y = 1.27
      root.add(rope)
    }
  }
  return root
}

const segmentPositions = [
  [0, 0.3],
  [0.124, 0.16],
  [0.124, -0.11],
  [0, -0.25],
  [-0.124, -0.11],
  [-0.124, 0.16],
  [0, 0.025],
]

function auraDigit() {
  const root = new THREE.Group()
  const material = new THREE.MeshBasicMaterial({ color: 0xb5fff2 })
  const bars = segmentPositions.map(([x, y], i) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.039, 0.035), material)
    if (x) bar.rotation.z = Math.PI / 2
    bar.position.set(x, y, 0)
    bar.name = 'abcdefg'[i]
    root.add(bar)
    return bar
  })
  return {
    root,
    draw(segments: string) {
      for (const bar of bars) bar.visible = segments.includes(bar.name)
    },
  }
}

export function startNenEncounter(
  canvas: HTMLCanvasElement,
  encounter: Encounter,
  edition: WardrobeEdition,
) {
  const scene = new THREE.Scene()
  const lesson = encounter.lesson.id
  landscape(scene)
  const playerId = encounter.character === 'biscuit-krueger' ? 'gon-freecss' : encounter.character
  const player = castFigure(playerId, edition)
  const partner = castFigure(biscuitId, edition)
  const quarry =
    lesson === 'binolt'
      ? {
          binolt: castFigure('binolt', edition),
          killua: castFigure('kirua-zoldyck-killua', edition),
        }
      : undefined
  if (quarry) {
    quarry.binolt.root.position.set(0, 0, -1.12)
    quarry.killua.root.position.set(0.94, 0, -0.07)
    quarry.killua.root.rotation.y = -0.92
    scene.add(quarry.binolt.root, quarry.killua.root)
  }
  const playerAura = energy(0x71edda)
  const bodyAura = energy(0x6bb8d1)
  const partnerAura = energy(0xf0cb8b)
  const mist = auraDigit()
  const paper = emissionSphere()
  const scissors = auraBlade()
  const practicePoint = new THREE.Vector3(0.52, 0.63, -0.74)
  if (lesson === 'jajanken') {
    const target = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: 0x7d7462, flatShading: true }),
    )
    target.position.copy(practicePoint)
    target.position.y = 0.39
    target.scale.set(0.92, 1.15, 0.84)
    scene.add(target)
  }
  const prop = trainingProp(lesson)
  scene.add(
    player.root,
    partner.root,
    playerAura.root,
    bodyAura.root,
    partnerAura.root,
    mist.root,
    prop,
    paper,
    scissors,
  )
  player.root.rotation.y = lesson === 'jajanken' ? 1.94 : 0.95
  partner.root.rotation.y = -0.91

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'low-power',
  })
  renderer.resetState()
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 90)
  camera.position.set(0.2, quarry ? 1.85 : 1.63, quarry ? 5.2 : 4.55)
  camera.lookAt(0, 0.96, -0.05)
  const sizing = new ResizeObserver(() => {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
  })
  sizing.observe(canvas)
  const hand = new THREE.Vector3()
  const focus = new THREE.Vector3()
  const otherHand = new THREE.Vector3()
  const partnerFocus = new THREE.Vector3()
  const eyeOffset = new THREE.Vector3(0, 0, 0.12)
  const playerHead = player.turns.getObjectByName('manga-head:' + playerId)
  const partnerHead = partner.turns.getObjectByName('manga-head:biscuit-krueger')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function playerReactionPose(view: EncounterFrame, punching: boolean, ready: boolean): HumanPose {
    if (quarry) return view.choice === 'attaque' ? 'attack' : 'guard'
    if (punching) return 'attack'
    if (['ken', 'ryu'].includes(lesson)) return 'brace'
    return ready ? 'guard' : 'idle'
  }

  function playerGesture(view: EncounterFrame, { ready, reacting, inv, punching }: SceneFrame) {
    if (inv) return { pose: 'idle' as const, motion: handstand }
    const waitingPose = ready ? ('guard' as const) : ('idle' as const)
    if (!reacting) return { pose: waitingPose, motion: undefined }
    const motion: HumanMotion | undefined = lesson === 'shu' ? swing : punching ? strike : undefined
    return { pose: playerReactionPose(view, punching, ready), motion }
  }

  function partnerPose({ ready, reacting, spell, plainer }: SceneFrame): HumanPose {
    const readyAttack = ready && !spell && !plainer && lesson !== 'jajanken'
    const counter = ['ken', 'ryu'].includes(lesson) && reacting
    return readyAttack || counter ? 'attack' : 'idle'
  }

  function partnerMotion(view: EncounterFrame, { ready, spell, active }: SceneFrame) {
    const guard = ready && ['jajanken', 'shu', 'emission'].includes(lesson)
    const followsSpell = spell && (active || view.segments)
    return guard || followsSpell ? palm : undefined
  }

  function animateQuarry(view: EncounterFrame, { reacting, time }: SceneFrame) {
    if (!quarry) return
    const feint = reacting && view.choice === 'feinte'
    quarry.binolt.root.rotation.y = feint ? 0.72 : -0.4
    quarry.binolt.animate(time, reacting && view.reaction?.success ? 'held' : 'guard')
    quarry.killua.animate(time, feint ? 'attack' : 'guard')
  }

  function positionCombatants(view: EncounterFrame, frame: SceneFrame) {
    const { inv, reacting, impact, opening } = frame
    const hop = lesson === 'rope' && reacting && view.reaction?.success ? impact * 0.45 : 0
    const gap = ['ken', 'ryu'].includes(lesson) ? opening * 0.54 : 0
    player.root.position.set(-0.91 + gap, inv ? 1.7 + opening * 0.09 : hop, 0.19)
    player.root.rotation.z = inv ? Math.PI : 0
    if (quarry) partner.root.position.set(1.76, 0, -0.92)
    else partner.root.position.set(lesson === 'jajanken' ? 1.34 : 0.91 - gap, 0, -0.11)
  }

  function animateCombatants(view: EncounterFrame, frame: SceneFrame) {
    positionCombatants(view, frame)
    const { time } = frame
    const movement = playerGesture(view, frame)
    const response = partnerPose(frame)
    const transitionSeconds = reduced ? 0 : 0.08
    player.animate(time, movement.pose, {
      motion: movement.motion,
      transitionSeconds,
    })
    partner.animate(time, response, {
      motion: partnerMotion(view, frame),
      transitionSeconds,
    })
    animateQuarry(view, frame)
    player.joints.hands[1].getWorldPosition(hand)
    partner.joints.hands[1].getWorldPosition(otherHand)
    return response
  }

  function drawProp({ impact, ready }: SceneFrame) {
    prop.visible = prop.children.length > 0
    if (lesson === 'rope') prop.position.set(-0.36, Math.max(0.24, 1.65 - impact * 1.27), 0.04)
    else prop.position.copy(lesson === 'shu' && ready ? otherHand : hand)
    prop.rotation.z = lesson === 'shu' ? -0.65 - impact : 0
  }

  function drawJajanken(view: EncounterFrame, { reacting, age, impact }: SceneFrame) {
    const jajanken = lesson === 'jajanken' && reacting
    paper.visible = jajanken && view.choice === 'papier'
    scissors.visible = jajanken && view.choice === 'ciseaux'
    if (paper.visible) paper.position.copy(hand).lerp(practicePoint, Math.min(1, age * 1.52))
    if (scissors.visible) {
      scissors.position.copy(hand)
      scissors.scale.y = 0.44 + impact * 0.9
    }
  }

  function drawPlayerAura(
    view: EncounterFrame,
    { opening, spell, inv, punching, time }: SceneFrame,
  ) {
    const shin = lesson === 'ken' ? 1 : lesson === 'ryu' ? 1 - view.share / 100 : 0
    const fist = lesson === 'ko' ? 1 : lesson === 'ryu' ? view.share / 100 : punching ? 0.82 : 0
    const handSize = 0.09 + 0.13 * fist
    const intensity = paper.visible || scissors.visible ? 0 : spell || inv ? 0.85 : fist
    playerAura.draw(hand, [handSize, handSize], {
      intensity: opening * intensity,
      time,
    })
    focus.set(player.root.position.x, 0.84, player.root.position.z)
    bodyAura.draw(focus, [0.44, 0.83], { intensity: opening * shin, time })
  }

  function drawPartnerAura({ tracking, opening, ready, time }: SceneFrame, pose: HumanPose) {
    const size = tracking ? 0.105 : 0.2
    const intensity = tracking || (lesson === 'shu' && ready) || pose === 'attack' ? 0.85 : 0
    partnerAura.draw(partnerFocus, [size, size], {
      intensity: opening * intensity,
      time,
    })
  }

  function aimHands(tracking: boolean) {
    partnerFocus.copy(otherHand)
    if (lesson === 'gyo' || tracking) {
      playerHead?.getWorldPosition(hand).add(eyeOffset)
      if (tracking) partnerHead?.getWorldPosition(partnerFocus).add(eyeOffset)
    }
  }

  function draw(view: EncounterFrame, now: number) {
    const frame = sceneFrame(view, sceneTiming(view, now, reduced), lesson)
    const pose = animateCombatants(view, frame)
    drawProp(frame)
    aimHands(frame.tracking)
    drawJajanken(view, frame)
    drawPlayerAura(view, frame)
    drawPartnerAura(frame, pose)
    mist.root.position.copy(frame.reading ? otherHand : hand)
    mist.root.position.y += 0.39
    mist.root.quaternion.copy(camera.quaternion)
    mist.draw(frame.reading ? (digits[view.number!] ?? '') : (view.segments ?? ''))
    renderer.render(scene, camera)
  }

  return {
    draw,
    dispose() {
      sizing.disconnect()
      disposeMeshes(scene)
      renderer.dispose()
    },
  }
}
