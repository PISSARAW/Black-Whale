import type { Page } from 'playwright/test'

export async function disableWebGl(page: Page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type.startsWith('webgl') || type === 'experimental-webgl') return null
        return Reflect.apply(getContext, this, [type, ...args])
      },
    })
  })
}
