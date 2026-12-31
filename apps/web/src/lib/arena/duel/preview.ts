import * as T from 'three'
import { exhibitionHall } from './gallery'
import { haze, shade, aura, release } from './energy'
import { performer } from './performer'
import { exhibition } from './motion'
import type { FighterId } from '@black-whale/clash/types'

export function preview(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const halo = haze()
  const scene = new T.Scene()
  const hall = exhibitionHall(halo)
  scene.add(hall.root)
  const camera = new T.PerspectiveCamera(33, 1, 0.045, 100)
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let ticket = 0,
    previous = 0,
    time = 0.1,
    turn = 0,
    target = 0,
    px = 0
  let disposed = false,
    drag = false
  function wake() {
    if (!ticket && !disposed && !document.hidden) ticket = requestAnimationFrame(draw)
  }
  function flank(right: boolean) {
    const glow = aura(halo, right ? 0xff4274 : 0x50cfff)
    const group = new T.Group()
    let actor: ReturnType<typeof performer> | undefined
    const contact = shade(halo)
    group.add(glow.root, contact)
    scene.add(group)
    return {
      update(id: FighterId) {
        if (actor?.id === id) return
        actor?.dispose()
        actor = performer(id)
        group.add(actor.root)
        wake()
      },
      animate(narrow: boolean) {
        const beat = exhibition(time, right)
        group.position.set((right ? 1 : -1) * (narrow ? 0.59 : 0.79), 0, right ? -0.075 : 0.08)
        group.rotation.y = (right ? -0.52 : 1.32) + Math.sin(time * 0.49) * 0.045
        actor?.pose(beat)
        glow.animate(beat)
        return !!actor
      },
      dispose: () => actor?.dispose(),
    }
  }
  const player = flank(false),
    enemy = flank(true)
  function frame(w: number, h: number) {
    const narrow = w < 740
    const ratio = w / h
    const orbit = turn + 0.075 * Math.sin(time * 0.42)
    const radius = Math.max(narrow ? 5.25 : 4.7, (narrow ? 4.84 : 6.92) / ratio)
    camera.position.set(
      radius * Math.sin(orbit),
      0.99 + 0.08 * Math.sin(time * 0.61),
      radius * Math.cos(orbit),
    )
    camera.lookAt(0, narrow ? 0.93 : 0.88, 0)
    camera.setViewOffset(w, h, narrow ? 0 : -w * 0.132, 0, w, h)
    return narrow
  }
  function draw(now: number) {
    ticket = 0
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h || document.hidden) return
    if (!calm.matches && now - previous < 31) {
      wake()
      return
    }
    const dt = Math.min(0.075, (now - previous) / 1000)
    previous = now
    if (!calm.matches) time += dt
    turn += (target - turn) * (calm.matches ? 1 : 1 - Math.exp(-11 * dt))
    const narrow = frame(w, h)
    hall.animate(time)
    const left = player.animate(narrow),
      right = enemy.animate(narrow)
    renderer.render(scene, camera)
    canvas.dataset.rendered = 'true'
    canvas.dataset.models = String(Number(left) + Number(right))
    if (!calm.matches) wake()
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(2350000 / (w * h))))
    renderer.setSize(w, h, false)
    wake()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const events = new AbortController()
  const opts = { signal: events.signal }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      drag = true
      px = e.clientX
      canvas.setPointerCapture(e.pointerId)
    },
    opts,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag) return
      target = T.MathUtils.clamp(target + (px - e.clientX) * 0.006, -1.34, 1.34)
      px = e.clientX
      wake()
    },
    opts,
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      drag = false
    },
    opts,
  )
  canvas.addEventListener(
    'dblclick',
    () => {
      target = 0
      wake()
    },
    opts,
  )
  document.addEventListener('visibilitychange', wake, opts)
  calm.addEventListener('change', wake, opts)
  resize()
  return {
    update: (a: FighterId, b: FighterId) => {
      player.update(a)
      enemy.update(b)
    },
    reset: () => {
      target = 0
      wake()
    },
    dispose: () => {
      disposed = true
      events.abort()
      observer.disconnect()
      cancelAnimationFrame(ticket)
      player.dispose()
      enemy.dispose()
      hall.back.shadow.dispose()
      release(scene)
      halo.dispose()
      renderer.dispose()
    },
  }
}
