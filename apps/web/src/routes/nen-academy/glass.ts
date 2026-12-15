import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  Mesh,
  MeshPhongMaterial,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  HemisphereLight,
  DirectionalLight,
} from 'three'
export function glass(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new Scene(),
    camera = new PerspectiveCamera(35, 520 / 300, 0.1, 30)
  const light = new DirectionalLight(0xffedc4, 3)
  light.position.set(3, 5, 2)
  scene.add(light, new HemisphereLight(0xbdefff, 0x325650, 2))
  const items: Mesh<CylinderGeometry | SphereGeometry | TorusGeometry, MeshPhongMaterial>[] = []
  function add(
    shape: CylinderGeometry | SphereGeometry | TorusGeometry,
    color: number,
    opacity = 1,
  ) {
    const obj = new Mesh(
      shape,
      new MeshPhongMaterial({
        color,
        opacity,
        transparent: opacity < 1,
        depthWrite: opacity === 1,
      }),
    )
    scene.add(obj)
    items.push(obj)
    return obj
  }
  add(new CylinderGeometry(1.05, 0.94, 2, 64, 1, true), 0xd6ffff, 0.19)
  const water = add(new CylinderGeometry(1, 0.92, 1.4, 64), 0x38bfce, 0.65)
  const leaf = add(new SphereGeometry(0.38, 24, 16), 0x91ce35)
  leaf.scale.set(1, 0.12, 0.43)
  for (const y of [-1, 1])
    add(new TorusGeometry(y === 1 ? 1.05 : 0.94, 0.025, 8, 64), 0xeeffff).rotation.set(
      Math.PI / 2,
      0,
      0,
    )
  items[3].position.y = -1
  items[4].position.y = 1
  const ring = add(new TorusGeometry(0.66, 0.035, 8, 64), 0xffbd3d)
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.43
  const dust = Array.from({ length: 21 }, (_, i) => {
    const o = add(new SphereGeometry(0.047), 0xffdf98)
    o.position.set(0.66 * Math.sin(i), 0.37 - (i % 4) * 0.17, 0.54 * Math.cos(i * 3))
    return o
  })
  function draw(type: number, angle: number) {
    camera.position.set(4.6 * Math.sin(angle * 0.01745), 2.3, 4.6 * Math.cos(angle * 0.01745))
    camera.lookAt(0, 0, 0)
    water.scale.y = type === 0 ? 1.4 : 1
    water.position.y = -1 + 0.7 * water.scale.y
    water.material.color.setHex(type === 5 ? 0xc786ff : 0x38bfce)
    leaf.position.set(type === 4 ? 0.65 : 0, water.position.y * 2 + 1.04, 0)
    leaf.rotation.y = type === 4 ? 1.4 : 0.35
    ring.visible = type === 3
    for (const o of dust) o.visible = type === 2
    renderer.render(scene, camera)
  }
  return {
    draw,
    dispose() {
      for (const o of items) {
        o.geometry.dispose()
        o.material.dispose()
      }
      renderer.dispose()
    },
  }
}
