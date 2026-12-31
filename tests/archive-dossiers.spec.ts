import { expect, test, type Page } from 'playwright/test'
import { openPage } from './helpers/open-page'

const event = 'ch-415-martial-law-reaches-camilla-and-rooms-1003-through-1006'

async function fitsViewport(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
}

for (const prefix of ['', '/fr']) {
  test.describe('archive dossiers ' + (prefix || '/en'), () => {
    test('a direct power link keeps sources, activation and the shared favorites list', async ({
      page,
    }) => {
      await page.goto(prefix + '/abilities/bungee-gum#sources-title')
      const sheet = page.locator(
        '.ability-archive[data-ability-detail="bungee-gum"][data-ready=true]',
      )
      await expect(sheet.locator('.power-art h1')).toHaveText('Bungee Gum')
      await expect(sheet.locator('#sources-title')).toBeInViewport()
      await expect(
        sheet.locator('.sources a[href="' + prefix + '/timeline#chapter-357"]'),
      ).toBeVisible()
      await expect(sheet.locator('.facts a').first()).toHaveAttribute(
        'href',
        prefix + '/characters/hisoka',
      )
      await expect(sheet.locator('#related-theories')).toBeVisible()
      await sheet.locator('button.mark').click()
      await expect(sheet.locator('button.mark')).toHaveAttribute('aria-pressed', 'true')
      await sheet.locator('.bw-options button').last().click()
      await expect(sheet).toHaveClass(/\bnight\b/)
      await sheet.locator('.instructions summary').click()
      await expect(sheet.locator('[data-component-key="BungeeGumInteraction"]')).toBeVisible()
      await fitsViewport(page)
      await sheet.locator('.activate').click()
      await expect(sheet.locator('.activate')).toHaveAttribute('aria-pressed', 'true')
      await sheet.locator('.activate').click()
      await expect(sheet.locator('.activate')).toHaveAttribute('aria-pressed', 'false')
      await sheet.locator('a.return').click()
      await page
        .locator('.ability-archive[data-ready=true] [data-command=favorites]')
        .first()
        .click()
      await expect(page.locator('.power-row')).toHaveCount(1)
      await expect(page.locator('[data-ability=bungee-gum] .mark')).toHaveAttribute(
        'aria-pressed',
        'true',
      )
    })

    test('the event reader keeps people, powers, the map and all citation formats', async ({
      page,
      request,
    }) => {
      const path = prefix + '/events/' + event
      await page.goto(path)
      const sheet = page.locator('.chapter-reader [data-event-detail="' + event + '"]')
      await expect(sheet.locator('.cp-article h1')).toBeVisible()
      await expect(
        sheet.locator('.cp-personlink[href="' + prefix + '/characters/prince-camilla"]'),
      ).toBeVisible()
      await expect(
        sheet.locator('a[href="' + prefix + '/abilities/parallel-future"]'),
      ).toBeVisible()
      await expect(sheet.locator('a[href^="' + prefix + '/ship?eventId="]')).toBeVisible()
      await expect(
        sheet.locator('a[href="' + prefix + '/timeline#event-' + event + '"]').first(),
      ).toBeVisible()
      await expect(sheet.locator('a[href="' + path + '/source.md"]')).toBeVisible()
      await expect(await request.get(path + '/source.md')).toBeOK()
      await sheet.locator('.cp-refs .cp-text').click()
      for (const format of ['text', 'markdown', 'html', 'wiki']) {
        await sheet.locator('.cp-citation select').selectOption(format)
        await expect(sheet.locator('.cp-citation textarea')).toHaveValue(
          new RegExp(path + '.*' + format),
        )
      }
      await fitsViewport(page)
      await sheet.locator('.cp-mark').click()
      await sheet.locator('a[href="' + prefix + '/chapters/415"]').click()
      await expect(page.locator('.cp-refs .cp-mark')).toHaveAttribute('aria-pressed', 'true')
    })

    test('reading limits hide artwork and interactive profiles, and reject future events', async ({
      page,
      request,
    }) => {
      await page.goto(prefix + '/abilities/black-voice?chapter=350')
      const sheet = page.locator('[data-ability-detail="black-voice"]')
      await expect(sheet.locator('h1')).toBeVisible()
      await expect(
        sheet.locator('.power-art img, .activate, .instructions, .facts a, .aliases'),
      ).toHaveCount(0)
      await expect(sheet).not.toContainText(/Shalnark/i)
      expect((await request.get(prefix + '/events/' + event + '?chapter=414')).status()).toBe(404)
      expect((await request.get(prefix + '/abilities/stand-by-me?chapter=413')).status()).toBe(404)
    })

    test('off-ship links reach their source without changing the voyage', async ({ page }) => {
      const slug = 'ch-345-tserriednich-is-revealed-as-a-serial-killer'
      await openPage(page, prefix + '/events/' + slug)
      await expect(page.locator('.cp-refs .cp-text')).toBeEnabled()
      await page.locator('.cp-breadcrumb a').first().click()
      // CSS :target can reveal the server HTML before the timeline has read the fragment.
      await expect(page.locator('.reference.linked > #event-' + slug)).toBeInViewport()
      await expect(page.locator('#event-' + slug + ' a')).toHaveAttribute(
        'href',
        prefix + '/events/' + slug,
      )
      // Wait for the sheet's data-ready flag below, independently of other page assets.
      await page.goto(prefix + '/abilities/bungee-gum', { waitUntil: 'commit' })
      await page
        .locator(
          '[data-ability-detail=bungee-gum][data-ready=true] .sources a[href$="#chapter-357"]',
        )
        .click()
      await expect(page.locator('#chapter-357')).toBeInViewport()
      await expect(page.locator('#event-' + slug)).toBeHidden()
      await expect(page.locator('#chapter-359')).toHaveCount(1)
    })

    test('historical event links resolve to the corrected source in the reader', async ({
      request,
    }) => {
      for (const [alias, corrected] of [
        ['ch-406-halkenburg-s-body-dies', 'ch-404-halkenburg-s-body-dies'],
        [
          'ch-405-chrollo-searches-the-funeral-procession',
          'ch-406-chrollo-searches-the-funeral-procession',
        ],
      ] as const) {
        const response = await request.get(prefix + '/events/' + alias)
        await expect(response).toBeOK()
        const html = await response.text()
        expect(html).toContain('data-event-detail="' + corrected + '"')
        expect(html).toContain('href="' + prefix + '/events/' + corrected + '/source.md"')
      }
    })
  })
}
