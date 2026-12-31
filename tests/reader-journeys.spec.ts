import { openArenaMode } from './helpers/arena-menu'
import { keepTourControls } from './helpers/tour-toolbar'
import { expect, test, type Page } from 'playwright/test'

test.beforeEach(keepTourControls)

const banquet = 'ch-359-the-inaugural-banquet-gathers-the-royal-family'
const film = '/cinema/morenas-game'

async function leaveImmersiveTour(page: Page) {
  const exit = page.getByRole('button', { name: /Leave full screen|Quitter le plein écran/ })
  if (await exit.isVisible()) await exit.click()
}

const languages = {
  en: {
    prefix: '',
    entrances: ['Follow the story', 'Explore the ship', 'Play', 'Watch'],
    cinema: 'Films through chapter 359',
    map: 'Open on the ship map',
    walk: 'Walk this room',
    returnToMap: 'Back to the ship map',
    room: 'Banquet Hall',
    arena: 'Free combat',
    arenaPlayer: 'Player fighter',
  },
  fr: {
    prefix: '/fr',
    entrances: ['Suivre l’histoire', 'Explorer le navire', 'Jouer', 'Regarder'],
    cinema: 'Films jusqu’au chapitre 359',
    map: 'Ouvrir sur la carte du navire',
    walk: 'Y aller à pied',
    returnToMap: 'Revenir à la carte',
    room: 'Salle du banquet',
    arena: 'Combat libre',
    arenaPlayer: 'Personnage incarné',
  },
}

