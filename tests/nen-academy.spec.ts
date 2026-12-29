import { test, expect } from 'playwright/test'
test('Nen Academy course, affinity, Hatsu branches and chapter gate', async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('/fr/nen-academy')
  const main = page.locator('main.academy')
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  await expect(main).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
  for (let i = 0; i < 10; i++) {
    if ((page.viewportSize()?.width ?? Infinity) <= 850) {
      const bottom = await main.locator('.choice').last().boundingBox()
      const dock = await main.locator('.academy-bar nav').boundingBox()
      expect(bottom!.y + bottom!.height, 'Lesson ' + (i + 1)).toBeLessThanOrEqual(dock!.y)
    }
    await main
      .locator('.choice')
      .nth(i % 2 ? 0 : 1)
      .click()
    await main.getByRole('button', { name: /→$/ }).first().click()
  }
  for (let i = 0; i < 10; i++)
    await main
      .locator('.course section select')
      .nth(i)
      .selectOption({ index: i % 3 ? 2 : 1 })
  await button('Valider mon diplôme').click()
  await expect(main.getByText('Diplôme de Nen Academy')).toBeVisible()
  await page.reload()
  await expect(main.getByText('Diplôme de Nen Academy')).toBeVisible({ timeout: 20000 })
  await button('Affinités').click()
  await expect(main.getByText('Morena · 408')).toBeVisible()
  await button('Simuler Ren').click()
  await expect(main.getByText('Quelle catégorie ?')).toBeVisible()
  await button('Atelier Hatsu').click()
  await button('Kastro · Double').click()
  await expect(main.getByText('Capacité mixte', { exact: true })).toBeVisible()
  await button('Gon · Jajanken').click()
  await button('Variante 2').click()
  await expect(main.getByText('Feuille · Émission')).toBeVisible()
  await button('Variante 3').click()
  await expect(main.getByText('Ciseaux · Transformation')).toBeVisible()
  await button('Sauvegarder ici').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(390)
  await context.addCookies([{ name: 'userSpoilerLimit', value: '407', url: baseURL! }])
  const response = await page.goto('/nen-academy')
  await expect(main).toHaveAttribute('data-ready', 'true', { timeout: 30000 })
  expect(await response!.text()).not.toContain('Morena × Borksen')
  await button('Case files').click()
  await expect(main.getByText('Parallel Future')).toBeVisible()
  expect(errors).toEqual([])
})

test('Nen Academy Clash fighters, programme and field practice', async ({ page }) => {
  test.setTimeout(150000)
  await page.goto('/fr/nen-academy')
  const main = page.locator('main.academy')
  await expect(main).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  const drawing = main.locator('.drawing')
  for (const name of ['Ten', 'Zetsu', 'Ren']) {
    await button(name).click()
    await expect(button(name)).toHaveAttribute('aria-pressed', 'true')
    await expect(drawing).toHaveAttribute(
      'src',
      '/nen-academy/clash/gon-' + name.toLowerCase() + '.webp',
    )
    await drawing.evaluate((img: HTMLImageElement) => img.decode())
  }
  await main
    .getByRole('combobox', { name: 'Combattant de Clash' })
    .selectOption({ label: 'Kurapika' })
  await expect(drawing).toHaveAttribute('src', '/nen-academy/clash/kurapika-ren.webp')
  await expect(button('Ren')).toHaveAttribute('aria-pressed', 'true')
  await button('Agrandir la vue').click()
  await expect(main.getByRole('link', { name: /Fiche Clash/ })).toHaveAttribute(
    'href',
    '/fr/clash/kurapika',
  )
  await expect(main.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(main.getByRole('dialog')).toHaveCount(0)
  await main.locator('.choice').first().click()
  await expect(main.locator('.feedback')).toContainText('Passe de Ten à Ren')
  await expect(main.locator('.open-list')).toContainText('0/10')
  await main.locator('.open-list').click()
  const programme = main.getByRole('dialog', { name: 'Programme' })
  await expect(programme.getByRole('button', { name: /Examen final/ })).toBeDisabled()
  await programme.getByRole('button', { name: /Décider en combat/ }).click()
  await button('Feuille').click()
  await expect(drawing).toHaveAttribute('src', '/nen-academy/clash/gon-paper.webp')
  await main.locator('.open-list').click()
  await programme.getByRole('button', { name: /Les six catégories/ }).click()
  await button('Hisoka').click()
  await expect(main.locator('figcaption')).toContainText('Transformation')
  await expect(drawing).toHaveAttribute('src', '/nen-academy/clash/hisoka-ten.webp')
  await button('Terrain').click()
  await button('Zetsu').click()
  await button('Revoir la leçon 3').click()
  await expect(main.getByRole('heading', { name: 'Lire et répartir' })).toBeVisible()
  await button('Terrain').click()
  for (const skill of ['En', 'Gyo', 'Ken']) await button(skill).click()
  await expect(button('Recommencer')).toBeVisible()
  await button('Dossiers').click()
  await main.getByRole('button', { name: /Leçon 8/ }).click()
  await expect(main.getByRole('heading', { name: 'Nen complexe' })).toBeVisible()
  await main.locator('.open-list').click()
  await programme.getByRole('button', { name: /Percevoir l’aura/ }).click()
  for (const [width, height] of [
    [320, 676],
    [390, 844],
    [768, 1024],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height })
    const bar = main.locator('.academy-bar nav')
    await expect(bar.locator('button')).toHaveCount(6)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    const choice = await main.locator('.choice').last().boundingBox()
    expect(choice!.y + choice!.height).toBeLessThanOrEqual(
      width <= 850 ? (await bar.boundingBox())!.y : height,
    )
  }
})
