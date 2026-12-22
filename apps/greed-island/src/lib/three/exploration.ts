import * as THREE from 'three'
import { usesTouchLayout } from '../touchLayout'
import { planIslandWalk } from '../islandWalk'
import { makeDuel, opponent, type DuelView } from '../duel'
import { genthruImpact } from '../genthruDuel'
import { genthruArena } from '../genthruField'
import { groundPoint, aspect } from '../geography'
import type { Footstep } from '../footsteps'
import { bridgeIsClear, type IslandEffect } from '../interactionEffect'
import { type Expedition } from '../island'
import type { IslandNen } from '../islandNen'
import type { Hatsu } from '../nenHatsu'
import {
  distance,
  movementTick,
  routeThroughStreets,
  stepToward,
  structureHeight,
  walk,
  walkDirect,
  type Point,
} from '../terrain'
import { insideTrainingGallery } from '../terrainModels'
import { guidedTrailView, trailViewAt } from '../trailView'
import { visitRoomAt } from '../worldBuildings'
import { isVisitEntrance } from '../worldPassages'
import { genthruOpponent, type TourCharacter } from '../tourCharacters'
import { makeWorldRazor } from './razorGymMatchScene'
import { wardrobeEdition } from '../expeditionWardrobe'
import { makeAdventurer } from './adventurer'
import {
  canApproachProp,
  effectMotion,
  fieldAvatar,
  fieldProps,
  propRouteClearance,
} from './cardEffects'
import { nearestArtifact, sceneArtifacts, type CardCue } from '../cards/effects/stage'
import type { FieldProp } from '../cards/effects/state'
import { createCardManifestation } from './cardManifestation'
import { clashAura } from './clashAura'
import { disposeMeshes } from './disposeMeshes'
import { makeDuelScene } from './duelScene'
import { fieldStride, readFieldControls, stepRelativeToView, type Control } from './fieldMovement'
import { footSurface, groundHeight, makeLandscape, worldPoint } from './landscape'
import { makeLandmarks } from './landmarks'
import { islandActors } from './islandActors'
import { makeFieldNen } from './fieldNen'
import type { DuoView } from '../cards/duo'
import { makeSurveyCamera } from './surveyCamera'
import { addTerrainArchitecture } from './terrainArchitecture'

export type { Control } from './fieldMovement'

type Motion = ReturnType<typeof effectMotion>
type Config = {
  canvas: HTMLCanvasElement
  character: TourCharacter
  peer?: { character: TourCharacter; read: () => DuoView['peer'] }
  readExpedition: () => Expedition
  readEffect: () => IslandEffect | undefined
  readCardCue?: () => CardCue | undefined
  readArtifacts?: () => FieldProp[]
  readNen: () => IslandNen
  onDuel: (view: DuelView) => void
  onHatsuInterrupted: () => void
  onHatsuImpact?: (message: string) => void
  onMove: (position: Point) => void
  onWalkEnd?: () => void
  onArtifact?: (artifact: FieldProp | undefined) => void
  onHeading: (heading: number) => void
  onFootstep: (contact: Footstep) => void
  onUnavailable: () => void
  runFrames?: (frame: (now: number, draw?: boolean) => void, scene: THREE.Scene) => void
}

const initialYaw = Math.PI
const arrivalYaw = Math.PI * 0.46
const step = movementTick
const mapAspect = aspect
const eyeHeight = 1.63
const exteriorPitch = 0.22
function turnToward(current: number, target: number, elapsed: number) {
  const change = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  return current + change * (1 - Math.exp(-elapsed * 10))
}

function cameraClearance(pivot: THREE.Vector3, offset: THREE.Vector3, radius: number) {
  for (let length = 0.5; length <= radius; length += 0.25) {
    const point = groundPoint(pivot.x + offset.x * length, pivot.z + offset.z * length)
    const ceiling = groundHeight(point) + structureHeight(point)
    if (pivot.y + offset.y * length < ceiling + 0.32) {
      return Math.max(0.5, length - 0.25)
    }
  }
  return radius
}

