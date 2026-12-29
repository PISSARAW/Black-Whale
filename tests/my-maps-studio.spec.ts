import { test, expect, type Page } from 'playwright/test'
async function example(page: Page) {
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  await button('Mes cartes').click()
  await main.locator('dialog input[type=file]').setInputFiles({
    name: 'Enquête.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'deck,x,y,label,layer,chapter,storyChapter,character\n2,350,230,Entrée,Garde,400,361,kurapika\n2,356,232,Indice,Garde,405,363,\n2,620,340,Escalier,Garde,410,365,kurapika',
    ),
  })
  await button('Créer ma copie').click()
  return { button, main }
}

test('overlapping pins stay selectable on a small touchscreen and legend controls the layer', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  })
  const { button, main } = await example(page)
  await button('2 repères proches').tap()
  await main.locator('dialog .member').filter({ hasText: 'Indice' }).tap()
  await expect(main.getByPlaceholder('Nom du repère')).toHaveValue('Indice')
  await expect(main.locator('.callout strong')).toHaveText('Indice')
  await button('Terminé').tap()
  await main.locator('.map-key summary').tap()
  await button('Papier').tap()
  await expect(main.locator('.chart-body')).toHaveAttribute('data-base', 'paper')
  const row = main.locator('.map-key .key-row').first()
  await row.tap()
  await expect(main.locator('.cluster')).toHaveCount(0)
  await row.tap()
  await expect(main.locator('.cluster')).toHaveCount(1)
  await button('Fermer la légende').tap()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375)
  await button('Enregistrer').tap()
  await page.reload()
  await expect(main.locator('.chart-body')).toHaveAttribute('data-base', 'paper')
  await page.close()
})

test('timeline plays occurrence chapters, hiding later pins without changing the saved plan', async ({
  page,
}) => {
  const { button, main } = await example(page)
  await button('Chronologie').click()
  await expect(main.locator('.scrub b')).toHaveText(/Ch(?:ap)?\. 361/)
  await expect(main.locator('.pin')).toHaveCount(1)
  await button('Chapitre suivant').click()
  await expect(main.locator('.cluster')).toHaveCount(1)
  await button('Lire la chronologie').click()
  await expect(main.locator('.scrub b')).toHaveText(/Ch(?:ap)?\. 365/)
  await expect(main.locator('.travel animateMotion')).toHaveCount(1)
  await button('Fermer la chronologie').click()
  await expect(main.locator('.pin')).toHaveCount(3)
  await expect(main.locator('.travel')).toHaveCount(0)
})

test('an illustrated pin and custom column survive edits, sorting and reload', async ({ page }) => {
  const { button, main } = await example(page)
  await main.locator('.pin:visible').click()
  const edit = main.locator('.edit-pin')
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.getContext('2d')!.fillRect(0, 0, 50, 40)
    return canvas.toDataURL().split(',')[1]
  })
  await edit.locator('input[type=file]').setInputFiles({
    name: 'portrait.png',
    mimeType: 'image/png',
    buffer: Buffer.from(data, 'base64'),
  })
  await expect(edit.locator('img[alt=Escalier]')).toBeVisible()
  await edit.getByLabel('Lien externe').fill('https://example.com/note')
  await edit.getByLabel('Lien externe').blur()
  await edit.locator('summary').click()
  await edit.getByLabel('Chapitre de l’événement').selectOption({ label: '362' })
  await edit.getByLabel('Visible dès le ch.').selectOption({ label: '390' })
  await button('Terminé').click()
  await button('Tableau').click()
  const dialog = main.getByRole('dialog')
  await dialog.locator('summary').click()
  await dialog.getByLabel('Nouvelle colonne').fill('Preuve')
  await dialog.getByRole('button', { name: 'Ajouter', exact: true }).click()
  await dialog.getByLabel('Preuve 3').fill('Folio 7')
  await dialog.locator('th').filter({ hasText: 'Repère' }).click()
  await expect(dialog.getByLabel('Preuve 3')).toHaveValue('Folio 7')
  await button('Fermer').click()
  await button('Enregistrer').click()
  await page.reload()
  await main.locator('.pin:visible').click()
  await expect(edit.getByLabel('Lien externe')).toHaveValue('https://example.com/note')
  await expect(edit.locator('img[alt=Escalier]')).toBeVisible()
  await edit.locator('summary').click()
  await expect(edit.getByLabel('Chapitre de l’événement')).toHaveValue('362')
  await expect(edit.getByLabel('Visible dès le ch.')).toHaveValue('390')
  await button('Terminé').click()
  await button('Tableau').click()
  await expect(dialog.getByLabel('Preuve 3')).toHaveValue('Folio 7')
})
