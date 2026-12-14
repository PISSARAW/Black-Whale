import * as THREE from 'three'
import { digits, type BiscuitLesson, type TrialInput } from '../biscuitTraining'
import { expeditionCastAppearance } from '../cast/expeditionLook'
import type { WardrobeEdition } from '../expeditionWardrobe'
import { buildCastHuman, modelPaint } from '../cast/tourModel'
import type { ForestMove } from '../cards/quests/sorenForest'
import type { TourCharacterId } from '../tourCharacters'
import { buildHumanFigure, type HumanLook } from '$lib/tour/humanFigure'
import type { HumanPose, HumanMotion } from '$lib/tour/humanAnimation'
import { humanProfile } from '$lib/tour/humanProfiles'
import { disposeMeshes } from './disposeMeshes'
import { sorenProfile } from './sorenLook'

export type EncounterReaction = {
  at: number
  success: boolean
  move?: ForestMove
  exchange?: number
}

export type EncounterFrame = {
  started?: number
  share: number
  choice?: TrialInput['choice']
  number?: number
  segments?: string
  reaction?: EncounterReaction
  won?: boolean
}

export type Encounter = { character: TourCharacterId } & (
  { kind: 'training'; lesson: BiscuitLesson } | { kind: 'duel' }
)

const biscuitId = 'biscuit-krueger-bisky'

type SceneFigure = {
  root: THREE.Group
  turns: THREE.Object3D
  joints: { hands: readonly THREE.Object3D[] }
  animate: ReturnType<typeof buildHumanFigure>['animate']
}

// Vite deduplicates Three across Greed Island and the shared Tour rigs.
const buildSceneFigure = buildHumanFigure as unknown as (
  options: Omit<Parameters<typeof buildHumanFigure>[0], 'THREE' | 'glow'> & {
    THREE: typeof THREE
    glow: ReturnType<typeof modelPaint>
  },
) => SceneFigure

function castFigure(id: string, edition: WardrobeEdition) {
  const appearance = expeditionCastAppearance(id, edition)
  if (!appearance) throw new Error(`Tenue de l’expédition introuvable pour ${id}`)
  return buildCastHuman(appearance).figure as unknown as SceneFigure
}

function sorenFigure() {
  const seen: HumanLook = {
    id: 'soren',
    kind: 'avatar',
    spaceId: 'greed-island',
    tierId: 'field',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'witness', identity: 'soren', pose: 'idle', aura: 'none' },
  }
  return buildSceneFigure({
    THREE,
    seen,
    glow: modelPaint(),
    profile: { ...humanProfile(seen), ...sorenProfile },
  })
}

