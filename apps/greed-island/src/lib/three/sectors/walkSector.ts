import * as THREE from 'three'
import { usesTouchLayout } from '../../touchLayout'
import type { SectorEntry } from '../../sectorAtlas'
import type { TourCharacter } from '../../tourCharacters'
import type { Book } from '../../cards/book'
import type { FieldProp } from '../../cards/effects/state'
import { nearestArtifact, type CardCue } from '../../cards/effects/stage'
import type { Point } from '@black-whale/island-kit/geography'
import { canApproachProp, effectMotion, fieldAvatar, fieldProps } from '../cardEffects'
import { createCardManifestation } from '../cardManifestation'
import { makeAdventurer } from '../adventurer'
import { wardrobeEdition } from '../../expeditionWardrobe'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import { buildModelSector } from './modelSector'
import { exchangeTraffic } from './exchangeTraffic'
import type { IslandActorPose } from '../islandActors'
import type { Footing } from './modelGround'
import { buildSector } from './sectorScene'

export type Control = 'forward' | 'back' | 'left' | 'right' | 'turn-left' | 'turn-right'

type Config = {
  canvas: HTMLCanvasElement
  character: TourCharacter
  entry: SectorEntry
  onNear: (label: string | undefined) => void
  onWalkOut: () => void
  readBook?: () => Book | undefined
  readCardCue?: () => CardCue | undefined
  readArtifacts?: () => FieldProp[]
  onArtifact?: (artifact: FieldProp | undefined) => void
  eyeLevel: boolean
}

