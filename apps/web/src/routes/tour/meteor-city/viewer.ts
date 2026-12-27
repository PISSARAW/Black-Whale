import { faceStone, marker, toMemorial } from './memorial'
import { approachDoors, steer, threshold, updateMist } from './passage'
import { tourSpeech } from './tourSpeech'
import type { Caption } from './chatter'
import type { ChildId } from './roaming'
import * as THREE from 'three'
import { createEncounters, type Encounter } from './encounters'
import { createPedestrian } from './pedestrian'
import { createTerrain, type Terrain } from './terrain'
import { createCity, visibility } from './city'
import {
  route,
  type Point,
  areaFor,
  district,
  doorway,
  exits,
  eyeHeight,
  starts,
  placements,
  type Start,
  type Area,
} from './walking'
import { createLighting } from '../../../../demos/sarasa/meteor-city/lighting'
import type { LOCATIONS, Shot } from '../../../../demos/sarasa/meteor-city/locations'

type Place = (typeof LOCATIONS)[number]
const movement = new Map([
  ['z', 'forward'],
  ['w', 'forward'],
  ['arrowup', 'forward'],
  ['s', 'back'],
  ['arrowdown', 'back'],
  ['a', 'left'],
  ['q', 'left'],
  ['arrowleft', 'left'],
  ['d', 'right'],
  ['arrowright', 'right'],
  ['e', 'up'],
  ['c', 'down'],
  ['shift', 'fast'],
  [' ', 'jump'],
])

export interface Heading {
  landmark?: boolean
  pin?: ReturnType<typeof marker>
  to: string
  distance: number
  angle: number
}
interface Events {
  cancelled: () => void
  audible: (voices: boolean, ambient: boolean, music: boolean) => void
  speak: (line: Caption | null) => void
  party: (ids: ChildId[]) => void
  encounter: (value: Encounter) => void
  enter: (id: string) => void
  signs: (items: Heading[]) => void
  error: () => void
  grip: (active: boolean) => void
}

