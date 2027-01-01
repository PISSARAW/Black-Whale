import { keepTourControls, revealTourControls } from './helpers/tour-toolbar'
import { expect, test } from 'playwright/test'
import { TOUR_CAMERA_TRACE_ATTRIBUTE } from '../apps/web/src/lib/components/tour/TourCameraTrace'
import { BUDGETS } from '../apps/web/src/lib/tour/frameBudget'
import { installTourCameraCapture } from './helpers/tour-camera'

test.beforeEach(keepTourControls)

/**
 * The walk, exercised on both projects.
 *
 * `pnpm test` runs no WebGL at all: the mesh, the visibility set and the dust
 * are tested as arrays, which is what makes them testable, and the consequence
 * is that nothing under `vitest` can tell whether the deck ever reached a
 * screen. Everything below is a load path a unit test cannot reach — the
 * composer building its chain of passes, the comfort settings surviving a
 * reload, the evidence card coming back from a real click on a real canvas.
 *
 * Deliberately not a pixel comparison. The tour's picture is a stack of
 * post-processing passes over a GPU the runner does not have, so a reference
 * capture would be a test of the CI machine's driver. What is asserted here is
 * that the walk *works*: it boots, it takes input, it answers with evidence,
 * and the visitor's settings are theirs.
 */

const ready = async (page: import('playwright/test').Page) => {
  const canvas = page.locator('#tour-stage-container canvas[data-engine]').first()
  await expect(canvas).toBeAttached({ timeout: 30_000 })
  // Attached is not sized: the scene is built after a dynamic import of
  // three.js, and the renderer only takes the container's size once it exists.
  await expect
    .poll(async () => canvas.evaluate((node) => (node as HTMLCanvasElement).width), {
      timeout: 30_000,
    })
    .toBeGreaterThan(0)
  return canvas
}

const ROYAL_NEN_SCENE =
  '/tour?eventId=ch-369-the-princes-send-their-guards-to-the-first-nen-class&space=tier-1-royal-residential-sector-room-1014-entrance'
const SIMULATION_KEY = 'black-whale:tour:simulation:v1'

async function raiseRen(page: import('playwright/test').Page) {
  await page.getByRole('button', { name: /^Nen ·/ }).click()
  await page.getByRole('button', { name: 'Ten', exact: true }).click()
  const ren = page.getByRole('button', { name: 'Ren', exact: true })
  await expect(ren).toBeEnabled()
  await ren.click()
}

async function readyNenScene(page: import('playwright/test').Page) {
  const canvas = await ready(page)
  await expect(canvas).toHaveAttribute('data-engine', /three\.js/)
  // WebKit can attach the canvas before its first draw. Advance the renderer
  // in frame pairs, staying below the first one-second aura beat.
  const loading = page.locator('.interlude')
  await page.clock.runFor(34)
  for (let frame = 1; frame < 14 && (await loading.count()); frame++) {
    await page.clock.runFor(34)
  }
  await expect(loading).toHaveCount(0)
}

