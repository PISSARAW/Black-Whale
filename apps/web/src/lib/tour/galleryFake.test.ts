import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { GalleryFakeGesture } from './GalleryFakeGesture'
import {
  GALLERY_FAKE_CLOSE_SECONDS,
  GALLERY_FAKE_END_SECONDS,
  GALLERY_FAKE_TOUCH_SECONDS,
} from './galleryFake'

function cast() {
  const camera = new THREE.PerspectiveCamera()
  camera.position.set(-150.75, 1.7, 9.3)
  camera.rotation.y = Math.PI / 2
  camera.updateMatrixWorld()
  const counter = new THREE.Vector3(-151.25, 1.16, 9.3)
  const gesture = new GalleryFakeGesture(THREE, new THREE.Scene(), {
    glow: (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity }),
    identity: 'chrollo-lucilfer',
  })
  return { gesture, camera, counter }
}

describe('Gallery Fake at the observation deck counter', () => {
  it.each(
    [
      [0, 0.672, 1.479, 2.244, 2.96, 3.64, 4.35, 5.12],
      [0, 3, 6, 9, 12, 15, 18, 21],
    ].map((clocks) => ({ clocks })),
  )(
    'shows the closed book and contacts the counter before releasing it at $clocks',
    ({ clocks }) => {
      const { gesture, camera, counter } = cast()
      try {
        const ages = clocks.map((clock) => gesture.advance(clock))
        const firstTouch = ages.findIndex((age) => age >= GALLERY_FAKE_TOUCH_SECONDS)
        expect(ages[firstTouch - 1]).toBeGreaterThanOrEqual(GALLERY_FAKE_CLOSE_SECONDS)
        const seconds = ages[firstTouch]
        expect(seconds).toBeLessThan(GALLERY_FAKE_END_SECONDS)
        expect(gesture.update(camera, counter, { seconds, copied: false })).toBe(true)
        expect(gesture.update(camera, null, { seconds, copied: false })).toBe(false)
        expect(ages.at(-1)).toBeGreaterThanOrEqual(GALLERY_FAKE_END_SECONDS)
      } finally {
        gesture.dispose()
      }
    },
  )

  it('keeps real time at normal frame rates and starts each cast at zero', () => {
    const { gesture } = cast()
    try {
      for (let frame = 0; frame <= 180; frame++) {
        const elapsed = frame / 60
        expect(gesture.advance(40 + elapsed)).toBeCloseTo(elapsed)
      }
    } finally {
      gesture.dispose()
    }
  })
})
