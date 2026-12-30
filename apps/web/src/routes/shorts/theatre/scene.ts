import * as T from 'three'
import { release } from '$lib/war/movements/scene/geometry'
import { controls } from '../../theories/gallery/controls'
import { hall } from './hall'
import { visit } from './visit'
import { bySight } from './positions'
import type { Show } from '../programme'

export type Events = {
  select: (index: number) => void
  view: (free: boolean) => void
  step: (delta: number) => void
  play: () => void
  initial: number
}
function picking(canvas: HTMLCanvasElement, camera: T.PerspectiveCamera, panels: T.Mesh[]) {
  const ray = new T.Raycaster()
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0)
  return (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      camera,
    )
    const panel = ray.intersectObjects(panels, false)[0]
    return {
      index: panel?.object.userData.index as number | undefined,
      ground: ray.ray.intersectPlane(floor, new T.Vector3()),
    }
  }
}
export function start(canvas: HTMLCanvasElement, shows: Show[], events: Events) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio))
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(
    46,
    canvas.clientWidth / Math.max(1, canvas.clientHeight),
    0.04,
    55,
  )
  scene.background = new T.Color(0x0b0810)
  const reflect = !!renderer.extensions.has('EXT_color_buffer_float')
  const room = hall(scene, shows, reflect)
  const visitor = visit(scene, camera, events.initial)
  const keys = new Set<string>()
  const pick = picking(canvas, camera, room.screens)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let current = events.initial,
    free = false,
    visible = true,
    paused = false,
    dead = false
  let frame = 0,
    last = 0,
    time = 0,
    wheelAt = -Infinity
  function select(index: number) {
    current = index
    events.select(index)
  }
  function aim(index: number) {
    keys.clear()
    select(index)
    visitor.seat(index, reduced.matches)
    wake()
  }
  function click(e: PointerEvent) {
    const { index, ground } = pick(e)
    if (index !== undefined) {
      if (index === current) events.play()
      else aim(index)
    } else if (ground) visitor.go(ground)
    wake()
  }
  function hover(e: PointerEvent) {
    if (e.buttons || e.pointerType !== 'mouse') return
    const interactive = pick(e).index !== undefined
    canvas.style.cursor = interactive ? 'pointer' : 'grab'
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.altKey || visitor.roaming) return
    e.preventDefault()
    e.stopImmediatePropagation()
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    if (Math.abs(delta) < 3 || e.timeStamp - wheelAt < 440) return
    wheelAt = e.timeStamp
    events.step(Math.sign(delta))
  }
  function wake() {
    if (!dead && !frame && visible && !paused && !document.hidden)
      frame = requestAnimationFrame(draw)
  }
  function update(dt: number) {
    time += dt
    visitor.move(time, dt, keys)
    visitor.follow()
    if (free !== visitor.roaming) {
      free = visitor.roaming
      events.view(free)
    }
    if (free) {
      const i = bySight(camera.position.x, camera.position.z, {
        angle: visitor.angle,
        count: shows.length,
      })
      if (i !== current) select(i)
    }
    room.animate(reduced.matches ? 0 : time, current)
    renderer.render(scene, camera)
    canvas.dataset.camera = camera.position
      .toArray()
      .map((n) => n.toFixed(2))
      .join(',')
    canvas.dataset.walking = String(visitor.walking)
    canvas.dataset.screen = String(current + 1)
  }
  function draw(now: number) {
    frame = 0
    if (dead || paused || !visible || document.hidden) return
    const busy = visitor.walking || visitor.rotating || keys.size
    const elapsed = now - last
    if (elapsed >= (busy ? 15 : 80)) {
      last = now
      update(Math.min(0.085, elapsed / 1000))
    }
    wake()
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    if (!visitor.roaming && !visitor.walking) visitor.seat(current, true)
    wake()
  }
  const detach = controls(canvas, {
    keys,
    refresh: wake,
    rotate: visitor.rotate,
    scale: visitor.scale,
    click,
  })
  canvas.addEventListener('pointermove', hover)
  canvas.addEventListener('wheel', wheel, { capture: true, passive: false })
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
    aim,
    explore: visitor.explore,
    steer: visitor.steer,
    pause(value: boolean) {
      paused = value
      if (value) {
        keys.clear()
        visitor.stop()
      } else wake()
    },
    dispose() {
      dead = true
      cancelAnimationFrame(frame)
      detach()
      document.removeEventListener('visibilitychange', wake)
      canvas.removeEventListener('pointermove', hover)
      canvas.removeEventListener('wheel', wheel, true)
      size.disconnect()
      observer.disconnect()
      visitor.dispose()
      room.dispose()
      release(scene)
      renderer.dispose()
    },
  }
}
