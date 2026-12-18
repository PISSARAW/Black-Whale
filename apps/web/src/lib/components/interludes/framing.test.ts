import { Mesh, OrthographicCamera, Scene, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { createPerformance } from './performances'
import { frameInterlude } from './framing'

const props = [
  ['melody', 'signature-flute'],
  ['kalluto-zoldyck', 'paper-fan'],
  ['leorio-paradinight', 'remote-punch'],
  ['saiyu', 'priest-staff'],
  ['prince-marayam', 'room-1013'],
  ['sevanti-hui-guo-rou', 'royal-dragon'],
  ['vergei', 'sealed-room'],
  ['prince-tubeppa', 'synthesis'],
  ['maor', 'tubeppa'],
  ['rising-sun', 'rising-sun'],
  ['belerainte', 'room-1013'],
]

it.each(props)('keeps %s’s %s inside the slanted mobile panel', (slug, name) => {
  const scene = new Scene()
  const animate = createPerformance(scene, slug)
  const camera = new OrthographicCamera()
  camera.position.z = 4
  const prop = scene.getObjectByName(name)!
  const point = new Vector3()
  for (const aspect of [253 / 238, 309 / 291, 223 / 180, 272 / 219]) {
    frameInterlude(camera, slug, { aspect, mobile: true })
    let edge = 0
    for (let frame = 0; frame < 48; frame++) {
      animate(frame / 20, camera)
      scene.updateMatrixWorld()
      camera.updateMatrixWorld()
      prop.traverseVisible((mesh) => {
        if (!(mesh instanceof Mesh)) return
        const positions = mesh.geometry.attributes.position
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld).project(camera)
          // PageInterlude scales the canvas and counter-skews it inside a 14% bevel.
          const x = point.x * 1.11
          const y = point.y * 1.11 + Math.tan(Math.PI / 36) * aspect * x
          edge = Math.max(edge, Math.abs(y), Math.abs(x - 0.14 * y) / 0.86)
        }
      })
    }
    expect(edge).toBeGreaterThan(0)
    expect(edge).toBeLessThan(1)
  }
})

it('restores desktop framing after leaving the mobile layout', () => {
  const camera = new OrthographicCamera()
  frameInterlude(camera, 'melody', { aspect: 1.06, mobile: true })
  frameInterlude(camera, 'melody', { aspect: 1.24, mobile: false })
  expect([camera.left, camera.right, camera.bottom, camera.top]).toEqual([-1.24, 1.24, -1, 1])
})
