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
  await button('Feuille').click()
  await expect(main.getByText('Feuille · Émission')).toBeVisible()
  await button('Ciseaux').click()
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
  await main.locator('.field input').press('End')
  await button('En').click()
  await button('Gyo').click()
  await main.locator('.doors .signal').click()
  await button('Ken').click()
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

test('Nen Academy compares the same fighter, practises missions and records a clean cabin watch', async ({
  page,
}) => {
  test.setTimeout(150000)
  await page.goto('/fr/nen-academy')
  const main = page.locator('main.academy[data-ready=true]')
  await expect(main).toBeVisible({ timeout: 60000 })
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  await main.locator('.choice').first().click()
  await button('Ten / Ren').click()
  const modal = main.getByRole('dialog', { name: 'Ten / Ren' })
  await modal.getByRole('combobox').selectOption({ label: 'Kurapika' })
  await expect(modal.locator('img').first()).toHaveAttribute('src', /kurapika-ten/)
  await expect(modal.locator('img').last()).toHaveAttribute('src', /kurapika-ren/)
  await page.keyboard.press('Escape')
  await button('Mission').click()
  await button('Zetsu').click()
  await expect(main.locator('.lesson-copy')).toContainText('Tu es à découvert')
  await button('Ten').click()
  await expect(main.locator('.lesson-copy')).toContainText('sans indice')
  await button('Retour au cours').click()
  await main.locator('.open-list').click()
  const programme = main.getByRole('dialog', { name: 'Programme' })
  await programme.getByRole('button', { name: /Décider en combat/ }).click()
  await button('Mission').click()
  await button('Charger et frapper').click()
  await expect(main.locator('.course .result')).toContainText('Hors de portée')
  await button('Feuille').click()
  await button('Charger et frapper').click()
  await expect(main.locator('.course .result')).toContainText('Cible touchée')
  await main.locator('.open-list').click()
  await programme.getByRole('button', { name: /Lire et répartir/ }).click()
  await main.locator('.choice').last().click()
  await button('Surveiller la cabine').click()
  await main.locator('.field input').press('End')
  await button('En').click()
  await button('Gyo').click()
  await main.locator('.doors .signal').click()
  await button('Ken').click()
  await main.locator('.open-list').click()
  await expect(programme).toContainText('Détection réussie')
  await expect(programme).toContainText('Mention de terrain')
  await expect(programme).toContainText('Missions · 3/10')
  await expect(programme).toContainText('Sans indice · 2')
  await page.reload()
  await main.locator('.open-list').click()
  await expect(programme).toContainText('Mention de terrain')
})

test('Nen Academy preserves exam answers while practising a mistake', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('academy-v1', JSON.stringify({ done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] })),
  )
  await page.goto('/fr/nen-academy')
  const main = page.locator('main.academy[data-ready=true]')
  await expect(main).toBeVisible({ timeout: 60000 })
  await main.locator('.open-list').click()
  await main
    .getByRole('dialog')
    .getByRole('button', { name: /Examen final/ })
    .click()
  const choices = main.locator('.exam-sheet select')
  await choices.nth(1).selectOption({ index: 2 })
  await choices.nth(0).selectOption({ index: 2 })
  await main.getByText('Rejouer en situation').click()
  await main.getByRole('button', { name: '10 secondes' }).click()
  await expect(main.locator('.exam-sheet details')).toContainText('Corrige ta réponse')
  await main.getByRole('button', { name: 'Revoir la mission' }).click()
  await main.getByRole('button', { name: 'Retour à l’examen' }).click()
  await expect(choices.nth(0)).toHaveValue('Le débit instantané')
  await expect(choices.nth(1)).toHaveValue('Ren')
})

test('Nen Academy keeps the lesson usable when WebGL is unavailable', async ({ page }) => {
  test.setTimeout(150000)
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(native, this, [type, ...args])
      },
    })
  })
  await page.goto('/nen-academy')
  const main = page.locator('main.academy[data-ready=true]')
  await expect(main).toBeVisible({ timeout: 60000 })
  const button = (name: string) => main.getByRole('button', { name, exact: true })
  await button('3D').click()
  await expect(main.locator('.plate')).toContainText('3D unavailable', { timeout: 60000 })
  await button('Ren').click()
  await expect(main.locator('.drawing')).toBeVisible()
  await expect(main.locator('.drawing')).toHaveAttribute('src', /gon-ren/)
  await button('3D').click()
  await expect(main.locator('canvas')).toHaveCount(0)
})
