import { it, expect, vi, afterEach } from 'vitest'
import { render } from 'svelte/server'
import { catalogue } from '../catalogue.server'
import { surface } from '../budget'
import { controls } from '../input'
import { frames } from './frame'
import { fold, searchIndex } from './search'
import Results from './Results.svelte'
import { panelFocus } from './focus'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))

afterEach(() => vi.unstubAllGlobals())
it.each([false, true])('indexes edition labels and aliases with fr=%s', (fr) => {
  const index = searchIndex(catalogue(null, fr))
  expect(index.find('York Shin')[0]?.id).toBe('he-047')
  expect(index.find('Yorknew City')[0]?.id).toBe('he-047')
  expect(fold('  Kukan’YÚ ')).toBe("kukan'yu")
  expect(searchIndex(catalogue(39, fr)).find('York Shin')).toEqual([])
  const items = index.find('')
  expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
  const html = render(Results, {
    props: { fr, items, selected: undefined, finder: {} as HTMLInputElement, visit: () => {} },
  }).body
  expect(html.match(/<button/g)).toHaveLength(25)
  expect(html).toContain(fr ? 'Afficher la suite' : 'Show more')
})
it('skips hidden canvases and limits 4K allocations', () => {
  expect(surface({ width: 0, height: 480 }, 3)).toBeUndefined()
  const target = surface({ width: 3840, height: 2160 }, 3)!
  expect(target.width * target.height).toBeLessThan(2402000)
})
it('merges bursts, queues subsequent frames and cancels outstanding work', () => {
  const pending = new Map<number, () => void>()
  let id = 0
  vi.stubGlobal('requestAnimationFrame', (fn: () => void) => {
    pending.set(++id, fn)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (n: number) => pending.delete(n))
  const paint = vi.fn(),
    queue = frames(paint)
  for (let i = 0; i < 50; i++) queue.refresh()
  expect(id).toBe(1)
  pending.get(1)!()
  expect(paint).toHaveBeenCalledOnce()
  queue.refresh()
  expect(id).toBe(2)
  queue.destroy()
  queue.refresh()
  expect(pending.has(2)).toBe(false)
  expect(id).toBe(2)
})
it('preserves browser zoom shortcuts and releases keyboard handlers', () => {
  const el = Object.assign(new EventTarget(), {
    getBoundingClientRect: () => ({ width: 320, height: 480 }),
  })
  const zoom = vi.fn()
  const off = controls(el as HTMLCanvasElement, {
    read: () => ({ x: 0.5, y: 0.5, zoom: 1, flat: true }),
    turn: () => false,
    local: () => false,
    reset: vi.fn(),
    move: vi.fn(),
    select: vi.fn(),
    zoom,
  })
  function press(ctrlKey: boolean) {
    el.dispatchEvent(
      Object.assign(new Event('keydown', { cancelable: true }), { key: '+', ctrlKey }),
    )
  }
  press(true)
  expect(zoom).not.toHaveBeenCalled()
  press(false)
  off()
  press(false)
  expect(zoom).toHaveBeenCalledOnce()
})
it('restores focus on close and ignores stale focus requests', async () => {
  class ElementStub {
    focus = vi.fn()
  }
  const trigger = new ElementStub(),
    button = new ElementStub()
  vi.stubGlobal('HTMLElement', ElementStub)
  vi.stubGlobal('document', { activeElement: trigger })
  const el = { isConnected: true, contains: () => true, querySelector: () => button }
  const action = panelFocus(el as unknown as HTMLElement, false)
  action.update(true)
  await Promise.resolve()
  expect(button.focus).toHaveBeenCalledOnce()
  action.update(false)
  expect(trigger.focus).toHaveBeenCalledOnce()
  action.update(true)
  action.destroy()
  await Promise.resolve()
  expect(button.focus).toHaveBeenCalledOnce()
})
