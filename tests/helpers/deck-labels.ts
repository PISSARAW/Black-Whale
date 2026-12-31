import type { Locator } from 'playwright/test'

// Use the painted SVG coordinates. WebKit's protocol box ignores CSS
// translations on SVG text, including the offsets applied to avoid overlap.
export async function passageGap(labels: Locator) {
  return labels.evaluateAll((nodes) => {
    const rect = (title: string) =>
      nodes.find((n) => n.textContent?.trim() === title)?.getBoundingClientRect()
    const hall = rect('Couloir arrière')
    const gate = rect('Route C')
    return hall && gate ? gate.left - hall.right : -1
  })
}
