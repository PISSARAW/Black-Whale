import type { Page } from 'playwright/test'

export async function swipeList(page: Page, delta: { x: number; y: number }) {
  await page.locator('.reading-list').evaluate((node, delta) => {
    const start = { identifier: 1, target: node, clientX: 295, clientY: 460 }
    const end = { ...start, clientX: start.clientX - delta.x, clientY: start.clientY - delta.y }
    const send = (type: string, point: typeof start) => {
      const event = new Event(type, { bubbles: true })
      const touches = type === 'touchend' ? [] : [point]
      node.dispatchEvent(Object.assign(event, { touches, changedTouches: [point] }))
    }
    send('touchstart', start)
    send('touchmove', end)
    // Synthetic touch events lack the browser's default viewport movement.
    if (delta.y) window.scrollBy({ top: delta.y, behavior: 'instant' })
    send('touchend', end)
  }, delta)
}

export async function scrollList(page: Page, delta: number, touch: boolean) {
  if (touch) return swipeList(page, { x: 0, y: delta })
  const viewport = page.viewportSize()!
  await page.mouse.move(viewport.width / 2, viewport.height * 0.6)
  await page.mouse.wheel(0, delta)
}
