import { expect, test, type Locator, type Page } from 'playwright/test'

const distanceOf = async (page: Page) =>
  Number(await page.locator('[data-arena-distance]').getAttribute('data-arena-distance'))

const control = (page: Page, action: 'guard' | 'strike'): Locator =>
  page.locator(`[data-arena-action="${action}"]`)

const activate = async (button: Locator, mobile: boolean, timeout = 10_000) => {
  await expect(button).toBeVisible()
  if (mobile) await button.tap({ timeout, noWaitAfter: true })
  else await button.click({ timeout, noWaitAfter: true })
}

test.describe('Arena playable journey', () => {
  test('rushes into attack range on keyboard and touch', async ({ page, isMobile }) => {
    test.slow()
    await page.goto('/arena?play=1&terrain=tier-3-observation-deck')
    await page.getByRole('button', { name: 'Enter the arena' }).click()

    const rush = page.getByRole('button', { name: /Rush/ })
    await expect(rush).toBeEnabled()
    expect(await distanceOf(page)).toBeGreaterThan(8)
    if (isMobile) await rush.tap()
    else await page.keyboard.press('KeyF')
    await expect.poll(() => distanceOf(page)).toBeLessThan(2.5)
  })

  test('opens Arena modes from the menu and preserves the locale', async ({ page }) => {
    // Panel changes scroll the heading into view. Keep the link still during the click.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/fr/arena')
    const briefing = page.getByRole('dialog', { name: /Touchez votre adversaire/ })

    await expect(page.getByRole('heading', { name: 'Choisis ton mode' })).toBeVisible()
    await expect(page.locator('.arena-world')).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Duel privé en ligne' })).toHaveAttribute(
      'href',
      '/fr/arena/pvp',
    )

    await page.getByRole('button', { name: 'Campagne', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Missions de campagne' })).toBeFocused()
    await expect(page.getByRole('link', { name: /Fondations/ })).toHaveAttribute(
      'href',
      /\/fr\/arena\?.*mission=initiation/,
    )
    await expect(page.getByText('Verrouillée').first()).toBeVisible()

    await page.getByRole('button', { name: 'Défis du Nen' }).click()
    await expect(page.getByRole('heading', { name: 'Défis du Nen', exact: true })).toBeFocused()
    const ryu = page.getByRole('link', { name: 'Déplacer le Ryu', exact: true })
    await expect(ryu).toHaveAttribute('href', '/fr/arena?challenge=ryu')
    await ryu.click()
    await expect(page).toHaveURL(/\/fr\/arena\?challenge=ryu$/)
    await expect(briefing).toBeVisible()

    await page.goBack()
    await page.getByRole('button', { name: 'Combat libre' }).click()
    await expect(page.getByRole('heading', { name: 'Prépare ton duel' })).toBeFocused()
    await expect(briefing).toHaveCount(0)
    await page.getByRole('combobox', { name: 'Ton combattant' }).selectOption('feitan')
    await page.getByRole('combobox', { name: 'Adversaire' }).selectOption('chrollo')
    await page.getByRole('radio', { name: 'Salle de projection' }).check()

    await page.getByRole('button', { name: 'Campagne', exact: true }).click()
    await page.getByRole('button', { name: 'Combat libre' }).click()
    await expect(page.getByRole('radio', { name: 'Salle de projection' })).toBeChecked()
    await expect(page.getByRole('link', { name: 'Lancer le duel' })).toHaveAttribute(
      'href',
      '/fr/arena?play=1&fighter=feitan&enemy=chrollo&terrain=tier-2-screening-room',
    )

    await page.getByRole('link', { name: 'Lancer le duel' }).click()
    await expect(briefing).toBeVisible()
    await expect(page.getByLabel('Personnage incarné')).toHaveValue('feitan')
    await expect(page.getByLabel('Personnage adverse')).toHaveValue('chrollo')
    await expect(page).toHaveTitle(/Salle de projection/)
  })

  test('waits for the player and reaches a verdict on desktop and mobile', async ({
    page,
    isMobile,
  }) => {
    test.slow()
    // Exercise both the worn arms and the external fighter through contact and rematch.
    if (isMobile) {
      await page.addInitScript(() => {
        localStorage.setItem('black-whale:arena-camera:v1', JSON.stringify({ free: true }))
      })
    }
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const response = await page.goto(
      '/arena?opponent=custom&doctrine=counter&difficulty=initiate&format=sudden-death',
    )
    expect(response?.status()).toBeLessThan(400)

    await test.step('Enter the arena and verify the action dock', async () => {
      const enter = page.getByRole('button', { name: 'Enter the arena' })
      await expect(enter).toBeVisible({ timeout: 30_000 })
      if (isMobile) await enter.tap()
      else await enter.click()

      await expect(
        page.locator('.arena-world canvas[data-engine][aria-label][tabindex="0"]'),
      ).toBeVisible({
        timeout: 30_000,
      })
      if (isMobile) await expect(page.locator('.arena-action-dock')).toBeVisible()
      else await expect(page.locator('.arena-action-dock')).toBeHidden()
      await expect(page.locator('.arena-map-panel')).toHaveCount(0)
      await expect(page.locator('.ryu-card')).toHaveCount(0)
      for (const button of await page.locator('.arena-action-dock button:visible').all()) {
        const box = await button.boundingBox()
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(44)
      }

      if (isMobile) {
        const ryu = page.locator('.arena-action-dock button[aria-expanded]')
        await activate(ryu, true)
        await expect(page.locator('.ryu-card')).toBeVisible()
        await expect(page.locator('.arena-map-panel')).toHaveCount(0)
        await activate(ryu, true)
        await expect(page.locator('.ryu-card')).toHaveCount(0)
      }
    })

    const journal = page.locator('[data-intel-count]')
    await activate(journal, isMobile)
    await activate(page.getByRole('button', { name: /At range/ }), isMobile)
    await activate(page.getByRole('button', { name: 'Resume', exact: true }), isMobile)
    const openingDistance = await distanceOf(page)
    await page.waitForTimeout(1_200)
    expect(await distanceOf(page)).toBeCloseTo(openingDistance, 1)

    await test.step('Close the distance while guarding', async () => {
      const guard = control(page, 'guard')
      if (isMobile) await expect(guard).toBeVisible()
      if (isMobile) await activate(guard, true)
      else await page.keyboard.press('Space')
      await expect.poll(() => distanceOf(page), { timeout: 20_000 }).toBeLessThan(openingDistance)
      // Follow the briefing instead of waiting for the AI to cross the entire room.
      if ((await distanceOf(page)) >= 2.5) {
        if (isMobile) await activate(page.locator('[data-arena-action="rush"]'), true)
        else await page.keyboard.press('KeyF')
      }
      await expect.poll(() => distanceOf(page), { timeout: 20_000 }).toBeLessThan(2.5)
    })

    const strike = control(page, 'strike')
    const verdict = page.locator('.verdict')
    for (let attempt = 0; attempt < 24 && !(await verdict.isVisible()); attempt += 1) {
      try {
        if (isMobile) await activate(strike, true, 2_000)
        else await page.keyboard.press('KeyJ')
      } catch (error) {
        // The opponent can land the sudden-death blow between the visibility
        // check above and this click, disabling the controls as the verdict is
        // rendered. That is a successful end state, not a stuck control.
        if (!(await verdict.isVisible())) throw error
      }
      await page.waitForTimeout(450)
    }

    await expect(verdict).toBeVisible()
    const rematch = verdict.getByRole('button', { name: /Fight again|Recombattre/i })
    await expect(verdict.locator('h2')).toBeInViewport({ ratio: 1 })
    await expect(verdict.locator('#arena-score')).toBeInViewport({ ratio: 1 })
    await expect(rematch).toBeInViewport({ ratio: 1 })
    await expect(verdict.getByText(/Duel notebook/)).toBeVisible()
    await expect(verdict.getByRole('link', { name: 'Change mode' })).toHaveAttribute(
      'href',
      '/arena',
    )
    await expect(verdict.locator('.replay-panel')).toBeHidden()
    if (isMobile) await rematch.tap()
    else {
      await expect(rematch).toBeFocused()
      await page.keyboard.press('Enter')
    }
    await expect(verdict).toHaveCount(0)
    await expect(journal).toHaveAttribute('data-intel-count', '0')
    expect(errors).toEqual([])
    await expect(page.locator('.match-rule strong')).toHaveText('0 — 0')
    await expect.poll(() => distanceOf(page)).toBeCloseTo(openingDistance, 1)
  })

  test('honours custom URL options and exposes complete campaign presets', async ({
    page,
    isMobile,
  }) => {
    test.slow()
    await page.addLocatorHandler(
      page.getByRole('alertdialog', { name: 'Duel paused' }),
      async (dialog) => {
        await dialog.getByRole('button', { name: 'Recenter and resume' }).click()
      },
    )
    await page.goto('/arena?opponent=custom&doctrine=binder&difficulty=master&enemy=chrollo')
    await page.getByRole('button', { name: 'Enter the arena' }).click()
    await page.getByRole('button', { name: 'Status and opponent Hatsu', exact: true }).click()
    await expect(page.locator('.opponent-card strong')).toHaveText('Chrollo')

    await activate(page.getByRole('button', { name: 'Map' }), isMobile)
    await expect(page.locator('.arena-map-panel')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.arena-map-panel')).toHaveCount(0)

    const firstMission = page.locator('.campaign-picker a').first()
    await expect(firstMission).toHaveAttribute('data-sveltekit-reload', '')
    await expect(firstMission).toHaveAttribute(
      'href',
      /terrain=.*challenge=.*doctrine=.*difficulty=.*format=.*opponent=.*mission=/,
    )

    // A campaign preset owns the opponent and difficulty, even with conflicting URL options.
    await page.goto(
      '/arena?terrain=tier-2-screening-room&challenge=in-gyo&doctrine=deceiver&difficulty=master&format=first-to-three&opponent=in-examiner&mission=hidden-aura&enemy=chrollo',
    )
    await page.getByRole('button', { name: 'Enter the arena' }).click()
    await page.getByRole('button', { name: 'Status and opponent Hatsu', exact: true }).click()
    await expect(page.locator('.opponent-card strong')).toHaveText('Hisoka')
    await expect(page.getByLabel('Difficulty')).toHaveValue('fighter')
  })

  test('creates an authoritative PvP invite and synchronises two players', async ({
    browser,
    page,
    isMobile,
  }) => {
    await page.goto('/arena/pvp')
    await page.getByRole('button', { name: 'Create duel' }).click()
    await expect(page).toHaveURL(/\/arena\/pvp\/[0-9a-f-]+$/)
    const invite = page.url()

    const guestContext = await browser.newContext()
    const guest = await guestContext.newPage()
    try {
      await guest.goto(invite)
      await guest.getByRole('button', { name: 'Join duel' }).click()

      await expect(page.getByText('First to 3', { exact: true })).toBeVisible()
      await expect(guest.getByText('First to 3', { exact: true })).toBeVisible()
      await expect(page.getByText(/You · player/i)).toBeVisible()
      await expect(guest.getByText(/You · opponent/i)).toBeVisible()

      await page.bringToFront()
      const openingGap = await pvpGap(page)
      const [acknowledgement] = await Promise.all([
        page.waitForResponse('**/arena/pvp/api/matches/*/commands'),
        activate(page.getByRole('button', { name: /Advance/i }), isMobile),
      ])
      expect(acknowledgement.status()).toBe(200)
      await expect(page.getByText('Rollback · 0 pending')).toBeVisible()
      await expect.poll(() => pvpGap(page), { timeout: 10_000 }).toBeLessThan(openingGap)
      await guest.bringToFront()
      await expect.poll(() => pvpGap(guest), { timeout: 10_000 }).toBeLessThan(openingGap)
    } finally {
      await guestContext.close()
    }
  })
})

async function pvpGap(page: Page): Promise<number> {
  const text = await page.getByText('First to 3', { exact: true }).locator('..').innerText()
  const match = text.match(/([\d.]+)m/)
  return Number(match?.[1] ?? Number.NaN)
}
