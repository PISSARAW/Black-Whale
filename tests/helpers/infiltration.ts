import { expect, type Locator, type Page } from 'playwright/test'
import { installTourCameraCapture } from './tour-camera'

export type GroundPoint = readonly [number, number]

export async function observeInfiltration(page: Page) {
  await installTourCameraCapture(page)
  await page.addInitScript(() => {
    new MutationObserver(() => {
      for (const canvas of document.querySelectorAll('canvas:not([data-observe-tour-camera])')) {
        canvas.setAttribute('data-observe-tour-camera', '')
      }
    }).observe(document, { childList: true, subtree: true })
  })
}

export const coverCheck = (page: Page) =>
  page.getByRole('dialog').filter({ has: page.locator('#cover-check-title') })

export async function activate(control: Locator, touch: boolean) {
  if (touch) await control.tap()
  else await control.click()
}

async function walkInfiltration(page: Page, points: readonly GroundPoint[]) {
  await page.waitForFunction(() => window.tourCameraCapture.current?.spaceId)
  const joystick = page.getByRole('application', { name: 'Manche de marche' })
  return joystick.evaluate(async (stick, route) => {
    const rect = stick.getBoundingClientRect()
    const capture = window.tourCameraCapture
    let moving = false

    function finger(type: 'touchstart' | 'touchmove' | 'touchend', dx = 0, dy = 0) {
      // WebKit does not implement the Touch constructor. The joystick reads
      // changedTouches from the event, so provide the same data in both engines.
      const point = {
        identifier: 17,
        target: stick,
        clientX: rect.x + rect.width / 2 + dx,
        clientY: rect.y + rect.height / 2 + dy,
      }
      const event = new Event(type, { bubbles: true })
      Object.defineProperty(event, 'changedTouches', { value: [point] })
      stick.dispatchEvent(event)
      moving = type !== 'touchend'
    }

    function interruption(index: number) {
      if (document.querySelector('#cover-check-title')) return { index, state: 'check' as const }
      if (document.querySelector('[data-testid="infiltration-debrief"]'))
        return { index, state: 'finished' as const }
      return null
    }
    try {
      for (const [index, [x, z]] of route.entries()) {
        let closest = Infinity
        let stalledAt = performance.now()
        let previous = capture.current!
        for (;;) {
          const stopped = interruption(index)
          if (stopped) return stopped
          const frame = capture.current!
          const dx = x - frame.at[0]
          const dz = z - frame.at[1]
          const remaining = Math.hypot(dx, dz)
          if (remaining < 0.23) break
          // A software-rendered frame advances only a small step. Time out an
          // actual stall without imposing the same walking speed on both engines.
          if (remaining < closest - 0.05) {
            closest = remaining
            stalledAt = performance.now()
          }
          if (performance.now() - stalledAt > 20_000) {
            throw new Error(`Could not reach ${x},${z} from ${frame.at.join(',')}`)
          }
          function steer() {
            if (frame !== previous || !moving) {
              const strength = Math.min(0.92, Math.max(0.27, remaining * 0.7))
              const x = (dx * Math.cos(frame.yaw) - dz * Math.sin(frame.yaw)) / remaining
              const forward = (-dx * Math.sin(frame.yaw) - dz * Math.cos(frame.yaw)) / remaining
              finger(
                moving ? 'touchmove' : 'touchstart',
                46 * strength * x,
                -46 * strength * forward,
              )
              previous = frame
            }
          }
          steer()
          await new Promise(requestAnimationFrame)
        }
      }
      return { index: route.length, state: 'arrived' as const }
    } finally {
      if (moving) finger('touchend')
    }
  }, points)
}

export const routeToReport: readonly GroundPoint[] = [
  [-4, -3.4],
  [-2.25, -3.35],
  [-2.25, -1.97],
  [-0.5, -1.7],
  [-0.5, 2.4],
  [2, 3.45],
  [6.15, 3.45],
  [6.15, 5.03],
  [6.15, 6.43],
]

export const routeToExit = [...routeToReport].reverse().slice(1)

export async function answerCoverCheck(page: Page, input: { touch: boolean; fail?: boolean }) {
  const challenge = coverCheck(page)
  await expect(challenge).toBeVisible()
  const hint = await challenge.innerText()
  const preferAuthority = /qui vous a autorisé|a perçu votre aura/.test(hint)
  const preferOrder = !preferAuthority !== Boolean(input.fail)
  const choice = challenge.getByRole('button', {
    name: preferOrder ? /présenter/i : /vous a envoyé/i,
  })
  if (input.touch) await activate(choice, true)
  else await choice.press('Enter', { timeout: 10_000 })
  await expect(challenge).toBeHidden()
}

export async function followInfiltrationRoute(
  page: Page,
  options: {
    points: readonly GroundPoint[]
    touch: boolean
  },
) {
  let pending = options.points
  for (let count = 0; count <= 4; count += 1) {
    const report = await walkInfiltration(page, pending)
    if (report.state !== 'check') return report.state
    await answerCoverCheck(page, options)
    pending = pending.slice(report.index)
  }
  throw new Error('Repeated cover checks prevented movement.')
}