function landscape(scene: THREE.Scene, forest: boolean) {
  const green = forest ? 0x43583c : 0x686947
  scene.background = new THREE.Color(forest ? 0x8caa91 : 0xb9c3aa)
  scene.fog = new THREE.FogExp2(scene.background, 0.075)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: green, roughness: 1 }),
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
    new THREE.MeshStandardMaterial({ color: forest ? 0x827857 : 0x99805e, roughness: 1 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.006
  scene.add(floor)
  const bark = new THREE.MeshStandardMaterial({ color: 0x5b4635 })
  const stone = new THREE.MeshStandardMaterial({ color: 0x77705a, flatShading: true })
  const leaves = new THREE.MeshStandardMaterial({ color: 0x536d44, flatShading: true })
  const crag = new THREE.IcosahedronGeometry(1, 0)
  const trunk = new THREE.CylinderGeometry(0.13, 0.25, 4)
  const crown = new THREE.IcosahedronGeometry(1.6, 1)
  for (let index = 0; index < 24; index++) {
    const x = ((index * 37) % 79) / 5 - 8
    const z = -3.8 - ((index * 19) % 37) / 6
    const object = new THREE.Mesh(crag, stone)
    object.scale.set(0.8 + (index % 4) * 0.19, forest ? 0.38 : 0.85 + (index % 5) * 0.4, 0.82)
    object.rotation.y = index * 0.67
    object.position.set(x, -0.02, z)
    scene.add(object)
    if (!forest && index % 4 !== 0) continue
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
  const draw = (point: THREE.Vector3, x: number, y: number, intensity: number, time: number) => {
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
  const isDuel = encounter.kind === 'duel'
  const lesson = encounter.kind === 'training' ? encounter.lesson.id : ''
  landscape(scene, isDuel)
  const playerId =
    encounter.character === 'biscuit-krueger'
      ? isDuel
        ? biscuitId
        : 'gon-freecss'
      : encounter.character
  const player = castFigure(playerId, edition)
  const partner = isDuel ? sorenFigure() : castFigure(biscuitId, edition)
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
  const partnerAura = energy(isDuel ? 0xe9a57c : 0xf0cb8b)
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
  const playerHead = player.turns.getObjectByProperty(
    'name',
    'manga-head:' + (playerId === biscuitId ? 'biscuit-krueger' : playerId),
  )
  const partnerHead = partner.turns.getObjectByName('manga-head:biscuit-krueger')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function draw(view: EncounterFrame, now: number) {
    const time = reduced ? 0 : now * 0.001
    const age = view.reaction ? (now - view.reaction.at) / 1000 : Infinity
    const active = view.started !== undefined
    const reacting = age < 1.15
    const impact = reacting ? (reduced ? 0.85 : Math.sin(Math.PI * Math.min(1, age / 1.15))) : 0
    const ready = active && !reacting
    const exchanged = isDuel && reacting
    const move = exchanged ? view.reaction?.move : lesson
    const landed = reacting && view.reaction?.success
    const punching =
      move === 'ko' || move === 'jajanken' || move === 'renforcement' || move === 'shu'
    const answering = exchanged && view.reaction?.exchange === 2
    const counter = answering && move === 'ko' && landed
    const tracking = lesson === 'repere-gyo' || lesson === 'creatures'
    const spell = tracking || move === 'gyo' || move === 'transformation'
    const reading = lesson === 'gyo' && view.number !== undefined
    const inv = lesson === 'emission' && (active || reacting)
    const opening = reacting ? impact : ready ? 0.38 : 0
    const plainer = lesson === 'rope' || inv || lesson === 'binolt'
    const shin = move === 'ken' ? 1 : move === 'ryu' ? 1 - view.share / 100 : 0
    const fist = move === 'ko' ? 1 : move === 'ryu' ? view.share / 100 : punching ? 0.82 : 0

    let playerPose: HumanPose = ready || isDuel ? 'guard' : 'idle'
    let partnerPose: HumanPose = isDuel && !view.won ? 'guard' : 'idle'
    let playerMotion: HumanMotion | undefined
    let partnerMotion: HumanMotion | undefined
    if (isDuel && exchanged) {
      playerPose = counter ? 'attack' : landed ? 'brace' : 'held'
      partnerPose = counter ? 'held' : answering ? 'guard' : 'attack'
      if (counter) playerMotion = strike
      if (!answering) partnerMotion = strike
    } else if (!isDuel) {
      if (ready && !spell && !plainer && move !== 'jajanken') partnerPose = 'attack'
      if (ready && move === 'jajanken') partnerMotion = palm
      if ((move === 'ken' || move === 'ryu') && reacting) {
        playerPose = 'brace'
        partnerPose = 'attack'
      }
      if (punching && reacting) {
        playerPose = 'attack'
        playerMotion = strike
      }
      if (quarry && reacting) playerPose = view.choice === 'attaque' ? 'attack' : 'guard'
      if (move === 'shu' && reacting) playerMotion = swing
      if (ready && (move === 'shu' || move === 'emission')) partnerMotion = palm
      if (spell && (active || view.segments)) partnerMotion = palm
      if (inv) {
        playerPose = 'idle'
        playerMotion = handstand
      }
    }
    const hop = lesson === 'rope' && reacting && landed ? impact * 0.45 : 0
    const gap = isDuel || ['ken', 'ryu'].includes(lesson) ? opening * 0.54 : 0
    player.root.position.set(-0.91 + gap, inv ? 1.7 + opening * 0.09 : hop, 0.19)
    player.root.rotation.z = inv ? Math.PI : 0
    const partnerX = quarry
      ? 1.76
      : lesson === 'jajanken'
        ? 1.34
        : 0.91 - gap + (counter ? impact * 0.29 : 0)
    partner.root.position.set(partnerX, 0, quarry ? -0.92 : -0.11)
    player.animate(time, playerPose, {
      motion: playerMotion,
      transitionSeconds: reduced ? 0 : 0.08,
    })
    partner.animate(time, partnerPose, {
      motion: partnerMotion,
      transitionSeconds: reduced ? 0 : 0.08,
    })
    if (quarry) {
      quarry.binolt.root.rotation.y = reacting && view.choice === 'feinte' ? 0.72 : -0.4
      quarry.binolt.animate(time, reacting && landed ? 'held' : 'guard')
      quarry.killua.animate(time, reacting && view.choice === 'feinte' ? 'attack' : 'guard')
    }
    player.joints.hands[1].getWorldPosition(hand)
    partner.joints.hands[1].getWorldPosition(otherHand)
    focus.set(player.root.position.x, 0.82, player.root.position.z)

    prop.visible = prop.children.length > 0
    if (lesson === 'rope') prop.position.set(-0.36, Math.max(0.24, 1.65 - impact * 1.27), 0.04)
    else prop.position.copy(lesson === 'shu' && ready ? otherHand : hand)
    prop.rotation.z = lesson === 'shu' ? -0.65 - impact : 0

    partnerFocus.copy(otherHand)
    if (lesson === 'gyo' || tracking) {
      playerHead?.getWorldPosition(hand).add(eyeOffset)
      if (tracking) partnerHead?.getWorldPosition(partnerFocus).add(eyeOffset)
    }
    const jajanken = move === 'jajanken' && reacting
    paper.visible = jajanken && view.choice === 'papier'
    scissors.visible = jajanken && view.choice === 'ciseaux'
    if (paper.visible) {
      paper.position.copy(hand).lerp(practicePoint, Math.min(1, age * 1.52))
    }
    if (scissors.visible) {
      scissors.position.copy(hand)
      scissors.scale.y = 0.44 + impact * 0.9
    }
    const handSize = 0.09 + 0.13 * fist
    playerAura.draw(
      hand,
      handSize,
      handSize,
      opening * (paper.visible || scissors.visible ? 0 : spell || inv ? 0.85 : fist),
      time,
    )
    focus.set(player.root.position.x, 0.84, player.root.position.z)
    bodyAura.draw(focus, 0.44, 0.83, opening * shin, time)
    const partnerSize = tracking ? 0.105 : 0.2
    const partnerIntensity =
      tracking || (lesson === 'shu' && ready) || partnerPose === 'attack' ? 0.85 : 0
    partnerAura.draw(partnerFocus, partnerSize, partnerSize, opening * partnerIntensity, time)
    mist.root.position.copy(reading ? otherHand : hand)
    mist.root.position.y += 0.39
    mist.root.quaternion.copy(camera.quaternion)
    mist.draw(reading ? (digits[view.number!] ?? '') : (view.segments ?? ''))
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
