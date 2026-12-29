import { describe, expect, it, vi } from 'vitest'
import { Vector2 } from 'three'
import { VisitWalk } from '$lib/tour/visitWalk.svelte'
import { sceneGestures } from './sceneGestures'

function controls(aiming = false) {
  const walk = new VisitWalk(() => {})
  const tap = vi.spyOn(walk, 'tap')
  const cast = vi.fn()
  const look = vi.fn()
  const lock = vi.fn()
  const { handlers } = sceneGestures({
    walk,
    look,
    lock,
    cast,
    aiming: () => aiming,
    canWalk: () => !aiming,
    aim: (x, y) => new Vector2(x, y),
    take: () => false,
    touch: () => {},
    sound: () => {},
    stick: () => null,
    locked: () => false,
    reticle: new Vector2(),
    castOnDown: () => false,
    lockedShot: () => false,
  })
  return { ...handlers, tap, cast, look, lock }
}

const mouse = (x: number) =>
  ({ button: 0, clientX: x, clientY: 100, movementX: 18, movementY: 0 }) as MouseEvent
const touch = (x: number) =>
  ({ changedTouches: [{ identifier: 7, clientX: x, clientY: 100 }] }) as unknown as TouchEvent

describe('choosing a destination without interfering with other controls', () => {
  it('lets a free click walk and a drag look around', () => {
    const input = controls()
    input.mouseDown(mouse(100))
    input.mouseUp()
    expect(input.tap).toHaveBeenCalledWith(new Vector2(100, 100))
    input.mouseDown(mouse(100))
    input.mouseMove(mouse(118))
    input.mouseUp()
    expect(input.look).toHaveBeenCalledWith(18, 0)
    expect(input.tap).toHaveBeenCalledTimes(1)
    expect(input.lock).not.toHaveBeenCalled()
  })
  it('uses a touch once, even when the device also sends a mouse click', () => {
    const input = controls()
    input.touchStart(touch(100))
    input.touchEnd(touch(100))
    input.mouseDown(mouse(100))
    input.mouseUp()
    input.touchStart(touch(100))
    input.touchMove(touch(130))
    input.touchEnd(touch(130))
    expect(input.tap).toHaveBeenCalledTimes(1)
    expect(input.look).toHaveBeenCalledOnce()
  })
  it('keeps touch casting and mouse pointer lock when aiming Nen', () => {
    const input = controls(true)
    input.mouseDown(mouse(100))
    input.mouseUp()
    expect(input.lock).toHaveBeenCalledOnce()
    input.touchStart(touch(100))
    input.touchEnd(touch(100))
    expect(input.cast).toHaveBeenCalledOnce()
    expect(input.tap).not.toHaveBeenCalled()
  })
})