test.describe('the walk', () => {
  test('boots the deck and says where the visitor is', async ({ page }) => {
    const response = await page.goto('/tour')
    expect(response?.status()).toBeLessThan(400)
    await ready(page)
    // The location read-out is written from the blueprint, so a deck that
    // reached the screen is a deck that named itself.
    await expect(page.locator('#tour-stage-container .location')).toBeVisible()
  })

  test('shows room photos in the plans after the 3D walk has started', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await installTourCameraCapture(page)
    test.slow()
    await page.goto('/fr/tour?space=tier-1-banquet-hall')

    const canvas = page.locator('#tour-stage-container canvas').first()
    await expect(canvas).toBeVisible({ timeout: 30_000 })
    await canvas.scrollIntoViewIfNeeded()
    await canvas.evaluate(
      (node, attribute) => node.setAttribute(attribute, ''),
      TOUR_CAMERA_TRACE_ATTRIBUTE,
    )
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.spaceId === 'tier-1-banquet-hall',
      undefined,
      { timeout: 30_000 },
    )

    await page.getByRole('button', { name: /^Plans\b/ }).click()
    const plan = page.getByRole('dialog', { name: 'Plans' })
    await expect(plan).toBeVisible()
    const rooms = plan.locator('.room-index')
    if ((await rooms.getAttribute('open')) === null) await rooms.locator('summary').click()
    await rooms.getByRole('searchbox').fill('Salle du banquet')
    const currentRoom = rooms.locator('button[aria-current="location"]')
    const photo = currentRoom.locator('img')
    await expect(photo).toHaveAttribute('src', /\/photos\/rooms\/tier-1-banquet-hall\.webp$/)
    await expect(photo).toBeVisible()
    await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(640)

    const servicePhoto = rooms.locator('img[src$="/tier-1-banquet-hall-service-end.webp"]')
    await expect(servicePhoto).toBeVisible()
    await expect
      .poll(() => servicePhoto.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(640)
    await servicePhoto.click()
    await expect(plan).toBeHidden()
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.spaceId === 'tier-1-banquet-hall-service-end',
      undefined,
      { timeout: 15_000 },
    )
    expect(errors).toEqual([])
  })

  test('hands over the evidence for what is in front of you', async ({ page, isMobile }) => {
    await page.goto('/tour')
    await ready(page)

    // The prompt is a button rather than only a key, because a phone has no
    // keyboard — so this is the same gesture on both projects.
    const ask = page.getByRole('button', { name: /Examine|Examiner/ })
    await expect(ask).toBeVisible({ timeout: 30_000 })
    // Centred rather than merely scrolled into view: the page's own header is
    // sticky, and Playwright's default lands the button underneath it.
    await expect(page.locator('#tour-stage-container canvas[data-engine]').first()).toBeVisible()
    await expect
      .poll(() =>
        ask.evaluate((node) => {
          node.scrollIntoView({ block: 'center', behavior: 'instant' })
          const rect = node.getBoundingClientRect()
          return node.contains(
            document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2),
          )
        }),
      )
      .toBe(true)
    if (isMobile) await ask.tap()
    else await ask.click()

    const card = page.getByRole('complementary', { name: /Evidence|Pièce à conviction/ })
    await expect(card).toBeVisible()
    // The card is evidence, so it must carry the two things evidence carries:
    // what this asserts, and where it comes from.
    // Standing in a room, the answer is that room's chapter; the one place the
    // walk may answer with nothing is out in the hull between two footprints,
    // and even there it says so rather than going quiet.
    await expect(
      card.getByText(
        /What this asserts|Ce que cela affirme|Nothing in front of you|Rien devant vous/,
      ),
    ).toBeVisible()

    const replaceEvidence = card.getByRole('button', { name: /Put it back|Reposer/ })
    if (isMobile) await replaceEvidence.tap()
    else {
      await replaceEvidence.evaluate((node) => node.scrollIntoView({ block: 'center' }))
      await replaceEvidence.click()
    }
    await expect(card).toBeHidden()
  })

  /**
   * ADR-003 gave the walk a server load. What is asserted here is the promise
   * that came with it: the ship is a reconstruction before it is a cast list,
   * so an event the archive cannot answer for is an empty ship rather than a
   * failed page — every corridor still walkable, every technique still castable,
   * and nobody in them.
   */
  test('boots empty rather than failing when the archive answers with nobody', async ({ page }) => {
    const response = await page.goto('/tour?eventId=no-such-event')
    expect(response?.status()).toBeLessThan(400)
    await ready(page)
    await expect(page.locator('#tour-stage-container .location')).toBeVisible()
  })

  /**
   * The frame budget, which is the one thing here that can only be checked in a
   * browser: `renderer.info` is a count of what three.js actually issued, so it
   * does not exist until something has been drawn.
   *
   * The runner draws on SwiftShader, so its frame rate is a fact about a
   * software rasteriser and is deliberately not asserted. Triangle and
   * draw-call counts are decided by the mesh and `visibility.ts`, though: they
   * must be non-zero and remain inside the selected palier's explicit budget.
   */
  test('measures the frame only when asked, and counts what was drawn', async ({ page }) => {
    await page.goto('/tour')
    await ready(page)
    // Off by default, in every build: the walk pays nothing for an instrument
    // nobody switched on.
    await expect(page.locator('#tour-frame-budget')).toHaveCount(0)

    await page.goto('/tour?frames')
    await ready(page)
    const meter = page.locator('#tour-frame-budget')
    // A window is half a second of frames, and the deck has to build first.
    await expect(meter).toBeVisible({ timeout: 30_000 })
    await expect(meter).toContainText(/img\/s|fps/)

    // The counters have to be the whole frame and not its last draw call — the
    // reason `meteredFrame` turns `info.autoReset` off. A deck that reached the
    // screen drew triangles.
    // Read one atomic measurement. textContent can join adjacent flex items
    // ("cpu 62" + "41 calls" becomes "cpu 6241 calls"), and translations
    // change the units and thousands separators.
    const counters = () =>
      meter.evaluate((node) => ({
        tier: node.dataset.tier === 'low' ? ('low' as const) : ('high' as const),
        triangles: Number(node.dataset.triangles),
        calls: Number(node.dataset.calls),
      }))

    // The first half-second can still contain the deck's one-off upload and
    // shader compilation. A budget describes the settled walk, so wait for a
    // complete steady window rather than freezing that transitional sample.
    await expect
      .poll(
        async () => {
          const reading = await counters()
          return (
            reading.triangles > 0 &&
            reading.triangles <= BUDGETS[reading.tier].triangles &&
            reading.calls > 0 &&
            reading.calls <= BUDGETS[reading.tier].calls
          )
        },
        { timeout: 30_000 },
      )
      .toBe(true)
  })

  test('keeps the scene controls large enough to touch', async ({ page }) => {
    await page.goto('/tour')
    await ready(page)

    const controls = [
      page.getByRole('button', { name: /Examine|Examiner/ }),
      page.getByRole('button', { name: /^Nen ·/ }),
    ]
    for (const control of controls) {
      await expect(control).toBeVisible({ timeout: 30_000 })
      const box = await control.boundingBox()
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44)
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
  })

  test('lets the visitor set the palier, and keeps it across a reload', async ({ page }) => {
    await page.goto('/tour')
    await ready(page)

    await revealTourControls(page)
    await page.getByRole('button', { name: /Options$/ }).click()
    const lighter = page.getByRole('button', { name: /^(Lighter|Allégée)$/ })
    await expect(lighter).toBeVisible({ timeout: 30_000 })
    await lighter.click()
    await expect(lighter).toHaveAttribute('aria-pressed', 'true')

    // The whole argument for the setting existing: a detection cannot know that
    // this machine throttles, and being made to say so on every visit is the
    // same as not being able to say it.
    await page.reload()
    await ready(page)
    await revealTourControls(page)
    await page.getByRole('button', { name: /Options$/ }).click()
    await expect(page.getByRole('button', { name: /^(Lighter|Allégée)$/ })).toHaveAttribute(
      'aria-pressed',
      'true',
      { timeout: 30_000 },
    )
  })

  test(
    'compiles high-tier room shaders without blanking the frame',
    { tag: '@chromium-touch' },
    async ({ page }) => {
      // Two complete scene boots plus a high-quality software-rendered capture.
      test.setTimeout(120_000)

      const shaderFailures: string[] = []
      const isShaderFailure = (line: string) =>
        /(WebGLProgram|GLSL|VALIDATE_STATUS|shader\s+(?:compile|error)|link program)/i.test(line)
      page.on('console', (message) => {
        if (message.type() === 'error' && isShaderFailure(message.text())) {
          shaderFailures.push(message.text())
        }
      })
      page.on('pageerror', (error) => {
        if (isShaderFailure(error.message)) shaderFailures.push(error.message)
      })

      await page.goto('/tour')
      await ready(page)
      await revealTourControls(page)
      await page.getByRole('button', { name: /Options$/ }).click()
      const fuller = page.getByRole('button', { name: /^(Fuller|Complète)$/ })
      await expect(fuller).toBeVisible({ timeout: 30_000 })
      await fuller.click()

      // Quality changes rebuild the renderer on the next visit. The frame meter
      // proves this capture exercises the high chain, including its depth pass.
      await page.goto('/tour?frames')
      await ready(page)
      await expect(page.locator('#tour-frame-budget')).toContainText(/\bhigh\b/, {
        timeout: 30_000,
      })

      await page.locator('details.scene-tools > summary').click()
      await page.getByRole('button', { name: /Clean photo|Photo sans interface/ }).click()
      const image = page.getByRole('img', { name: /Tour screenshot|Capture de la visite/ })
      await expect(image).toBeVisible({ timeout: 30_000 })

      const sample = await image.evaluate((node: HTMLImageElement) => {
        const canvas = document.createElement('canvas')
        canvas.width = Math.min(node.naturalWidth, 256)
        canvas.height = Math.min(node.naturalHeight, 144)
        const context = canvas.getContext('2d')
        if (!context) return { brightest: 0, visibleShare: 0 }
        context.drawImage(node, 0, 0, canvas.width, canvas.height)
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
        let brightest = 0
        let visible = 0
        for (let offset = 0; offset < pixels.length; offset += 4) {
          const light = pixels[offset] + pixels[offset + 1] + pixels[offset + 2]
          brightest = Math.max(brightest, light)
          if (light > 24) visible += 1
        }
        return { brightest, visibleShare: visible / (pixels.length / 4) }
      })

      expect(sample.brightest).toBeGreaterThan(60)
      expect(sample.visibleShare).toBeGreaterThan(0.01)
      expect(shaderFailures).toEqual([])
    },
  )

  test('persists witnessed hostile Nen only in simulated royal life', async ({ page }) => {
    // This exercises three scene boots. Keep the state/persistence check off
    // the expensive high-quality path, covered by the shader test above.
    test.setTimeout(180_000)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install({ time: new Date('2026-11-16T12:00:00Z') })
    await page.addInitScript(() => {
      localStorage.setItem('black-whale:tour-comfort', JSON.stringify({ quality: 'low' }))
    })
    await page.goto('/', { waitUntil: 'networkidle' })
    // This checks storage and mode boundaries, not the separately tested aura
    // economy. Pause the simulation beat before opening the royal scene so
    // software rendering cannot exhaust Ten/Ren between two pointer actions.
    await page.clock.pauseAt(new Date('2026-11-16T12:01:00Z'))
    await page.evaluate(() => localStorage.clear())
    await page.goto(ROYAL_NEN_SCENE)
    await readyNenScene(page)
    await raiseRen(page)
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), SIMULATION_KEY))
      .toBeNull()

    await page.evaluate(() => localStorage.clear())
    await page.goto(`${ROYAL_NEN_SCENE}&world=free`)
    await readyNenScene(page)
    await raiseRen(page)

    await expect
      .poll(
        () =>
          page.evaluate((key) => {
            const stored = localStorage.getItem(key)
            if (!stored) return null
            const state = JSON.parse(stored)
            return state.incidents.find((entry: string) => entry.startsWith('hostile-nen:')) ?? null
          }, SIMULATION_KEY),
        { timeout: 20_000 },
      )
      .not.toBeNull()

    await page.reload()
    await readyNenScene(page)
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? 'null')
          return state
            ? {
                incident: state.incidents.some((entry: string) => entry.startsWith('hostile-nen:')),
                reputation: state.reputation['prince-woble'],
                mode: state.player.nen.mode,
              }
            : null
        }, SIMULATION_KEY),
      )
      .toEqual({ incident: true, reputation: -10, mode: 'ren' })
  })
})
