import { aspect } from '@black-whale/island-kit/geography'
import type { Point } from '../terrain'
import type { Control } from './exploration'

export function turnToward(current: number, target: number, elapsed: number) {
  const change = Math.atan2(Math.sin(target - current), Math.cos(target - current))
  return current + change * (1 - Math.exp(-elapsed * 10))
}

export function stepRelativeToView(position: Point, controls: Set<Control>, yaw: number) {
  const forward = Number(controls.has('forward')) - Number(controls.has('back'))
  const right = Number(controls.has('right')) - Number(controls.has('left'))
  const sin = Math.sin(yaw)
  const cos = Math.cos(yaw)
  return {
    x: position.x + sin * forward - cos * right,
    y: position.y + (cos * forward + sin * right) * aspect,
  }
}
