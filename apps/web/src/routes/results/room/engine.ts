import type { Cue } from './motion'
import * as T from 'three'
import { release } from '$lib/war/movements/scene/geometry'
import { traveller } from '../../community/scene/walker'
import { controls } from '../../theories/gallery/controls'
import { host } from './host'
import { lounge } from './decor'
import { glass, projection } from './table'
import type { Deck, Drink, Gesture, Pin } from '../dialogue'
export type View = 'bar' | 'walk' | 'table'
type Events = { mode: (view: View) => void; select: (deck: string) => void; talk: () => void }
const clamp = T.MathUtils.clamp
function light(scene: T.Scene) {
  scene.add(new T.HemisphereLight(0xffebdc, 0xc0adbd, 1.35))
  const key = new T.DirectionalLight(0xffe6ca, 1.92)
  key.position.set(-2, 3, 3)
  const rim = new T.DirectionalLight(0x81d8fe, 2.1)
  rim.position.set(1, 2, -3)
  scene.add(key, rim)
  for (const x of [-0.79, 0.79]) {
    const lamp = new T.PointLight(0xffad52, 0.87, 2.12)
    lamp.position.set(x, 1.34, 0.4)
    scene.add(lamp)
    const cabinet = new T.PointLight(0xffb85c, 1.42, 2.6)
    cabinet.position.set(x * 1.9, 1.64, -0.77)
    scene.add(cabinet)
  }
}
function navigation() {
  const visitor = traveller(0)
  const body = visitor.root
  body.position.set(-0.74, 0, 2.54)
  body.rotation.y = Math.PI
  const destination = body.position.clone()
  let distance = 0
  function restrict(p: T.Vector3) {
    p.x = clamp(p.x, -4.18, 4.18)
    p.z = clamp(p.z, Math.abs(p.x) < 0.88 ? 1.32 : 1.88, 5.08)
    p.y = 0
  }
  function walk(keys: Set<string>, { time, dt, yaw }: { time: number; dt: number; yaw: number }) {
    const pressed = (k: string) => Number(keys.has(k))
    const dir = new T.Vector3(
      pressed('right') - pressed('left'),
      0,
      pressed('down') - pressed('up'),
    )
    const manual = dir.lengthSq() > 0
    if (manual) dir.normalize().applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
    else dir.subVectors(destination, body.position)
    const from = body.position.clone()
    if (dir.length() > 0.012) {
      const step = Math.min(dir.length(), dt * 2.35)
      body.position.addScaledVector(dir.normalize(), step)
      restrict(body.position)
      body.rotation.y = Math.atan2(dir.x, dir.z)
    }
    if (manual) destination.copy(body.position)
    const amount = body.position.distanceTo(from)
    distance += amount
    visitor.pose(time, distance, amount > 0.0001)
    return amount > 0.0001
  }
  return {
    body,
    walk,
    go(point: T.Vector3) {
      restrict(point)
      destination.copy(point)
    },
    stop() {
      destination.copy(body.position)
    },
    dispose: visitor.dispose,
  }
}
export function start(canvas: HTMLCanvasElement, decks: Deck[], events: Events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(1.7, devicePixelRatio))
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.012, 32)
  scene.background = new T.Color(0x102138)
  light(scene)
  const disposeRoom = lounge(scene),
    elias = host(scene),
    viewer = navigation()
  scene.add(viewer.body)
  const hologram = projection(scene, decks),
    drink = glass(scene)
  const keys = new Set<string>(),
    ray = new T.Raycaster()
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let view: View = 'bar',
    yaw = 0,
    pitch = 0,
    zoom = 1
  let dead = false,
    visible = true,
    frame = 0,
    last = 0,
    time = 0
  let talkingUntil = 2.8,
    serving = false,
    serviceFrame = 0
  let afterService: Gesture | undefined
  let cue: Cue = 'welcome',
    started = 0,
    listeningUntil = 0,
    replyCount = 0
  function pose(next: Cue) {
    cue = next
    started = time
    wake()
  }
  function listen(focus: boolean) {
    listeningUntil = focus ? time + 7 : 0
    if (focus && cue === 'rest') pose('listen')
    if (!focus && cue === 'listen') pose('rest')
  }
  const focus = new T.Vector3(),
    desired = new T.Vector3()
  function wake() {
    if (!dead && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw)
  }
  function mode(value: View) {
    view = value
    yaw = 0
    pitch = 0
    zoom = 1
    if (value !== 'walk') keys.clear()
    viewer.stop()
    wake()
  }
  function speak(seconds: number, gesture?: Gesture) {
    talkingUntil = time + seconds
    if (cue === 'serve') afterService = gesture
    else if (seconds > 0) pose(gesture ?? (++replyCount % 2 ? 'reply' : 'toast'))
    wake()
  }
  function voiceDuration(seconds: number) {
    talkingUntil = time + seconds
    wake()
  }
  function serve(id?: Drink) {
    serving = !!id
    afterService = undefined
    if (!id && cue === 'serve') pose('rest')
    if (id) {
      drink.serve(id)
      pose('serve')
    }
    wake()
  }
  function select(deck: string, pin?: Pin) {
    hologram.show(deck, pin)
    wake()
  }
  function walkCamera() {
    const body = viewer.body.position
    focus.copy(body).y = 1.28
    const shoulder = Math.min(0.68, camera.aspect * 0.74)
    focus.x += Math.cos(yaw) * shoulder
    focus.z -= Math.sin(yaw) * shoulder
    const offset = new T.Vector3().setFromSphericalCoords(3.28 * zoom, 1.26 - pitch, yaw)
    desired.copy(focus).add(offset)
    desired.x = clamp(desired.x, -4.55, 4.55)
    desired.z = clamp(desired.z, 1.08, 5.44)
    desired.y = clamp(desired.y, 1.04, 2.94)
    if (desired.distanceToSquared(focus) < 2.1) desired.y = 2.91
    return camera.aspect < 0.86 ? 66 : 56
  }
  function compose() {
    const narrow = Math.max(0, 1.2 - camera.aspect)
    if (view === 'table') {
      focus.set(0, 1.34, 0.62)
      desired.setFromSphericalCoords((1.59 + narrow * 1.72) * zoom, 1.14 - pitch, yaw).add(focus)
      desired.y = Math.max(1.16, desired.y)
      camera.fov = 39
    } else if (view === 'walk') camera.fov = walkCamera()
    else {
      const portrait = camera.aspect < 0.94
      const lift = portrait ? 1.39 - 0.077 * serviceFrame : 1.324 - 0.13 * serviceFrame
      focus.set(0, lift, 0.052 + 0.21 * serviceFrame)
      const distance = 2.1 + narrow * 0.6 + (portrait ? 0.022 : 0.18) * serviceFrame
      desired.setFromSphericalCoords(distance * zoom, 1.415 - pitch, yaw).add(focus)
      camera.fov = 34
    }
    camera.position.copy(desired)
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function animate(dt: number) {
    if (view !== 'walk' && keys.size) {
      events.mode('walk')
    }
    viewer.body.visible = view === 'walk'
    const walking = view === 'walk' && viewer.walk(keys, { time, dt, yaw })
    hologram.base.visible = view === 'table'
    drink.cup.visible = serving && view !== 'table'
    serviceFrame = reduce ? Number(serving) : T.MathUtils.damp(serviceFrame, Number(serving), 4, dt)
    compose()
    animateHost()
    if (view === 'table') hologram.animate(reduce ? 0 : time)
    return walking
  }
  function advanceCue() {
    const listening = time < listeningUntil
    if (cue === 'listen' && !listening) pose('rest')
    if (cue === 'listen' || cue === 'rest') return
    const duration = cue === 'serve' ? 3.64 : cue === 'polish' ? 4.45 : 2.22
    if (time - started > duration) {
      pose(afterService ?? (listening ? 'listen' : 'rest'))
      afterService = undefined
    }
  }
  function animateHost() {
    const voice =
      !reduce && time < talkingUntil
        ? 0.44 + 0.32 * Math.sin(time * 28) + 0.19 * Math.sin(time * 13)
        : 0
    advanceCue()
    const action = reduce ? 'rest' : cue
    const order = elias.animate({
      time: reduce ? 0 : time,
      age: reduce ? 0 : time - started,
      voice,
      look: clamp(camera.position.x * 0.43, -0.54, 0.54),
      cue: action,
    })
    drink.cup.position.set(order.x, 1.057, order.z)
    canvas.dataset.gesture = action
    canvas.dataset.glass = serving ? order.z.toFixed(3) : ''
  }
  function elapsedSeconds(now: number) {
    const elapsed = last ? (now - last) / 1000 : 0
    last = now
    time += Math.min(0.2, elapsed)
    return Math.min(0.07, elapsed)
  }
  function draw(now: number) {
    frame = 0
    if (dead || !visible || document.hidden) return
    if (!reduce && now - last < 30 && !keys.size) {
      wake()
      return
    }
    const walking = animate(elapsedSeconds(now))
    renderer.render(scene, camera)
    canvas.dataset.camera = camera.position
      .toArray()
      .map((n) => n.toFixed(2))
      .join(',')
    canvas.dataset.walking = String(walking)
    canvas.dataset.speaking = String(time < talkingUntil)
    if (!reduce || walking || keys.size) wake()
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    wake()
  }
  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) * 2) / r.width - 1,
        1 - ((e.clientY - r.top) * 2) / r.height,
      ),
      camera,
    )
    if (view === 'table') {
      const hit = ray.intersectObjects(hologram.planes, false)[0]
      if (hit) events.select(hit.object.userData.deck)
      return
    }
    if (ray.intersectObject(elias.body, true).length) {
      events.talk()
      return
    }
    if (view !== 'walk') return
    const point = ray.ray.intersectPlane(floor, new T.Vector3())
    if (point) {
      viewer.go(point)
      wake()
    }
  }
  function scale(n: number) {
    zoom = clamp(zoom * n, 0.7, 1.46)
    wake()
  }
  const detach = controls(canvas, {
    keys,
    refresh: wake,
    click: aim,
    scale,
    rotate: (x, y) => {
      yaw -= x * 0.005
      if (view === 'bar') yaw = clamp(yaw, -0.66, 0.66)
      pitch = clamp(pitch + y * 0.004, -0.18, view === 'bar' ? 0.42 : 0.76)
      wake()
    },
  })
  const size = new ResizeObserver(resize)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else keys.clear()
  })
  size.observe(canvas)
  observer.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  resize()
  return {
    mode,
    speak,
    voiceDuration,
    listen,
    serve,
    select,
    scale,
    dispose() {
      dead = true
      cancelAnimationFrame(frame)
      detach()
      document.removeEventListener('visibilitychange', wake)
      size.disconnect()
      observer.disconnect()
      disposeRoom()
      hologram.dispose()
      viewer.dispose()
      release(scene)
      renderer.dispose()
    },
  }
}
