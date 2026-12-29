import { expect, test } from 'playwright/test'

for (const locale of ['fr', 'en']) {
  test(`Nen archive renders and animates a selected model in ${locale}`, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(locale === 'fr' ? '/fr/nen-archive' : '/nen-archive')
    await expect(page.getByRole('heading', { name: 'NenDex', level: 1 })).toBeVisible()
    await expect(page.locator('.model-loading')).toHaveCount(0)
    const canvas = page.locator('.viewer canvas')
    await expect(canvas).toBeVisible()
    await expect.poll(async () => (await canvas.boundingBox())?.height ?? 0).toBeGreaterThan(200)
    await page.locator('.catalogue input[type="search"]').fill('Blinky')
    await expect(page.locator('.entry-list button')).toHaveCount(1)
    await page.locator('.entry-list button').click()
    await expect(page.locator('#specimen-name')).toHaveText('Blinky')
    await expect(page.locator('.model-loading')).toHaveCount(0)
    await page.locator('.technique-card button').click()
    await expect(page.locator('.archive')).toHaveClass(/technique-active/)
    await page.screenshot({ path: info.outputPath(`nen-archive-${locale}.png`), fullPage: true })
    expect(errors).toEqual([])
  })
}

test('NenDex shows the original collection, filters and full-size viewer', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/fr/nen-archive')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const archive = page.locator('#nendex-bw')
  const title = page.locator('#specimen-name')
  await expect(title).toHaveText('Cat’s Name')
  await expect(archive.locator('#nd-air')).toHaveAttribute('width', /^\d+$/)
  await expect(archive.locator('#nd-strip img:not([src])')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('nendex.png'), scale: 'css', fullPage: true })
  await button('Zoomer').click()
  await expect(page.locator('#nd-scale')).toContainText('1.2')
  await button('Rotation automatique').click()
  await expect(button('Rotation automatique')).toHaveAttribute('aria-pressed', 'true')
  await button('Réinitialiser la vue').click()
  await expect(page.locator('#nd-scale')).toContainText('1.0')
  await button('Agrandir la vue').click()
  await expect(title).toBeHidden()
  await button('Réduire la vue').click()
  await button('Vue en grille').click()
  const tiles = page.locator('#nd-tiles')
  await expect(page.locator('#nd-count')).toHaveText('36')
  const seen = new Set<string>()
  for (let n = 0; n < 6; n++) {
    await expect(tiles.locator('img:not([src])')).toHaveCount(0)
    for (const id of await tiles.locator('small').allTextContents()) seen.add(id)
    if (!n)
      await page.screenshot({
        path: info.outputPath('collection.png'),
        scale: 'css',
        fullPage: true,
      })
    if (await button('Page suivante').isDisabled()) break
    await button('Page suivante').click()
  }
  expect(seen.size).toBe(36)
  await button('Page précédente').click()
  await button('Trier la collection').click()
  await button('Nom de A à Z').click()
  await button('Objets').click()
  await expect(page.locator('#nd-count')).toHaveText('6')
  await tiles.getByRole('button', { name: /Blinky/ }).click()
  await expect(title).toHaveText('Blinky')
  await button('Fiche détaillée').click()
  await expect(page.locator('#nd-extra h3')).toHaveText('Aspirer')
  await expect(page.locator('#nd-traits span')).toHaveCount(3)
  await button('Écouter la signature sonore').click()
  await expect(archive.getByRole('status')).toContainText('Blinky')
  expect(errors).toEqual([])
})

test('NenDex preserves deep links, text commands and recovery from an empty search', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/fr/nen-archive?entry=blinky')
  const title = page.locator('#specimen-name')
  await expect(title).toHaveText('Blinky')
  await expect(page.locator('.viewer canvas')).toBeVisible()
  await page.getByRole('button', { name: 'Commandes vocales et texte' }).click()
  await page.getByRole('textbox', { name: 'Saisir une commande' }).fill('N-014')
  await page.getByRole('button', { name: 'Envoyer la commande' }).click()
  await expect(title).toHaveText('Cat’s Name')
  await page.locator('.catalogue input[type="search"]').fill('xxxxxx')
  await page.getByRole('button', { name: 'Voir toute la collection' }).click()
  await page.getByRole('button', { name: 'Menu du NenDex' }).click()
  await page.getByRole('link', { name: 'English', exact: true }).click()
  await expect(page).toHaveURL(/\/nen-archive\?entry=cats-name$/)
  await expect(title).toHaveText("Cat's Name")
  expect(errors).toEqual([])
})
