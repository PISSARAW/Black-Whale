import { describe, expect, it, vi } from 'vitest'
import { hatsuStatusFr } from '../i18n/messages/hatsu-status/fr'
import {
  HATSU_INTERACTION_BY_KIND,
  type HatsuInteractionContext,
  type HatsuInteractionArgs,
} from './hatsuInteractions'
function control() {
  const el = {
    isConnected: true,
    style: {},
    click: vi.fn(),
    classList: { add: vi.fn() },
    closest: () => el,
  }
  return el as unknown as HTMLElement
}
function exercise(kind: 'restoration' | 'blast' | 'puppet' | 'windup') {
  const timers: (() => void)[] = []
  const applyTransform = vi.fn()
  const ctx = {
    selectedElements: [],
    windupPower: 0,
    m: hatsuStatusFr,
    remember: (el: HTMLElement) => el,
    addPoint: vi.fn(),
    applyTransform,
    targetLabel: () => 'control',
    schedule: (fn: () => void) => timers.push(fn),
  } as unknown as HatsuInteractionContext
  const use = (target: HTMLElement) =>
    HATSU_INTERACTION_BY_KIND[kind]!(ctx, {
      target,
      label: 'control',
      x: 1,
      y: 2,
    } as HatsuInteractionArgs)
  return { use, ctx, timers, applyTransform }
}
describe('site adaptations', () => {
  it('one antenna suffices and each order goes to the selected control', () => {
    const { use, timers } = exercise('puppet')
    const a = control(),
      b = control(),
      c = control()
    use(a)
    use(a)
    expect(a.click).toHaveBeenCalledOnce()
    timers.shift()!()
    use(b)
    use(c)
    use(b)
    expect(b.click).toHaveBeenCalledOnce()
    expect(c.click).not.toHaveBeenCalled()
  })
  it('does not alter controls when aiming Air Blow', () => {
    const { use } = exercise('blast')
    const a = control()
    use(a)
    expect(a.style).toEqual({})
    expect(a.click).not.toHaveBeenCalled()
  })
  it('only treats a connected target once, after a delay', () => {
    const { use, timers } = exercise('restoration')
    const a = control()
    use(a)
    use(a)
    expect(timers).toHaveLength(1)
    expect(a.classList.add).not.toHaveBeenCalled()
    timers.shift()!()
    expect(a.classList.add).toHaveBeenCalledWith('hatsu-restored')
  })
  it.each([1, 3, 7, 15])('releases %i rotations only against the chosen target', (n) => {
    const { use, ctx, applyTransform } = exercise('windup')
    const a = control(),
      b = control()
    for (let i = 0; i < n; i++) use(a)
    use(b)
    expect(applyTransform).toHaveBeenLastCalledWith(b, `translateX(${12 * n}px)`)
    expect(ctx.windupPower).toBe(0)
    expect(ctx.selectedElements).toEqual([])
  })
})
