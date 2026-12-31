import { describe, expect, it } from 'vitest'
import { CircleGeometry, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three'
import { captureFacePart } from '@black-whale/scene-kit/tour/expressions/faceFeatures'
import {
  aimExpressionPupil,
  captureExpressionPupil,
} from '@black-whale/scene-kit/tour/expressions/eyeAperture'

function portrait() {
  const aperture = new Shape()
  aperture.moveTo(-0.032, 0)
  aperture.lineTo(0, 0.011)
  aperture.lineTo(0.032, 0)
  aperture.lineTo(0, -0.01)
  aperture.closePath()
  const material = new MeshBasicMaterial()
  const eye = new Mesh(new ShapeGeometry(aperture), material)
  const white = new Mesh(eye.geometry, material)
  white.name = 'eye-sclera'
  const iris = new Mesh(new CircleGeometry(0.006, 24), material)
  iris.name = 'eye-pupil'
  eye.add(white, iris)
  return { iris, pupil: captureExpressionPupil(captureFacePart(eye))[0]! }
}

describe('expression pupils', () => {
  it('limits diagonal gaze to the eye aperture', () => {
    const { iris, pupil } = portrait()
    aimExpressionPupil(pupil, { x: 0.015, y: -0.022 })
    const points = iris.geometry.getAttribute('position')
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i) + iris.position.x
      const y = points.getY(i) + iris.position.y
      expect(Math.abs(x) / 0.032 + Math.abs(y) / (y < 0 ? 0.01 : 0.011)).toBeLessThanOrEqual(
        1.00001,
      )
    }
    expect(iris.position.y).toBeLessThan(0)
  })

  it('keeps a small gaze through a blink and can return to center', () => {
    const { iris, pupil } = portrait()
    iris.parent!.scale.y = 0.07
    aimExpressionPupil(pupil, { x: 0.001, y: -0.001 })
    expect(iris.position.x).toBeCloseTo(0.001)
    expect(iris.position.y).toBeCloseTo(-0.001)
    aimExpressionPupil(pupil, { x: 0, y: 0 })
    expect(iris.position.x).toBe(0)
    expect(iris.position.y).toBe(0)
  })
})
