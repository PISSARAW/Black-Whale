import * as T from 'three'
import { cityBackdrop } from '../../../hisoka-chrollo-master/chapter357/setDecor'
import { box } from './projection-cabin-set'

const steel = new T.MeshStandardMaterial({ color: 0x6a7989, roughness: 0.43, metalness: 0.38 })

function rail(group: T.Group, a: T.Vector3Tuple, b: T.Vector3Tuple) {
  const start = new T.Vector3(...a)
  const span = new T.Vector3(...b).sub(start)
  const tube = new T.Mesh(new T.CylinderGeometry(0.023, 0.025, span.length(), 12), steel)
  tube.position.copy(start).addScaledVector(span, 0.5)
  tube.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), span.normalize())
  group.add(tube)
}

function swings() {
  const frame = new T.Group()
  for (const x of [-2.11, 0]) {
    rail(frame, [x, 0, -1.32], [x, 2.25, -0.65])
    rail(frame, [x, 0, 0.025], [x, 2.25, -0.65])
  }
  rail(frame, [-2.19, 2.25, -0.65], [0.09, 2.25, -0.65])
  const seat = new T.Group()
  seat.position.set(-1.06, 2.24, -0.65)
  const chain = new T.TorusGeometry(0.025, 0.0045, 6, 12)
  for (const x of [-0.23, 0.23]) {
    for (let link = 0; link < 39; link++) {
      const ring = new T.Mesh(chain, steel)
      ring.position.set(x, -0.022 - 0.0435 * link, 0)
      ring.rotation.y = (Math.PI / 2) * (link % 2)
      seat.add(ring)
    }
  }
  seat.add(box([0.54, 0.041, 0.3], [0, -1.72, 0], new T.MeshStandardMaterial({ color: 0x483a38 })))
  frame.add(seat)
  return { frame, seat }
}

function sceneOfPark() {
  const { frame, seat } = swings()
  const scene = new T.Scene()
  scene.background = new T.Color(0x21242f)
  scene.fog = new T.FogExp2(0x323845, 0.051)
  scene.add(
    frame,
    cityBackdrop([0, 2.39, -10.33], [26, 5.63]),
    box([13, 0.16, 11], [0, -0.08, -2.02], new T.MeshStandardMaterial({ color: 0x394251 })),
    box([3.44, 0.009, 2.9], [-1.1, 0.003, -0.57], new T.MeshStandardMaterial({ color: 0x665c56 })),
    new T.HemisphereLight(0xb9ccea, 0x685e63, 1.32),
  )
  const lamp = new T.DirectionalLight(0xd0dbef, 1.43)
  lamp.position.set(1.7, 4.3, 3.2)
  scene.add(lamp)
  for (const x of [-3.1, 0.66]) {
    const post = new T.Mesh(
      new T.CylinderGeometry(0.026, 0.035, 0.91, 10),
      new T.MeshStandardMaterial({ color: 0x384556 }),
    )
    post.position.set(x, 0.455, 0.76)
    scene.add(post)
  }
  for (let i = 0; i < 24; i++) {
    const tape = new T.Mesh(
      new T.PlaneGeometry(0.16, 0.052),
      new T.MeshBasicMaterial({ color: i % 2 ? 0x5a492b : 0xe9bc59, side: T.DoubleSide }),
    )
    tape.position.set(-3.12 + i * 0.159, 0.8 - 0.08 * Math.sin((i / 23) * Math.PI), 0.761)
    scene.add(tape)
  }
  return { seat, scene }
}

function caption(ctx: CanvasRenderingContext2D, identified: boolean) {
  ctx.fillStyle = '#811e29'
  ctx.fillRect(22, 21, 100, 25)
  ctx.font = 'bold 15px sans-serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText('NEWS', 34, 39)
  ctx.fillStyle = '#121a28'
  ctx.fillRect(0, 266, 640, 94)
  ctx.fillStyle = '#af3240'
  ctx.fillRect(0, 266, 9, 94)
  ctx.fillStyle = '#b7c8dd'
  ctx.font = 'bold 14px sans-serif'
  ctx.fillText('HEAVENS ARENA', 23, 292)
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 29px sans-serif'
  ctx.fillText(identified ? 'Shalnark and Kortopi found dead' : 'Two men found dead', 23, 327)
}

export function televisionNews() {
  const { seat, scene } = sceneOfPark()
  const news = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  news.setSize(640, 360)
  const camera = new T.PerspectiveCamera(42, 16 / 9, 0.03, 60)
  const screen = document.createElement('canvas')
  screen.width = 640
  screen.height = 360
  const ctx = screen.getContext('2d')!
  const texture = new T.CanvasTexture(screen)
  texture.colorSpace = T.SRGBColorSpace
  return {
    texture,
    frame(time: number) {
      const follow = T.MathUtils.smoothstep(time, 0, 5)
      camera.position.set(-3.65 + 0.63 * follow, 1.94 - 0.17 * follow, 3.41 - 0.34 * follow)
      camera.lookAt(-1.03, 0.91, -0.75)
      seat.rotation.x = 0.07 * Math.sin(time * 4.1) * (1 - 0.53 * follow)
      news.render(scene, camera)
      ctx.drawImage(news.domElement, 0, 0)
      ctx.fillStyle = '#2233431c'
      ctx.fillRect(0, 0, 640, 360)
      caption(ctx, time >= 3.83)
      texture.needsUpdate = true
    },
  }
}
