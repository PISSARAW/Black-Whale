import type { Page } from 'playwright/test'

// A scroll alone is also emitted by deep links. Trigger reading intent first,
// then move the viewport, including on mobile WebKit without mouse.wheel().
export async function scrollTimeline(page: Page, deltaY: number) {
  await page.locator('.reading-list').evaluate((node, deltaY) => {
    node.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY }))
    window.scrollBy(0, deltaY)
  }, deltaY)
}
