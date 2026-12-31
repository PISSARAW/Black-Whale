import * as T from 'three'
import { GUM_PROSTHESIS_COLOUR } from '@black-whale/clash/gumProsthesisAppearance'

const yAxis = new T.Vector3(0, 1, 0)
const gumGeometry = new T.CylinderGeometry(0.0037, 0.0041, 1, 9)
const lightGeometry = new T.CylinderGeometry(0.013, 0.013, 1, 10)

export function ribbon(count: number, colour = GUM_PROSTHESIS_COLOUR, thickness = 1) {
  const model = new T.Group()
  const core = new T.MeshBasicMaterial({
    color: colour,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  })
  const light = new T.MeshBasicMaterial({
    color: colour,
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
  })
  const strands = Array.from({ length: count }, () =>
    new T.Group().add(new T.Mesh(gumGeometry, core), new T.Mesh(lightGeometry, light)),
  )
  model.add(...strands)
  const axis = new T.Vector3()
  return {
    model,
    place(curve: T.Curve<T.Vector3>, opacity: number) {
      model.visible = opacity > 0.01
      core.opacity = 0.9 * opacity
      light.opacity = 0.19 * opacity
      strands.forEach((item, i) => {
        const a = curve.getPoint(i / count)
        const b = curve.getPoint((i + 1) / count)
        axis.copy(b).sub(a)
        item.position.copy(a).addScaledVector(axis, 0.5)
        const radius = (0.45 + 0.58 * opacity) * thickness
        item.scale.set(radius, axis.length() + 0.003, radius)
        item.quaternion.setFromUnitVectors(yAxis, axis.normalize())
      })
    },
  }
}
