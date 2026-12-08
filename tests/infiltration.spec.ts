import { expect, test } from 'playwright/test'
import {
  activate,
  answerCoverCheck,
  followInfiltrationRoute,
  observeInfiltration,
  routeToExit,
  routeToReport,
} from './helpers/infiltration'

test.describe('Report journey', () => {
  // The waypoint driver uses the native joystick on both browser engines.
  test.use({ hasTouch: true })

  test('copies the real report, resumes in place and reaches a readable mission verdict', async ({
    page,
    isMobile,
  }) => {
    test.setTimeout(360_000)
    if (!isMobile) {
      await page.setViewportSize({ width: 440, height: 740 })
      // Exercise the real 3D walk on software GPUs with a smaller framebuffer.
      await page.addInitScript(() => {
        Object.defineProperty(window, 'devicePixelRatio', { value: 0.25 })
      })
    }
    await observeInfiltration(page)
    await page.goto('/fr/infiltration')
    const briefing = page.getByRole('dialog', { name: 'Infiltration' })
    await activate(briefing.getByRole('button', { name: /^Blinky/ }), isMobile)
    await activate(
      briefing.getByRole('button', { name: 'Commencer la mission', exact: true }),
      isMobile,
    )
    await expect(briefing).toBeHidden()

    const controls = { touch: isMobile }
    await expect(page.getByRole('button', { name: 'Zetsu', exact: true }).first()).toBeVisible()
    await activate(page.getByRole('button', { name: 'Zetsu', exact: true }).first(), isMobile)
    expect(await followInfiltrationRoute(page, { ...controls, points: routeToReport })).toBe(
      'arrived',
    )
    await activate(page.getByRole('button', { name: 'Copier le rapport', exact: true }), isMobile)
    await activate(page.getByRole('button', { name: 'Ten', exact: true }).first(), isMobile)
    await activate(page.getByRole('button', { name: 'Utiliser le Hatsu', exact: true }), isMobile)
    await activate(page.getByRole('button', { name: 'Zetsu', exact: true }).first(), isMobile)
    await expect(page.getByRole('button', { name: /Vérifier l’auteur/ })).toBeEnabled()

    await page.reload()
    const resume = page.getByRole('dialog', { name: /rapport/i })
    await expect(resume.getByText('Vérifier l’auteur', { exact: true })).toBeVisible()
    await activate(resume.getByRole('button', { name: 'Reprendre', exact: true }), isMobile)
    await expect(page.getByRole('button', { name: 'Ten', exact: true }).first()).toBeVisible()
    await expect(page.getByRole('button', { name: /Vérifier l’auteur/ })).toBeEnabled()
    await activate(page.getByRole('button', { name: /Vérifier l’auteur/ }), isMobile)
    const returnTrip = await followInfiltrationRoute(page, { ...controls, points: routeToExit })
    if (returnTrip === 'arrived') {
      await activate(page.getByRole('button', { name: /S’exfiltrer/ }), isMobile)
      await expect(page.getByRole('heading', { name: 'Exfiltration réussie' })).toBeVisible()
    } else {
      expect(returnTrip).toBe('finished')
      await expect(page.getByRole('heading', { name: 'Couverture compromise' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Combattre pour sortir' })).toBeVisible()
    }
    const debrief = page.getByTestId('infiltration-debrief')
    await expect(debrief.getByText('Confirmée', { exact: true })).toBeVisible()
    await expect(debrief.getByText(/Discrétion/)).toBeVisible()
    const restart = page.getByRole('button', { name: /Recommencer/ })
    await restart.scrollIntoViewIfNeeded()
    await expect(restart).toBeInViewport()
  })
})

test('an identification shows the verdict and allows a restart', async ({ page, isMobile }) => {
  test.slow()
  await observeInfiltration(page)
  await page.goto('/fr/infiltration')
  const briefing = page.getByRole('dialog', { name: 'Infiltration' })
  await activate(
    briefing.getByRole('button', { name: 'Commencer la mission', exact: true }),
    isMobile,
  )
  await expect(briefing).toBeHidden()

  // Resume a documented checkpoint just before a decisive cover check.
  const checkpoint = await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('black-whale:infiltration:v4')!)
    const guard = save.state.witnesses.find((witness: { id: string }) => witness.id === 'steward')
    guard.belief = {
      identity: 'intruder',
      certainty: 90,
      reported: true,
      lastSpaceId: save.state.player.spaceId,
    }
    save.state.reports = [{ witnessId: guard.id, at: save.state.clock, certainty: 90 }]
    save.state.challenge = { witnessId: guard.id, left: 7 }
    return JSON.stringify(save)
  })
  await page.close()
  const resumedPage = await page.context().newPage()
  await resumedPage.addInitScript((save) => {
    localStorage.setItem('black-whale:infiltration:v4', save)
  }, checkpoint)
  await resumedPage.goto('/fr/infiltration')
  const resume = resumedPage.getByRole('button', { name: 'Reprendre', exact: true })
  await activate(resume, isMobile)
  await answerCoverCheck(resumedPage, { touch: isMobile, fail: true })
  await expect(resumedPage.getByRole('heading', { name: 'Couverture compromise' })).toBeVisible()
  const restart = resumedPage.getByRole('button', { name: /Recommencer/ })
  await activate(restart, isMobile)
  await expect(resumedPage.getByRole('dialog', { name: 'Infiltration' })).toBeVisible()
})

test('keeps the apartment sealed and landscape mission controls reachable', async ({
  page,
  isMobile,
}) => {
  test.slow()
  if (isMobile) await page.setViewportSize({ width: 640, height: 360 })
  await observeInfiltration(page)
  await page.goto('/fr/infiltration')
  const briefing = page.getByRole('dialog', { name: 'Infiltration' })
  await activate(
    briefing.getByRole('button', { name: 'Commencer la mission', exact: true }),
    isMobile,
  )
  await page.waitForFunction(() => window.tourCameraCapture.current?.spaceId)
  if (isMobile) {
    await activate(page.getByRole('button', { name: 'Aide', exact: true }), true)
    const help = page.getByRole('dialog')
    await expect(help).toBeVisible()
    await activate(help.getByRole('button', { name: /fermer/i }), true)
    const copy = page.getByRole('button', { name: 'Copier le rapport', exact: true })
    await expect(copy).toBeDisabled()
    expect(
      await copy.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        return element.contains(document.elementFromPoint(x + width / 2, y + height / 2))
      }),
    ).toBe(true)
  } else {
    const canvas = page.locator('canvas[data-observe-tour-camera]').first()
    await canvas.hover({ position: { x: 515, y: 210 } })
    await page.mouse.down()
    const before = await page.evaluate(() => window.tourCameraCapture.frames.length)
    await page.keyboard.press('KeyE')
    await page.mouse.up()
    await page.keyboard.press('Tab')
    await page.waitForFunction(
      (count) => window.tourCameraCapture.frames.length >= count + 8,
      before,
    )
    const terrains = await page.evaluate(() => [
      ...new Set(window.tourCameraCapture.frames.map((frame) => frame.tierId)),
    ])
    expect(terrains).toEqual(['interior-room-1004'])
  }
})