for (const [language, copy] of Object.entries(languages)) {
  test.describe(language, () => {
    test.beforeEach(async ({ context, baseURL }) => {
      await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
    })

    test('home entries and cinema boundary', async ({ page }) => {
      const destinations = ['/timeline', '/ship', '/tour/modes', '/cinema']
      const response = await page.goto(copy.prefix || '/', { waitUntil: 'networkidle' })
      expect(response?.status()).toBe(200)
      await expect(page.getByRole('main').getByText(/^359 · /)).toBeVisible()
      for (const [index, title] of copy.entrances.entries()) {
        const entry = page.getByRole('main').getByRole('link', { name: title, exact: true })
        await expect(entry).toBeVisible()
        await expect(entry).toHaveAttribute('href', copy.prefix + destinations[index])
      }
      await page
        .getByRole('main')
        .getByRole('link', { name: copy.entrances[3], exact: true })
        .click()
      await expect(page.getByText(copy.cinema)).toBeVisible()
      await expect(
        page
          .getByRole('main')
          .getByRole('heading', { name: 'Hisoka vs Chrollo', exact: true, level: 3 }),
      ).toBeVisible()
      await expect(page.locator(`main a[href$="${film}"]`)).toHaveCount(0)

      const blockedHtml = await page.request.get(copy.prefix + film)
      expect(blockedHtml.status()).toBe(404)
      expect(
        (await page.request.get(copy.prefix + '/cinema/subtitles/niveau-zero.en.vtt')).status(),
      ).toBe(404)
      const feed = await page.request.get(copy.prefix + '/cinema.rss')
      expect(await feed.text()).not.toContain('morenas-game')
      expect(feed.headers().vary?.toLowerCase()).toContain('cookie')
      await page.goto(copy.prefix + '/cinema/hisoka-vs-chrollo')
      await expect(page.locator('main a[href$="/cinema/morenas-game"]')).toHaveCount(0)
    })

    test('timeline to map to 3D and back at the same event', async ({ page, hasTouch }) => {
      await page.goto(copy.prefix + '/timeline#event-' + banquet)
      await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
      await page.locator(`#event-${banquet} a`).first().click()
      await page.getByRole('link', { name: new RegExp(copy.map) }).click()
      await expect(page).toHaveURL(/location=tier-1-banquet-hall/)
      const map = new URL(page.url())
      expect(map.searchParams.get('from')).toBe('timeline')
      const event = map.searchParams.get('eventId')
      expect(event).toBeTruthy()

      await page.locator('#svelte-announcer').waitFor({ state: 'attached' })
      const toggle = page.locator('.timeline-toggle')
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      if (hasTouch) await toggle.tap()
      else await toggle.click()
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      const hour = (await page.locator('#ship-timeline-events > p').textContent())?.trim()
      expect(hour).toBeTruthy()

      await page.evaluate(() =>
        window.dispatchEvent(
          new CustomEvent('black-whale:activate-hatsu', { detail: 'bungee-gum' }),
        ),
      )
      await expect(page.locator('.hatsu-dock .active-copy strong')).toHaveText('Bungee Gum')

      const walk = page.getByRole('link', { name: new RegExp(copy.walk) })
      const target = new URL((await walk.getAttribute('href'))!, map)
      expect(target.searchParams.get('eventId')).toBe(event)
      expect(target.searchParams.get('space')).toBe('tier-1-banquet-hall')
      expect(target.searchParams.get('from')).toBe('timeline')
      await walk.click()
      await expect(page).toHaveURL(target.toString())
      await expect(page.locator('#tour-stage-container canvas[data-engine]')).toBeVisible({
        timeout: 35_000,
      })
      await expect(
        page.locator('#tour-stage-container p').and(page.getByText(copy.room, { exact: true })),
      ).toBeVisible()
      await expect(
        page.locator('#tour-stage-container').getByText(hour!, { exact: true }),
      ).toBeVisible()
      await leaveImmersiveTour(page)
      await page.getByRole('link', { name: new RegExp(copy.returnToMap) }).click()
      await expect(page).toHaveURL(/location=tier-1-banquet-hall/)
      expect(new URL(page.url()).searchParams.get('eventId')).toBe(event)
      expect(new URL(page.url()).searchParams.get('from')).toBe('timeline')
      await page.locator(`main a[href$="#event-${banquet}"]`).click()
      await expect(page.locator(`#event-${banquet}`)).toBeInViewport()
    })

    test('unlocks Morena and the film at the end of chapter 410', async ({
      context,
      page,
      baseURL,
    }) => {
      const setLimit = (chapter: number) =>
        context.addCookies([{ name: 'userSpoilerLimit', value: String(chapter), url: baseURL! }])
      await setLimit(409)
      expect((await page.request.get(copy.prefix + '/tour/morena')).status()).toBe(404)
      expect((await page.request.get(copy.prefix + film)).status()).toBe(404)
      await setLimit(410)
      expect((await page.request.get(copy.prefix + '/tour/morena')).status()).toBe(200)
      expect((await page.request.get(copy.prefix + film)).status()).toBe(200)
    })

    test('Hatsu, fighters and the Morena mode respect the cap', async ({ page }) => {
      await page.goto(copy.prefix + '/tour/modes', { waitUntil: 'networkidle' })
      await expect(page.locator('.hub-menu')).toBeVisible()
      await expect(page.locator('main a[href$="/tour/morena"]')).toHaveCount(0)
      expect((await page.request.get(copy.prefix + '/tour/morena')).status()).toBe(404)
      await page.goto(copy.prefix + '/fighting/characters', { waitUntil: 'networkidle' })
      await expect(
        page.locator('.character-grid').getByRole('button', { name: /^Kurapika,/ }),
      ).toBeVisible()
      await expect(page.getByRole('main').getByText('Lynch', { exact: true })).toHaveCount(0)

      await page.goto(copy.prefix + '/arena', { waitUntil: 'networkidle' })
      await openArenaMode(page, copy.arena)
      await expect(page.locator('main option[value=kurapika]').first()).toBeAttached()
      await expect(page.locator('main option[value=lynch]')).toHaveCount(0)
      await page.goto(copy.prefix + '/arena?play=1&fighter=lynch&enemy=lynch', {
        waitUntil: 'networkidle',
      })
      await expect(page.getByLabel(copy.arenaPlayer, { exact: true })).toHaveValue('kurapika')
      await expect(page.locator('main option[value=lynch]')).toHaveCount(0)

      await page.addInitScript(() => sessionStorage.setItem('black-whale:hatsu', 'contagion'))
      await page.goto(copy.prefix + '/tour?hatsu=contagion')
      // The server renders the launcher before it can handle clicks. On mount,
      // the dock must discard the remembered technique above the reading cap.
      await expect
        .poll(() => page.evaluate(() => sessionStorage.getItem('black-whale:hatsu')))
        .toBeNull()
      await expect(page.locator('.interlude')).toHaveCount(0)
      await leaveImmersiveTour(page)
      const launcher = page.locator('.app-header .nen-toggle')
      await expect(launcher).toBeVisible()
      await launcher.click()
      const picker = page.locator('.hatsu-dock .ability-list')
      await expect(picker.getByText('Bungee Gum', { exact: true })).toBeVisible()
      await expect(picker.getByText('Contagion', { exact: true })).toHaveCount(0)
      await page.evaluate(() =>
        window.dispatchEvent(
          new CustomEvent('black-whale:activate-hatsu', { detail: 'contagion' }),
        ),
      )
      await expect(picker).toBeVisible()
    })
  })
}