export function createViewer(canvas: HTMLCanvasElement, events: Events) {
  const city = createCity()
  const transition = threshold(canvas)
  let previousDraw = 0
  let area: Area = 'city'
  let id = ''
  let walking = true
  let pending = false
  let guide: Point[] = []
  let memorial = false
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.localClippingEnabled = true
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.17
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const lights = createLighting(scene)
  const speech = tourSpeech(scene, canvas, events.audible)
  const crowd = createEncounters(
    scene,
    (value) => {
      speech.encounter(value)
      events.encounter(value)
    },
    events.party,
  )
  crowd.listen((line) => {
    speech.caption(line)
    events.speak(line)
  }, speech.busy)
  let wake = 0
  const camera = new THREE.PerspectiveCamera(60, 1, 0.045, 1600)
  camera.rotation.order = 'YXZ'
  const held = new Set<string>()
  const direction = new THREE.Vector3()
  let model: THREE.Group | undefined
  const terrains = new WeakMap<THREE.Group, Terrain>()
  let body: ReturnType<typeof createPedestrian>
  let player: ReturnType<typeof import('./thirdPerson').createPlayer> | undefined
  let closed = false
  let settling = false
  let request = 0
  let frame = 0
  let last = 0
  let speed = 4

  function cancelGuide() {
    guide = []
    memorial = false
    events.cancelled()
  }
  function stride(pace: number) {
    const p = camera.position
    if (direction.z !== -1 || direction.x !== 0) cancelGuide()
    const next = guide[0]
    if (next) {
      direction.set(next.x - p.x, 0, next.z - p.z)
      const distance = direction.length()
      direction.setLength(Math.min(distance, pace))
    } else {
      direction.applyAxisAngle(camera.up, camera.rotation.y).normalize().multiplyScalar(pace)
    }
    body.move(p, direction)
    if (next && Math.hypot(next.x - p.x, next.z - p.z) < 0.04) guide.shift()
    if (memorial && !guide.length) arriveAtStone()
  }
  function arriveAtStone() {
    cancelGuide()
    stop()
    faceStone(camera)
  }

  function move(time: number) {
    const axis = (a: string, b: string) => Number(held.has(a)) - Number(held.has(b))
    const dt = THREE.MathUtils.clamp((time - last) / 1000, 0, 0.1)
    last = time
    const pace =
      dt * (player && walking ? Math.min(speed, 1.65) : speed) * (held.has('fast') ? 2.4 : 1)
    direction.set(axis('right', 'left'), 0, axis('back', 'forward'))
    if (walking) {
      if (direction.lengthSq()) stride(pace)
      settling = body.settle(camera.position, dt)
      events.grip(body.gripping)
      updateDistrict()
      return
    }
    direction.applyQuaternion(camera.quaternion)
    direction.y += axis('up', 'down')
    camera.position.addScaledVector(direction.normalize(), pace)
    camera.position.y = Math.max(0.35, camera.position.y)
  }

  function updateDistrict() {
    const next = district(area, camera.position)
    if (next !== id) {
      guide = []
      memorial = false
      id = next
      events.enter(id)
    }
    const door = doorway(id, camera.position)
    if (door?.arrival) void enter(door.to, door.arrival).catch(events.error)
  }

  function signs(view: THREE.PerspectiveCamera) {
    const { x, z } = camera.position
    const links = [...exits[id]]
    if (id === 'cimetiere') links.push({ to: id, x: starts[id][0], z: starts[id][1] })
    events.signs(
      links.map((exit) => {
        const dx = exit.x - x,
          dz = exit.z - z
        return {
          to: exit.to,
          landmark: exit.to === id,
          pin: exit.to === id ? marker(view) : undefined,
          distance: Math.ceil(Math.hypot(dx, dz)),
          angle: Math.atan2(dx, -dz) + camera.rotation.y,
        }
      }),
    )
  }

  function playerView(time: number, terrain: Terrain) {
    return walking && player
      ? player.frame(camera, {
          time,
          fast: held.has('fast'),
          motion: body.motion,
          terrain,
        })
      : { camera, redraw: false }
  }

  function background(time: number, terrain: Terrain) {
    const visible = crowd.tick({
      area,
      camera,
      terrain,
      time,
      walking,
      motion: body.motion,
      fast: held.has('fast'),
    })
    window.clearTimeout(wake)
    wake = window.setTimeout(invalidate, visible ? 42 : 350)
  }
  function updateAudio() {
    speech.animate(camera, walking ? id : '')
    speech.surroundings({
      camera,
      area,
      place: id,
      motion: body.motion,
      fast: held.has('fast'),
      player: player?.root,
      walking,
    })
  }
  function updateHeading(time: number) {
    const dt = Math.min(0.08, (time - previousDraw) / 1000)
    previousDraw = time
    if (steer(camera, guide[0], dt)) invalidate()
  }
  function updateSurroundings(group: THREE.Group, time: number) {
    if (walking) updateHeading(time)
    approachDoors(group, camera.position)
    if (area === 'city') updateMist(scene, camera.position)
    visibility(group, camera.position)
  }
  function draw(time: number) {
    frame = 0
    if (!model) return
    if ((held.size || settling) && !pending) move(time)
    updateSurroundings(model, time)
    const terrain = terrains.get(model)!
    background(time, terrain)
    const follow = playerView(time, terrain)
    if (walking) signs(follow.camera)
    updateAudio()
    renderer.render(scene, follow.camera)
    if (held.size || settling || follow.redraw) invalidate()
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function press(action: string, down: boolean) {
    if (!held.size && !settling) last = performance.now()
    if (action === 'jump' && walking && model) {
      body.jump(down)
      settling = true
    }
    if (down) held.add(action)
    else held.delete(action)
    invalidate()
  }
  function interact() {
    crowd.interact()
    canvas.focus({ preventScroll: true })
    invalidate()
  }
  function modified(event: KeyboardEvent) {
    return event.metaKey || event.ctrlKey || event.altKey
  }
  function keyboard(event: KeyboardEvent) {
    if (modified(event)) return
    if (event.type === 'keydown' && !event.repeat) {
      if (event.key.toLowerCase() === 'r') return answer()
      if (event.key.toLowerCase() === 'f') return interact()
      if (event.key === 'Escape') return crowd.close()
    }
    const action = movement.get(event.key.toLowerCase())
    if (!action) return
    event.preventDefault()
    if (event.repeat) return
    press(action, event.type === 'keydown')
  }
  function stop() {
    held.clear()
    body?.jump(false)
    events.grip(false)
  }
  let pointerX = 0
  let pointerY = 0
  function look(event: PointerEvent) {
    if (!canvas.hasPointerCapture(event.pointerId)) return
    cancelGuide()
    camera.rotation.y -= (event.clientX - pointerX) * 0.004
    camera.rotation.x = THREE.MathUtils.clamp(
      camera.rotation.x - (event.clientY - pointerY) * 0.004,
      -1.54,
      1.54,
    )
    pointerX = event.clientX
    pointerY = event.clientY
    invalidate()
  }
  function start(event: PointerEvent) {
    pointerX = event.clientX
    pointerY = event.clientY
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(event.pointerId)
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    invalidate()
  })
  resize.observe(canvas)
  canvas.addEventListener('keydown', keyboard)
  canvas.addEventListener('keyup', keyboard)
  canvas.addEventListener('blur', stop)
  window.addEventListener('blur', stop)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', look)

  function aim(shot: Shot) {
    stop()
    crowd.close()
    speech.reset()
    crowd.regroup()
    player?.reset()
    walking = false
    settling = false
    events.signs([])
    const at = placements[id]
    const transform = (point: Shot['from']) => {
      const v = new THREE.Vector3(...point)
      if (id === 'eglise') v.z -= 45.7
      else if (at)
        v.applyAxisAngle(camera.up, (at.turn * Math.PI) / 2).add(new THREE.Vector3(at.x, 0, at.z))
      return v
    }
    camera.position.copy(transform(shot.from))
    camera.lookAt(transform(shot.target))
    camera.fov = shot.fieldOfView ?? 52
    camera.updateProjectionMatrix()
    invalidate()
  }

  function spawn([x, z, turn]: Start) {
    guide = []
    memorial = false
    walking = true
    camera.position.set(x, eyeHeight(area, z), z)
    body.place(camera.position)
    crowd.close()
    speech.reset()
    crowd.regroup()
    player?.reset()
    events.grip(false)
    settling = false
    camera.rotation.set(0, (turn * Math.PI) / 2, 0, 'YXZ')
    if (id === 'cimetiere') faceStone(camera)
    camera.fov = 72
    camera.updateProjectionMatrix()
    invalidate()
  }

  function mountArea(target: Area, group: THREE.Group) {
    area = target
    if (model !== group) {
      model?.removeFromParent()
      model = group
      const terrain = terrains.get(group) ?? createTerrain(group)
      terrains.set(group, terrain)
      body = createPedestrian(terrain)
      lights.shadeModel(model)
      lights.setLighting(area === 'city' ? 'exterior' : 'interior', model)
      if (area === 'city') scene.fog = new THREE.Fog(0xb9b7a3, 12, 54)
      scene.add(model)
    }
    speed = area === 'city' ? 3.4 : 2.1
  }
  async function enter(next: string, start: Start) {
    const ticket = ++request
    pending = true
    const target = areaFor(next)
    const crossing = !!model && target !== area && walking
    transition.reset()
    const [group] = await Promise.all([city.load(target), crossing && transition.close()])
    if (ticket !== request) return false
    mountArea(target, group)
    pending = false
    id = next
    spawn(start)
    if (crossing) transition.open()
    events.enter(id)
    return true
  }

  function visit(place: Place) {
    stop()
    return enter(place.id, starts[place.id])
  }

  function face(to: string) {
    const exit = exits[id].find((e) => e.to === to)
    memorial = id === 'cimetiere' && to === id
    if (memorial) guide = toMemorial(camera.position)
    else if (exit) guide = route(id, camera.position, exit)
    else return
    canvas.focus({ preventScroll: true })
    invalidate()
  }

  async function embody(identity: string) {
    const module = identity ? await import('./thirdPerson') : null
    if (closed) return
    const next = module?.createPlayer(scene, identity)
    player?.dispose()
    speech.reset()
    speech.embody(identity)
    crowd.exclude(identity)
    player = next
    invalidate()
  }
  function destroy() {
    closed = true
    transition.reset()
    window.clearTimeout(wake)
    speech.dispose()
    crowd.dispose()
    player?.dispose()
    request++
    cancelAnimationFrame(frame)
    resize.disconnect()
    canvas.removeEventListener('keydown', keyboard)
    canvas.removeEventListener('keyup', keyboard)
    canvas.removeEventListener('blur', stop)
    window.removeEventListener('blur', stop)
    canvas.removeEventListener('pointerdown', start)
    canvas.removeEventListener('pointermove', look)
    city.dispose()
    lights.dispose()
    renderer.dispose()
  }
  function answer() {
    crowd.answer()
    canvas.focus({ preventScroll: true })
  }
  function invite() {
    crowd.invite()
    canvas.focus({ preventScroll: true })
    invalidate()
  }
  function release(id: ChildId) {
    crowd.release(id)
    canvas.focus({ preventScroll: true })
    invalidate()
  }
  return {
    cancelGuide,
    language: speech.language,
    voices: speech.toggle,
    ambience: speech.ambience,
    music: speech.music,
    reply: speech.reply,
    answer,
    invite,
    release,
    visit,
    aim,
    press,
    destroy,
    face,
    embody,
    interact,
  }
}
