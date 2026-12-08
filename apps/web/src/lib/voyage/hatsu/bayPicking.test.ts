import { PerspectiveCamera, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { createBayPicking, type Marker } from './bayPicking'

const origin = { left: 80, top: 120, width: 400, height: 300 }
const canvas = { getBoundingClientRect: () => origin } as HTMLCanvasElement

function pickMarker(picker: ReturnType<typeof createBayPicking<string>>, marker: Marker<string>) {
  return picker.pick(
    origin.left + (origin.width * marker.x) / 100,
    origin.top + (origin.height * marker.y) / 100,
  )
}

it('casts along the camera ray at separate world targets and ignores empty water', () => {
  const camera = new PerspectiveCamera(50, origin.width / origin.height, 0.1, 100)
  camera.position.set(0, 3, 10)
  camera.lookAt(0, 0, 0)
  const picker = createBayPicking<string>(canvas, camera)
  const targets = [
    { id: 'wood', position: new Vector3(-1, 0, 0) },
    { id: 'rope', position: new Vector3(1, 0, 0) },
  ]
  const markers = picker.update(targets)
  expect(markers.map((marker) => pickMarker(picker, marker))).toEqual(['wood', 'rope'])
  expect(picker.pick(origin.left + 5, origin.top + 5)).toBeUndefined()
  expect(picker.pick(origin.left - 10, origin.top + 100)).toBeUndefined()
  picker.update(targets.slice(1))
  expect(pickMarker(picker, markers[0]!)).toBeUndefined()
})

it('reprojects targets after the weather camera and the body move', () => {
  const camera = new PerspectiveCamera(50, origin.width / origin.height, 0.1, 100)
  camera.position.set(0, 0, 10)
  const picker = createBayPicking<string>(canvas, camera)
  const target = { id: 'cleat', position: new Vector3(0, 0, 0) }
  const [before] = picker.update([target])
  target.position.x += 3
  camera.position.x += 0.5
  const [after] = picker.update([target])
  expect(after!.x).toBeGreaterThan(before!.x)
  expect(pickMarker(picker, after!)).toBe('cleat')
  expect(pickMarker(picker, before!)).toBeUndefined()
})