export async function startExploration({
  canvas,
  character,
  peer,
  readExpedition,
  readEffect,
  readCardCue,
  readArtifacts,
  readNen,
  onDuel,
  onHatsuInterrupted,
  onHatsuImpact,
  onMove,
  onWalkEnd,
  onArtifact,
  onHeading,
  onFootstep,
  onUnavailable,
  runFrames,
}: Config) {
  const readWardrobe = () => wardrobeEdition(readExpedition().book.field)
  const [adventurer, enemy, genthru, companion] = await Promise.all([
    makeAdventurer(character, readWardrobe),
    makeAdventurer(opponent, readWardrobe),
    makeAdventurer(genthruOpponent, readWardrobe),
    peer && makeAdventurer(peer.character, readWardrobe).catch(() => undefined),
  ])
  const touch = usesTouchLayout()
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !touch,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1 : 1.55))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.13
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = !touch
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new THREE.Scene(),
    razor = makeWorldRazor(scene, canvas, adventurer.root)
  const artifacts = fieldProps(scene, readWardrobe),
    actors = islandActors()
  const drawManifestation = createCardManifestation(scene)
  const dress = fieldAvatar(adventurer.root)
  const flashlight = new THREE.PointLight('#f6ffcf', 0, 15, 1.8)
  scene.add(flashlight)
  const camera = new THREE.PerspectiveCamera(touch ? 64 : 59, 1, 0.12, 1200)
  const animateLandscape = makeLandscape(scene)
  const survey = makeSurveyCamera(scene)
  const animateSites = makeLandmarks(scene, () =>
    readExpedition().book.flags.includes('alexandrite'),
  )
  addTerrainArchitecture(scene)
  const fieldNen = makeFieldNen(scene, character.id, onHatsuImpact)
  const drawAura = clashAura(adventurer.root, adventurer.body, character.id)
  const duel = makeDuel(onDuel, onHatsuInterrupted, {
    ...genthruArena,
    impact: (started) => genthruImpact(readExpedition().book, Date.now(), started),
  })
  const drawDuel = makeDuelScene(scene, { enemy, genthru, player: adventurer })
  scene.add(adventurer.root)
  if (companion) {
    companion.root.visible = false
    scene.add(companion.root)
  }
  const peerTarget = new THREE.Vector3()
  const peerPrevious = new THREE.Vector3()

  function drawCompanion(elapsed: number) {
    if (!companion) return
    const remote = peer?.read()
    if (!remote?.online) {
      companion.root.visible = false
      return
    }
    const root = companion.root
    peerTarget.copy(worldPoint(remote.position))
    if (peerTarget.distanceTo(adventurer.root.position) < 0.46) peerTarget.x += 0.55
    if (!root.visible) root.position.copy(peerTarget)
    root.visible = true
    peerPrevious.copy(root.position)
    root.position.lerp(peerTarget, 1 - Math.exp(-7 * elapsed))
    const speed = root.position.distanceTo(peerPrevious)
    const facing =
      speed > 0.003
        ? Math.atan2(root.position.x - peerPrevious.x, root.position.z - peerPrevious.z)
        : remote.heading
    root.rotation.y = turnToward(root.rotation.y, facing, elapsed)
    companion.animate(time, speed, elapsed)
  }
  const buttons = new Map<string, Control>()
  const cameraAnchor = new THREE.Vector3()
  const cameraPivot = new THREE.Vector3()
  const cameraOffset = new THREE.Vector3()
  const contactPoint = new THREE.Vector3()
  let path: Point[] = []
  let detourAvailable = true
  let inGallery = false
  let inVisit = false
  let eyeY = 0
  let yaw = visitRoomAt(readExpedition().position) ? initialYaw : arrivalYaw
  let pitch = exteriorPitch
  let facing = yaw
  let surveying = false
  let shoulder = 0
  let lastTime: number | undefined
  let time = 0
  let accumulator = 0
  let currentBridge = readExpedition().bridgeOpen
  function resize() {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    survey.resize(camera.aspect)
    renderer.setSize(clientWidth, clientHeight, false)
  }
  function eyeCamera(elapsed: number, visit: boolean) {
    const foot = adventurer.root.position
    const target = foot.y + (visit ? eyeHeight : 1.53)
    eyeY = visit && inVisit ? THREE.MathUtils.damp(eyeY, target, 23, elapsed) : target
    const tilt = visit
      ? THREE.MathUtils.clamp(pitch - exteriorPitch, -1.12, 1.12)
      : THREE.MathUtils.clamp(pitch, -0.4, 0.4)
    camera.position.set(foot.x, eyeY, foot.z)
    camera.lookAt(foot.x + Math.sin(yaw), eyeY - Math.tan(tilt), foot.z + Math.cos(yaw))
    cameraAnchor.copy(foot)
  }

  function thirdPersonCamera(elapsed: number) {
    const forwardX = Math.sin(yaw)
    const forwardZ = Math.cos(yaw)
    const horizontal = Math.cos(pitch)
    const radius = camera.aspect < 0.9 ? 8.5 : 7.8
    const ease = lastTime === undefined ? 1 : 1 - Math.exp(-elapsed * 18)
    const lift = Math.max(0, -pitch * 3.75)
    cameraAnchor.lerp(adventurer.root.position, ease)
    cameraPivot.set(
      cameraAnchor.x + forwardX * 0.85 + forwardZ * shoulder,
      cameraAnchor.y + 1.65 + lift + shoulder * 0.15,
      cameraAnchor.z + forwardZ * 0.85 - forwardX * shoulder,
    )
    cameraOffset
      .set(
        -forwardX * horizontal + forwardZ * shoulder * 0.14,
        Math.sin(pitch) + shoulder * 0.045,
        -forwardZ * horizontal - forwardX * shoulder * 0.14,
      )
      .normalize()
    const clearance = cameraClearance(cameraPivot, cameraOffset, radius)
    camera.position.copy(cameraPivot).addScaledVector(cameraOffset, clearance)
    camera.lookAt(cameraPivot)
  }

  function updateVisitLens(visit: boolean, position: Point) {
    if (visit === inVisit) return
    if (visit && path.length && trailViewAt(position))
      ({ yaw, pitch } = guidedTrailView(position, { yaw: facing, pitch, exteriorPitch }))
    if (!visit) pitch = THREE.MathUtils.clamp(pitch, -0.32, 1.2)
    camera.near = visit ? 0.045 : 0.12
    camera.updateProjectionMatrix()
  }

  function adjustCamera(elapsed: number, position: Point) {
    const underground = !surveying && insideTrainingGallery(position)
    const visit = !surveying && Boolean(trailViewAt(position) || visitRoomAt(position))
    updateVisitLens(visit, position)
    if (underground && !inGallery) yaw = Math.cos(facing) < 0 ? Math.PI : 0
    inGallery = underground
    adventurer.root.visible = !underground && !visit
    if (!adventurer.root.visible) eyeCamera(elapsed, visit)
    else thirdPersonCamera(elapsed)
    inVisit = visit
  }
  let running = false
  function advance(position: Point, bridgeOpen: boolean, motion: Motion) {
    const { pressed, wantsRun } = readFieldControls(buttons.values())
    running = false
    if (!pressed.size && !path.length) return position
    const stride = fieldStride(position, motion, wantsRun && !surveying)
    running = stride.running
    yaw += (Number(pressed.has('turn-left')) - Number(pressed.has('turn-right'))) * step * 2.05

    if (pressed.size) {
      const target = stepRelativeToView(position, pressed, surveying ? Math.PI : yaw)
      return walk(position, stepToward(position, target, step * stride.pace), bridgeOpen)
    }
    return followPath(position, bridgeOpen, stride.pace)
  }

  function followPath(position: Point, bridgeOpen: boolean, speed: number) {
    const target = path[0]
    if (!target) return position
    const stepTarget = stepToward(position, target, step * speed)
    const next = walkDirect(position, stepTarget, bridgeOpen)
    if (!next) {
      const destination = path.at(-1)!
      const extra = propRouteClearance(readArtifacts?.() ?? sceneArtifacts(readExpedition().book))
      path = detourAvailable
        ? (routeThroughStreets({ from: position, to: destination, bridgeOpen, extra }) ?? [])
        : []
      detourAvailable = false
      return followPath(position, bridgeOpen, speed)
    }
    if (stepTarget === target) {
      path.shift()
      if (!path.length && isVisitEntrance(target)) {
        yaw = initialYaw
        pitch = exteriorPitch
      }
    }
    return next
  }
  function drawScene(bridgeOpen: boolean) {
    if (currentBridge !== bridgeOpen) {
      currentBridge = bridgeOpen
      renderer.shadowMap.needsUpdate = true
    }
    if (surveying) survey.render(renderer, adventurer.root.position)
    else renderer.render(scene, camera)
  }
  function stepFrame(
    position: Point,
    bridgeOpen: boolean,
    { motion, props }: { motion: Motion; props: FieldProp[] },
  ) {
    while (accumulator >= step) {
      const next = advance(position, bridgeOpen, motion)
      if (canApproachProp(props, { from: position, next })) position = next
      accumulator -= step
    }
    return position
  }

  function playFootstep(travelled: number, elapsed: number) {
    adventurer.setRunning(running)
    const foot = adventurer.animate(time, travelled, elapsed)
    if (!foot) return
    adventurer.sole(foot, contactPoint)
    const surface = footSurface(groundPoint(contactPoint.x, contactPoint.z))
    onFootstep({ foot, surface })
  }

  function placeAvatar(position: Point, motion: ReturnType<typeof effectMotion>) {
    adventurer.root.position.copy(worldPoint(position))
    adventurer.root.position.y += motion.altitude
    adventurer.root.scale.set(
      motion.scale * motion.breadth,
      motion.scale,
      motion.scale * motion.breadth,
    )
    flashlight.position.copy(adventurer.root.position).y += 1.2
    flashlight.intensity = motion.lamp ? 16 : 0
  }

  function flightCamera(cue: CardCue | undefined, now: number, position: Point) {
    if (
      surveying ||
      !(cue?.kind === 'flight' || cue?.spell?.castersFly) ||
      cue.from.sector ||
      now - cue.at >= 520 ||
      distance(cue.from.point, position) <= 8
    )
      return
    const start = worldPoint(cue.from.point)
    const rise = Math.max(0, now - cue.at) / 440
    camera.position.copy(start).add(cameraOffset.set(-4.3, 2.8 + rise * 2.4, 5.4))
    camera.lookAt(start.x, start.y + 1.1 + rise * 5, start.z)
  }

  function advanceSimulation(now: number) {
    const elapsed = Math.min((now - (lastTime ?? now)) / 1000, 0.05)
    time += elapsed
    accumulator += elapsed
    const saved = readExpedition()
    const effect = readEffect()
    const bridgeOpen = bridgeIsClear(saved.bridgeOpen, effect, now)
    const motion = effectMotion(saved.book.field)
    const props = readArtifacts?.() ?? sceneArtifacts(saved.book)
    const walking = path.length > 0
    const position = stepFrame(saved.position, bridgeOpen, { motion, props })
    const travelled = distance(saved.position, position)
    if (travelled > 0.001) {
      facing = Math.atan2(
        position.x - saved.position.x,
        (position.y - saved.position.y) / mapAspect,
      )
    }
    if (travelled > 0) onMove(position)
    if (walking && !path.length) onWalkEnd?.()
    return { elapsed, saved, effect, bridgeOpen, motion, props, position, travelled }
  }
  function render(now: number, draw = true) {
    if (razor.frame(renderer, now, draw)) {
      lastTime = now
      return
    }
    const { elapsed, saved, effect, bridgeOpen, motion, props, position, travelled } =
      advanceSimulation(now)
    if (!draw) {
      lastTime = now
      return
    }

    duel.tick({ time, elapsed, position, nen: readNen(), bridgeOpen })
    const pose = duel.pose()
    const nen = readNen()
    shoulder = THREE.MathUtils.damp(shoulder, pose.view.phase === 'active' ? 1 : 0, 7, elapsed)

    placeAvatar(position, motion)
    const active = actors.advance(props, { book: saved.book, position, elapsed })
    const inView = fieldNen
      .advance({ nen, props: active.props, time, expedition: saved })
      .filter((prop) => distance(prop.point, position) < 38 + prop.size)
    const nearby = nearestArtifact(inView, position, distance)
    onArtifact?.(nearby)
    artifacts.draw(inView, {
      position: worldPoint,
      time,
      camera,
      xray: Boolean(saved.book.field.conditions.rayons),
      nearby,
      actors: active.poses,
      recoil: fieldNen.recoil,
    })
    dress(motion, saved.book.equipped, time)
    if (pose.attack) facing = pose.attack.yaw
    adventurer.root.rotation.y = turnToward(adventurer.root.rotation.y, facing, elapsed || 1)
    adjustCamera(elapsed, position)
    const cue = readCardCue?.()
    flightCamera(cue, now, position)
    onHeading(yaw)

    drawCompanion(elapsed)
    drawDuel(pose, nen)
    drawAura({
      time,
      mode: nen.technique.mode,
      aura: nen.aura,
      concealed: nen.technique.in,
      intent: pose.attack ? 0.7 : 0.18,
    })
    playFootstep(travelled, elapsed)
    drawManifestation(cue, {
      now,
      actor: adventurer.root.position,
      avatar: adventurer.body,
      camera,
      project: worldPoint,
      book: saved.book,
    })
    animateLandscape(time, adventurer.root.position)
    animateSites({
      time,
      now,
      position,
      surveying,
      found: saved.found,
      bridgeOpen: saved.bridgeOpen,
      effect,
    })
    fieldNen.draw({ nen, expedition: saved, time, adventurer: adventurer.root.position })
    drawScene(saved.bridgeOpen)
    lastTime = now
  }

  const sizing = new ResizeObserver(resize)
  sizing.observe(canvas)
  resize()
  function pause() {
    buttons.clear()
    path = []
    onWalkEnd?.()
    duel.guard(false)
  }

  function contextLost(event: Event) {
    event.preventDefault()
    onUnavailable()
  }
  canvas.addEventListener('webglcontextlost', contextLost)
  window.addEventListener('blur', pause)
  if (runFrames) runFrames(render, scene)
  else renderer.setAnimationLoop((now) => render(now))
  return {
    pickArtifact(clientX: number, clientY: number) {
      if (surveying) return
      const { book, position } = readExpedition()
      const props = readArtifacts?.() ?? sceneArtifacts(book)
      const key = artifacts.pick(canvas, camera, { x: clientX, y: clientY })
      const prop = props.find((item) => item.key === key)
      return prop && nearestArtifact([fieldNen.pointFor(actors.pointFor(prop))], position, distance)
    },
    razor,
    leaveDuel: duel.leave,
    startGenthru: () => duel.start(readExpedition().position),
    healPlayer: duel.heal,
    pause,
    guard: duel.guard,
    strike(kind: 'light' | 'heavy') {
      if (duel.queue(kind, { yaw }) && readNen().cast?.hatsu.kind === 'rest') onHatsuInterrupted()
    },
    prepareHatsu(hatsu: Hatsu) {
      const expedition = readExpedition()
      return (
        duel.prepareHatsu(hatsu, {
          position: expedition.position,
          yaw,
          bridgeOpen: expedition.bridgeOpen,
        }) ?? fieldNen.prepare({ hatsu, expedition, yaw })
      )
    },
    press(source: string, control: Control) {
      buttons.set(source, control)
      if (control === 'run') return
      path = []
      onWalkEnd?.()
    },
    release(source: string) {
      buttons.delete(source)
    },
    clearControls() {
      buttons.clear()
    },
    lookBy(horizontal: number, vertical: number) {
      yaw += horizontal
      pitch = inVisit
        ? THREE.MathUtils.clamp(pitch + vertical, exteriorPitch - 1.12, exteriorPitch + 1.12)
        : THREE.MathUtils.clamp(pitch + vertical, -0.32, 1.2)
    },
    setSurvey(active: boolean) {
      surveying = active
    },
    relocate(destination: Point) {
      pause()
      onMove({ ...destination })
      cameraAnchor.copy(worldPoint(destination))
      yaw = facing = initialYaw
    },
    goTo(destination: Point) {
      const { position, bridgeOpen, book } = readExpedition()
      const extra = propRouteClearance(readArtifacts?.() ?? sceneArtifacts(book))
      const route = planIslandWalk({ from: position, to: destination, bridgeOpen, extra })
      buttons.clear()
      path = route ?? []
      detourAvailable = true
      return Boolean(route)
    },
    dispose() {
      razor.stop()
      renderer.setAnimationLoop(null)
      sizing.disconnect()
      window.removeEventListener('blur', pause)
      canvas.removeEventListener('webglcontextlost', contextLost)
      adventurer.dispose()
      enemy.dispose()
      genthru.dispose()
      companion?.dispose()
      actors.clear()
      disposeMeshes(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

export type Exploration = Awaited<ReturnType<typeof startExploration>>
