import { test, expect } from 'playwright/test'
import { readFile } from 'node:fs/promises'

test('Hunter ID prints both faces of each edition and remembers the selection', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 840 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const profile = {
    id: '12345678-9123-4567-8123-a123456789ac',
    alias: 'Hunter',
    favorites: [],
    chapter: 370,
    revision: 1,
  }
  await page.route('**/hunter/session', (route) => route.fulfill({ json: { profile } }))
  await page.goto('/fr/hunter')
  const thumbnail = page.getByRole('button', { name: /Ma licence/ })
  await expect(thumbnail).toBeInViewport()
  await thumbnail.click()
  const dialog = page.getByRole('dialog', { name: 'Ma licence' })
  await expect(dialog).toBeVisible()
  const card = page.getByRole('button', { name: 'Retourner la licence' })
  const images = new Set<string>()
  for (const edition of ['2011', 'Manga', '1999']) {
    await page.getByRole('button', { name: edition, exact: true }).click()
    for (const side of ['recto', 'verso']) {
      if (side === 'verso') await card.press('Enter')
      const pending = page.waitForEvent('download')
      await page.getByRole('button', { name: /Exporter PNG/ }).click()
      const file = await pending
      expect(file.suggestedFilename()).toBe('hunter-' + edition + '-' + side + '.png')
      const png = await readFile(await file.path())
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1350, 2190])
      images.add(png.toString('base64'))
    }
  }
  expect(images.size).toBe(6)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(thumbnail).toBeFocused()
  await expect(thumbnail).toContainText('1999')
  await thumbnail.press('Enter')
  await expect(card).toHaveAttribute('aria-pressed', 'false')
  await dialog.getByRole('button', { name: 'Fermer' }).click()
  await expect(dialog).toBeHidden()
  await page.goto('/hunter')
  await page.getByRole('button', { name: /My license/ }).click()
  await expect(page.getByRole('button', { name: '1999', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