export async function walkSector({
  canvas,
  character,
  entry,
  onNear,
  onWalkOut,
  readBook,
  readCardCue,
  readArtifacts,
  onArtifact,
  eyeLevel,
}: Config) {
  const model = await buildModelSector(entry)
  const schematic = model ? undefined : buildSector(entry)
  const map = model ?? schematic!
  const touch = usesTouchLayout()
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !touch,
    powerPreference: 'high-performance',
  })
  const scene = new THREE.Scene()
  const readWardrobe = () => wardrobeEdition(readBook?.()?.field)
  const artifacts = fieldProps(scene, readWardrobe)
  const drawManifestation = createCardManifestation(scene)
  const flashlight = new THREE.PointLight('#f6ffcf', 0, 15, 1.8)
  scene.add(flashlight)
  const fruit: THREE.Object3D[] = []
  if (entry.id === '100')
    map.root.traverse((object) => {
      if (object.userData.harvestFruit) fruit.push(object)
    })
  const camera = new THREE.PerspectiveCamera(59, 1, 0.06, 135)
  const buttons = new Map<string, Control>()
  const pivot = new THREE.Vector3()
  const cameraDirection = new THREE.Vector3()
  let player: Awaited<ReturnType<typeof makeAdventurer>>
  try {
    player = await makeAdventurer(character, readWardrobe)
  } catch (error) {
    renderer.dispose()
    disposeMeshes(map.root)
    throw error
  }
  const dress = fieldAvatar(player.root)
  let position: Footing = model ? model.spawn : { ...map.spawn, y: 0 }
  let yaw = Math.atan2(map.focus.x - position.x, map.focus.z - position.z)
  let pitch = eyeLevel ? 0 : 0.28
  let facing = yaw
  let previous: number | undefined
  let currentLabel: string | undefined
  let nearest: FieldProp | undefined
  let leaving = false
  const pace = eyeLevel ? 3.15 : 5.9
  const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1 : 1.55))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.17
  scene.background = new THREE.Color('#a9c1bc')
  scene.fog = new THREE.FogExp2('#a9c1bc', 0.02)
  const sky = new THREE.HemisphereLight('#e9f4e3', '#777052', 2.12)
  const sun = new THREE.DirectionalLight('#ffdfb6', 2.1)
  sun.position.set(-12, 24, 5)
  scene.add(map.root, player.root, sky, sun)
  player.root.visible = !eyeLevel

  function localPoint(point: Point, height = model?.spawn.y ?? 0) {
    return new THREE.Vector3(map.spawn.x + point.x, height, map.spawn.z + point.y)
  }

  const moveRivals = exchangeTraffic(entry.id, (from, to) => {
    const start = localPoint(from)
    const target = localPoint(to)
    if (!model) return schematic!.free(target)
    const result = model.move({ x: start.x, y: start.y, z: start.z }, target)
    return result.x === target.x && result.z === target.z
  })
  let displayedProps: FieldProp[] | undefined

  function resize() {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight, false)
  }

  function updateLabel() {
    let range = 4.2
    let label: string | undefined
    for (const node of map.nodes) {
      const gap = Math.hypot(position.x - node.position.x, position.z - node.position.z)
      if (gap >= range) continue
      range = gap
      label = node.label
    }
    if (label === currentLabel) return
    currentLabel = label
    onNear(label)
  }

  function movement(elapsed: number, speedFactor: number, props: FieldProp[]) {
    const pressed = new Set(buttons.values())
    const forward = Number(pressed.has('forward')) - Number(pressed.has('back'))
    const side = Number(pressed.has('right')) - Number(pressed.has('left'))
    yaw += (Number(pressed.has('turn-left')) - Number(pressed.has('turn-right'))) * elapsed * 2
    const speed = (elapsed * pace * speedFactor) / Math.max(1, Math.hypot(forward, side))
    const dx = (Math.sin(yaw) * forward - Math.cos(yaw) * side) * speed
    const dz = (Math.cos(yaw) * forward + Math.sin(yaw) * side) * speed
    let next = { ...position }
    if (model) {
      next = model.move(next, { x: next.x + dx, z: next.z })
      next = model.move(next, { x: next.x, z: next.z + dz })
    } else {
      if (schematic!.free({ x: next.x + dx, z: next.z })) next.x += dx
      if (schematic!.free({ x: next.x, z: next.z + dz })) next.z += dz
    }
    const local = { x: position.x - map.spawn.x, y: position.z - map.spawn.z }
    const candidate = { x: next.x - map.spawn.x, y: next.z - map.spawn.z }
    if (!canApproachProp(props, { from: local, next: candidate }, gap)) next = position
    const travelled = Math.hypot(next.x - position.x, next.z - position.z)
    if (travelled > 0.001) facing = Math.atan2(next.x - position.x, next.z - position.z)
    leaveThroughExit(next)
    position = next
    return travelled
  }

  function leaveThroughExit(next: Footing) {
    if (
      model &&
      !leaving &&
      position.z <= model.exit.z &&
      next.z > model.exit.z &&
      Math.abs(next.x - model.exit.x) <= model.exit.width / 2
    ) {
      leaving = true
      buttons.clear()
      onWalkOut()
    }
  }

  function cameraRange(radius: number) {
    const dx = -Math.sin(yaw) * Math.cos(pitch)
    const dz = -Math.cos(yaw) * Math.cos(pitch)
    if (model) return model.cameraRange(pivot, cameraDirection.set(dx, Math.sin(pitch), dz), radius)
    for (let d = 0.55; d <= radius; d += 0.27) {
      if (!schematic!.free({ x: pivot.x + d * dx, z: pivot.z + d * dz }))
        return Math.max(0.55, d - 0.24)
    }
    return radius
  }

  let sourceProps: FieldProp[] | undefined
  let anchored: FieldProp[] = []

  function locateProps() {
    const next = readArtifacts?.()
    if (next === sourceProps) return anchored
    sourceProps = next
    anchored = (next ?? []).map((prop) => {
      if (!prop.station) return prop
      const x = map.spawn.x + (map.focus.x - map.spawn.x) * 0.48 - 0.62
      const z = map.spawn.z + (map.focus.z - map.spawn.z) * 0.48
      const footing = model?.move(model.spawn, { x, z })
      const reached = footing?.x === x && footing.z === z
      const point =
        reached || !model ? { x: x - map.spawn.x, y: z - map.spawn.z } : { x: -0.65, y: -1.72 }
      return { ...prop, point, placement: { point, sector: entry.id, height: footing?.y } }
    })
    return anchored
  }

  function displayField({
    book,
    motion,
    props,
    now,
    actors,
  }: {
    book: Book | undefined
    motion: ReturnType<typeof effectMotion> | undefined
    props: FieldProp[]
    now: number
    actors: ReadonlyMap<number, IslandActorPose>
  }) {
    if (!book || !motion) return
    player.root.position.y += motion.altitude
    player.root.scale.set(
      motion.scale * motion.breadth,
      motion.scale,
      motion.scale * motion.breadth,
    )
    dress(motion, book.equipped, now / 1000)
    flashlight.position.copy(player.root.position).y += 1.2
    flashlight.intensity = motion.lamp ? 16 : 0
    const artifact = nearestArtifact(
      props,
      { x: position.x - map.spawn.x, y: position.z - map.spawn.z },
      gap,
    )
    if (artifact !== nearest) {
      nearest = artifact
      onArtifact?.(artifact)
    }
    for (const piece of fruit)
      piece.visible = !props.some((prop) => prop.form === 'harvest' && prop.display === 'busy')
    artifacts.draw(props, {
      position: localPoint,
      time: now / 1000,
      camera,
      xray: Boolean(book.field.conditions.rayons),
      nearby: artifact,
      actors,
    })
  }

  function render(now: number) {
    const dt = Math.min(0.038, (now - (previous ?? now)) / 1000)
    previous = now
    const book = readBook?.()
    const motion = book ? effectMotion(book.field, true) : undefined
    const props = locateProps()
    const distance = movement(dt, motion?.speed ?? 1, props)
    updateLabel()
    player.root.position.set(position.x, position.y + 0.035, position.z)
    const focus = { x: position.x - map.spawn.x, y: position.z - map.spawn.z }
    const active = moveRivals(props, focus, dt)
    displayedProps = active.props
    displayField({ book, motion, props: active.props, now, actors: active.poses })
    const turn = Math.atan2(
      Math.sin(facing - player.root.rotation.y),
      Math.cos(facing - player.root.rotation.y),
    )
    player.root.rotation.y += turn * (1 - Math.exp(-dt * 14))
    player.animate(now / 1000, distance, dt)

    positionCamera()
    const cue = readCardCue?.()
    drawManifestation(cue, {
      now,
      book,
      actor: player.root.position,
      avatar: player.body,
      camera,
      sector: entry.id,
      project: (point) => localPoint(point, cue?.from.height),
    })
    renderer.render(scene, camera)
  }

  function positionCamera() {
    if (eyeLevel) {
      const { x, y, z } = player.root.position
      camera.position.set(x, y + 1.63, z)
      camera.lookAt(x + Math.sin(yaw), camera.position.y - Math.tan(pitch), z + Math.cos(yaw))
      return
    }
    pivot.set(position.x, position.y + 1.38, position.z)
    const radius = cameraRange(camera.aspect < 0.85 ? 5.1 : 5.6)
    camera.position.set(
      pivot.x - Math.sin(yaw) * Math.cos(pitch) * radius,
      pivot.y + Math.sin(pitch) * radius,
      pivot.z - Math.cos(yaw) * Math.cos(pitch) * radius,
    )
    camera.lookAt(pivot)
  }

  const sizing = new ResizeObserver(resize)
  sizing.observe(canvas)
  resize()
  renderer.setAnimationLoop(render)
  return {
    press: (source: string, direction: Control) => buttons.set(source, direction),
    release: (source: string) => buttons.delete(source),
    pause: () => buttons.clear(),
    pickArtifact(clientX: number, clientY: number) {
      const key = artifacts.pick(canvas, camera, { x: clientX, y: clientY })
      const prop = (displayedProps ?? locateProps()).find((item) => item.key === key)
      return (
        prop &&
        nearestArtifact([prop], { x: position.x - map.spawn.x, y: position.z - map.spawn.z }, gap)
      )
    },
    cardPoint(reach = 1.55) {
      const x = position.x + Math.sin(yaw) * reach - Math.cos(yaw) * 0.65
      const z = position.z + Math.cos(yaw) * reach + Math.sin(yaw) * 0.65
      const valid = model
        ? model.move(position, { x, z })
        : schematic!.free({ x, z })
          ? { x, z }
          : position
      return {
        point: { x: valid.x - map.spawn.x, y: valid.z - map.spawn.z },
        height: model ? (valid as Footing).y : 0,
      }
    },
    turn(horizontal: number, vertical: number) {
      yaw += horizontal
      pitch = eyeLevel
        ? THREE.MathUtils.clamp(pitch + vertical, -1.12, 1.12)
        : THREE.MathUtils.clamp(pitch + vertical, -0.15, 0.86)
    },
    dispose() {
      renderer.setAnimationLoop(null)
      sizing.disconnect()
      player.dispose()
      disposeMeshes(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
