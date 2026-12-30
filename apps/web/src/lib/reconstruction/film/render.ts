import * as T from 'three'
import { exterior, type Clock } from './exterior'
import { cabin } from './cabin'
import type { Feed } from './feeds'
import type { Camera } from './model'

function dispose(scene: T.Scene) {
  const materials = new Set<T.Material>()
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh || obj instanceof T.Line || obj instanceof T.Points)) return
    if (!obj.geometry.userData.sharedHuman) obj.geometry.dispose()
    for (const mat of [obj.material].flat()) materials.add(mat)
  })
  for (const mat of materials) {
    for (const item of Object.values(mat)) if (item instanceof T.Texture) item.dispose()
    mat.dispose()
  }
}
function sameOriginal(a?: Feed, b?: Feed) {
  return (
    a?.comparison === 'canon' &&
    b?.comparison === 'canon' &&
    a.actor === b.actor &&
    a.action === b.action
  )
}
export function renderer(canvas: HTMLCanvasElement, output?: { width: number; height: number }) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  gl.setPixelRatio(output ? 1 : Math.min(1.6, window.devicePixelRatio))
  gl.setClearColor(0x0e161c)
  gl.setScissorTest(true)
  let ship: ReturnType<typeof exterior> | undefined
  let rooms: (ReturnType<typeof cabin> | null)[] = []
  let sources: Feed[] = []
  let width = 0,
    height = 0
  let aura = false
  function change(feeds: Feed[], nen: boolean) {
    const keep = nen === aura && sameOriginal(sources[0], feeds[0])
    const original = keep ? rooms[0] : null
    for (const room of rooms) if (room && room !== original) dispose(room.scene)
    sources = feeds
    aura = nen
    rooms = feeds.map((feed, i) => {
      if (!i && original) return original
      return feed.room ? cabin(feed, nen) : null
    })
    if (feeds.some((f) => f.kind === 'ship')) ship ??= exterior()
  }
  function draw(clock: Clock, style: Camera, overview: boolean) {
    const { width: w, height: h } = output ?? {
      width: canvas.clientWidth,
      height: canvas.clientHeight,
    }
    if (!w || !h) return
    if (w !== width || h !== height) {
      gl.setSize(w, h, false)
      width = w
      height = h
    }
    gl.setScissor(0, 0, w, h)
    gl.clear()
    const cols = sources.length === 1 || (sources.length === 2 && w < h) ? 1 : 2
    const rows = Math.ceil(sources.length / cols)
    const tw = w / cols,
      th = h / rows
    sources.forEach((feed, i) => {
      const x = (i % cols) * tw,
        y = h - (1 + Math.floor(i / cols)) * th
      gl.setViewport(x, y, tw, th)
      gl.setScissor(x, y, tw, th)
      if (feed.kind === 'ship' && ship) {
        ship.update(clock, tw / th, overview)
        gl.render(ship.scene, ship.camera)
      }
      const room = rooms[i]
      if (room) {
        room.update(clock, tw / th, style)
        gl.render(room.scene, room.camera)
      }
    })
  }
  function destroy() {
    change([], false)
    if (ship) dispose(ship.scene)
    gl.dispose()
  }
  return { change, draw, destroy }
}
