import { test, expect } from 'playwright/test'
import { openPage } from './helpers/open-page'
import { offlineOrigin } from './helpers/offline-origin'

const hub = '/fr/tour/modes'
test('a standard gamepad moves between tabs and preserves the selected Clash queue', async ({
  page,
}) => {
  await page.addInitScript(() => {
    let pressed = -1
    window.addEventListener('qa-pad', (e) => (pressed = (e as CustomEvent<number>).detail))
    Object.defineProperty(navigator, 'getGamepads', {
      value: () => [
        {
          connected: true,
          mapping: 'standard',
          axes: [0, 0],
          buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === pressed })),
        },
      ],
    })
  })
  await page.goto(hub + '?view=library')
  const games = page.locator('.games-hub')
  await expect(games.locator('.hub-menu')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('qa-pad', { detail: 5 })))
  await expect(page).toHaveURL(/view=online/)
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('qa-pad', { detail: -1 })))
  await games.getByRole('combobox', { name: /Latence/ }).selectOption({ label: '200 ms' })
  await expect(games.getByRole('link', { name: /^Classé/ })).toHaveAttribute(
    'href',
    '/fr/fighting/pvp/online?queue=ranked&rtt=200',
  )
  await expect(games.getByRole('link', { name: /^Tournois/ })).toHaveAttribute(
    'href',
    '/fr/fighting/pvp/online?queue=tournament',
  )
})
test('offline pairs works across reload without network and saves a personal best', async ({
  page,
  baseURL,
  isMobile,
}) => {
  const site = await offlineOrigin(baseURL!)
  try {
    await openPage(page, site.origin + hub + '?view=library')
    const download = page.getByRole('button', { name: 'Télécharger le jeu de paires' })
    await download.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    if (isMobile) await download.tap()
    else await download.click()
    await page.getByRole('link', { name: 'Jouer hors ligne' }).click()
    await expect(page.locator('#board button')).toHaveCount(12)
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
    site.disconnect()
    expect((await page.reload())?.fromServiceWorker()).toBe(true)
    const cards = page.locator('#board button')
    await expect(cards).toHaveCount(12)
    const names = await cards.evaluateAll((items) => [
      ...new Set(items.map((item) => item.getAttribute('data-card'))),
    ])
    for (const name of names) {
      const pair = page.locator('[data-card="' + name + '"]')
      await pair.first().click()
      await expect
        .poll(() =>
          pair
            .first()
            .locator('img')
            .evaluate((img) => (img as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0)
      await pair.last().click()
    }
    await expect(page.locator('#score')).toContainText('Gagné')
    expect((await page.reload())?.fromServiceWorker()).toBe(true)
    await expect(page.locator('#score')).toContainText('Record 6')
  } finally {
    site.disconnect()
  }
})
test('the in-game overlay adds a favorite and opens the game-specific achievement list', async ({
  page,
}) => {
  await page.goto('/fr/arena')
  await expect(page.getByRole('button', { name: 'Menu de jeu', exact: true })).toBeVisible()
  await page.keyboard.press('Alt+g')
  const menu = page.getByRole('dialog', { name: 'Menu de jeu' })
  await expect(menu).toBeVisible()
  await menu.getByRole('button', { name: 'Ajouter aux favoris' }).click()
  await expect(menu.getByRole('button', { name: 'Retirer des favoris' })).toBeVisible()
  await menu.getByRole('link', { name: /Succès/ }).click()
  await expect(page.locator('.goals a')).toHaveCount(10)
  await expect(page.getByRole('combobox', { name: 'Filtrer par jeu' })).toHaveValue('arena')
})
