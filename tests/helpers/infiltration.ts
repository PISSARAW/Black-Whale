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

async function prepareWalk(page: Page, touch: boolean) {
  await page.waitForFunction(() => window.tourCameraCapture.current?.spaceId)
  if (touch) {
    await page.getByRole('application', { name: 'Manche de marche' }).waitFor()
    return
  }
  await page
    .locator('canvas[data-observe-tour-camera]')
    .first()
    .hover({ position: { x: 515, y: 210 } })
  await page.mouse.down()
}

export async function walkInfiltration(
  page: Page,
  options: {
    points: readonly GroundPoint[]
    touch: boolean
  },
) {
  await prepareWalk(page, options.touch)
  try {
    return await page.evaluate(async ({ points, touch }) => {
      const canvas = document.querySelector('canvas[data-observe-tour-camera]')
      const stick = document.querySelector('[role=application]')
      const rect = stick?.getBoundingClientRect()
      if (!canvas || (touch && (!stick || !rect))) throw new Error('Movement controls are missing.')
      const capture = window.tourCameraCapture
      let moving = false

      const movementKeys = new Set<string>()

      function desktop(keys: string[]) {
        for (const code of new Set([...movementKeys, ...keys])) {
          const down = keys.includes(code)
          if (movementKeys.has(code) === down) continue
          canvas!.dispatchEvent(
            new KeyboardEvent(down ? 'keydown' : 'keyup', { bubbles: true, code }),
          )
          if (down) movementKeys.add(code)
          else movementKeys.delete(code)
        }
      }

      function directionKey(value: number, positive: string, negative: string) {
        if (value > 0.4) return [positive]
        if (value < -0.4) return [negative]
        return []
      }

      function finger(type: 'touchstart' | 'touchmove' | 'touchend', dx = 0, dy = 0) {
        // WebKit does not implement the Touch constructor. The joystick reads
        // changedTouches from the event, so provide the same data in both engines.
        const point = {
          identifier: 17,
          target: stick!,
          clientX: rect!.x + rect!.width / 2 + dx,
          clientY: rect!.y + rect!.height / 2 + dy,
        }
        const event = new Event(type, { bubbles: true })
        Object.defineProperty(event, 'changedTouches', { value: [point] })
        stick!.dispatchEvent(event)
        moving = type !== 'touchend'
      }

      function steer({
        dx,
        dz,
        remaining,
        yaw,
        step,
      }: {
        dx: number
        dz: number
        remaining: number
        yaw: number
        step: number
      }) {
        const x = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / remaining
        const forward = (-dx * Math.sin(yaw) - dz * Math.cos(yaw)) / remaining
        if (touch) {
          const strength = Math.min(0.92, Math.max(0.27, remaining * 0.7))
          finger(moving ? 'touchmove' : 'touchstart', 46 * strength * x, -46 * strength * forward)
          return
        }
        // Strafe toward the waypoint using the camera basis. Mouse deltas can
        // change with pointer lock and the headless browser's display scaling.
        if (step > Math.max(0.1, remaining / 2.5)) {
          desktop([])
          return
        }
        desktop([
          ...directionKey(x, 'KeyD', 'KeyA'),
          ...directionKey(forward, 'ArrowUp', 'ArrowDown'),
        ])
      }

      try {
        for (const [index, [x, z]] of points.entries()) {
          const deadline = performance.now() + 14_000
          let previous = capture.current!
          for (;;) {
            if (document.querySelector('#cover-check-title'))
              return { index, state: 'check' as const }
            if (document.querySelector('[data-testid="infiltration-debrief"]'))
              return { index, state: 'finished' as const }
            const frame = capture.current!
            const dx = x - frame.at[0]
            const dz = z - frame.at[1]
            const remaining = Math.hypot(dx, dz)
            if (remaining < 0.23) break
            if (performance.now() > deadline) {
              throw new Error(`Could not reach ${x},${z} from ${frame.at.join(',')}`)
            }
            if (frame !== previous || (touch && !moving)) {
              const step = Math.hypot(frame.at[0] - previous.at[0], frame.at[1] - previous.at[1])
              steer({ dx, dz, remaining, yaw: frame.yaw, step })
              previous = frame
            }
            await new Promise(requestAnimationFrame)
          }
        }
        return { index: points.length, state: 'arrived' as const }
      } finally {
        if (touch && moving) finger('touchend')
        else if (!touch) desktop([])
      }
    }, options)
  } finally {
    if (!options.touch) {
      await page.mouse.up()
      await page.keyboard.press('Tab')
    }
  }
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
  await activate(choice, input.touch)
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
    const report = await walkInfiltration(page, { ...options, points: pending })
    if (report.state !== 'check') return report.state
    await answerCoverCheck(page, options)
    pending = pending.slice(report.index)
  }
  throw new Error('Repeated cover checks prevented movement.')
}
