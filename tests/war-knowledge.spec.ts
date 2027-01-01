import { expect, test, type Page } from 'playwright/test'
test.use({ contextOptions: { reducedMotion: 'reduce' } })
const path = '/fr/war/who-knows-what'
async function open(page: Page, url = path + '?chapter=420') {
  await page.goto(url)
  await expect(page.locator('.kw[data-ready=true]')).toBeVisible()
}
test('follows independent accounts and opens the cited scene', async ({ page }) => {
  await open(page)
  await expect(page.locator('.kw-feature h1')).toHaveText('Kurapika')
  await page.locator('.kw-cast').getByRole('button', { name: 'Borksen' }).click()
  await expect(page.locator('.kw-item h2')).toContainText('La planque des Heil-Ly')
  await page.locator('.kw-actions button').last().click()
  const track = page.locator('.kw-track article')
  await expect(track).toHaveCount(2)
  await expect(track.first()).toContainText('400')
  await expect(track.last()).toContainText('409')
  await expect(page.locator('.kw-citation')).toContainText('Aucun échange')
  await track.first().locator('.kw-follow').click()
  await expect(page.locator('.kw-original')).toHaveAttribute('href', /\/fr\/events\/ch-400-/)
  await expect(page.locator('.kw-links a').last()).toHaveAttribute(
    'href',
    /\/fr\/ship\?eventId=ch-400-/,
  )
  await page.keyboard.press('Escape')
  await page.locator('.kw-expand').click()
  await expect(page.locator('.kw')).toHaveClass(/full/)
  await page.keyboard.press('Escape')
  await expect(page.locator('.kw')).not.toHaveClass(/full/)
})
test('compares chosen witnesses and opens the source behind a matrix cell', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Comparer', exact: true }).click()
  await expect(page.locator('.kw-board thead button')).toHaveCount(2)
  await page.locator('.kw-board-actions button').click()
  await page.locator('.kw-picks').getByRole('button', { name: 'Bill', exact: true }).click()
  await page.locator('.kw-sheet footer button').last().click()
  await expect(page.locator('.kw-board thead button')).toHaveCount(3)
  await page.locator('.kw-board-actions input').check()
  await expect(page.locator('.kw-board tbody tr')).toHaveCount(1)
  await expect(page.locator('.kw-board tbody')).toContainText('L’enfant de la chambre 1014')
  await page.getByRole('button', { name: 'Matrice', exact: true }).click()
  const row = page.locator('.kw-board tbody tr').filter({ hasText: 'L’enfant de la chambre 1014' })
  await row.getByRole('button', { name: /Bill ·/ }).click()
  await expect(page.locator('.kw-original')).toHaveAttribute('href', /ch-412-oito/)
  await page.locator('.kw-follow').click()
  await expect(page.locator('.kw-track article')).toHaveCount(3)
  await expect(page.locator('.kw-path > span')).toHaveCount(2)
})
test('uses chapter questions, keyboard selection and the reader shelf', async ({ page }) => {
  await open(page, '/fr/war?view=knowledge&chapter=420')
  const ask = page.locator('.kw-ask input')
  await ask.fill('Que sait Kurapika au chapitre 380 ?')
  await expect(page.locator('.kw-suggestions')).not.toContainText('continent')
  await ask.press('Enter')
  await expect(page.locator('.kw-clock select')).toHaveValue('380')
  await expect(page.locator('.kw-feature h1')).toHaveText('Kurapika')
  await expect(page.locator('.kw-item')).not.toContainText('continent')
  await page.locator('.kw-clock select').selectOption('420')
  await expect(page.locator('.kw-item')).toContainText('continent')
  await ask.fill('Qui connaît la planque des Heil-Ly ?')
  await expect(page.locator('.kw-suggestions button')).toHaveCount(2)
  await ask.press('ArrowDown')
  await ask.press('Enter')
  await expect(page.locator('.kw-feature h1')).toHaveText('Borksen')
  await page.locator('.kw-nav details').nth(1).locator('summary').click()
  await page.getByRole('button', { name: 'Révélations du lecteur' }).click()
  await expect(page.locator('.kw-feature h1')).toHaveText('Lecteur')
  await expect(page.locator('.kw-cast button')).toHaveCount(1)
})
test('caps the entire response, including retroactive scene names and portraits', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '404', url: baseURL! }])
  await open(page)
  await expect(page.locator('.kw-clock select')).toHaveValue('404')
  await expect(page.locator('.kw-cast')).not.toContainText('Lynch')
  expect(await page.content()).not.toMatch(
    /lynch-exposes-the-false-hisoka|bonolenov-kills-lynch|lynch-fullbokko.webp/,
  )
  await page.locator('.kw-ask input').fill('Borksen')
  await expect(page.locator('.kw-suggestions')).toContainText('Aucun résultat')
  await open(page, path + '?chapter=420&actor=borksen')
  await expect(page.locator('.kw-missing')).toContainText('indisponible')
  await page.locator('.kw-missing button').click()
  await expect(page.locator('.kw-feature h1')).toHaveText('Kurapika')
})
test('fits a pair on a phone and keeps the selected chapter when switching from a character link', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, '/war/who-knows-what?actor=borksen&chapter=409')
  await expect(page.locator('.kw-feature h1')).toHaveText('Borksen')
  await page.locator('.kw-cast').getByRole('button', { name: 'Kurapika' }).click()
  await expect(page.locator('.kw-feature h1')).toHaveText('Kurapika')
  await expect(page.locator('.kw-clock select')).toHaveValue('409')
  await page.getByRole('button', { name: 'Compare', exact: true }).click()
  await expect(page.locator('.kw-board thead button')).toHaveCount(2)
  expect(
    await page.locator('.kw-scroll').evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThan(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('restores a comparison from the URL, filters both accounts and clears the interval', async ({
  page,
}) => {
  await open(page)
  const ask = page.locator('.kw-ask input')
  await ask.fill('Comparer Kurapika et Bill')
  await ask.press('Enter')
  const headings = page.locator('.kw-board thead button')
  await expect(headings).toHaveText(['Kurapika', 'Bill'])
  await page.locator('.kw-board-actions input').check()
  await page.getByRole('button', { name: 'Filtres', exact: true }).click()
  await page.getByLabel('Du chapitre').selectOption('410')
  await page.locator('.kw-sheet footer button').last().click()
  await expect(page.locator('.kw-board tbody tr')).toHaveCount(1)
  await expect(page).toHaveURL(/since=410/)
  await page.reload()
  await expect(page.locator('.kw[data-ready=true]')).toBeVisible()
  await expect(headings).toHaveText(['Kurapika', 'Bill'])
  await expect(page.locator('.kw-board-actions input')).toBeChecked()
  await expect(page.locator('.kw-board tbody tr')).toHaveCount(1)
  await page.locator('.kw-tabs button').last().click()
  await page.locator('.kw-sheet footer button').first().click()
  await page.locator('.kw-sheet footer button').last().click()
  await expect(page.locator('.kw-board tbody')).toContainText('Les tirs de Vincent')
})

test('keeps the reader and the observer side by side, including on a phone without WebGL', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, options: unknown) {
        if (type.startsWith('webgl')) return null
        return Reflect.apply(get, this, [type, options])
      },
    })
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page, path + '?chapter=409')
  await expect(page.locator('.kw-fallback')).toBeVisible()
  const portraits = page.locator('.kw-standins button')
  await expect(portraits).toHaveText(['Kurapika', 'Longhi'])
  await portraits.filter({ hasText: 'Longhi' }).click()
  await expect(page.locator('.kw-citation h3')).toHaveText('Le pacte de Longhi')
  await page.keyboard.press('Escape')
  const ask = page.locator('.kw-ask input')
  await ask.fill('Comparer Morena et le lecteur')
  await ask.press('Enter')
  await expect(page.locator('.kw-board thead button')).toHaveText(['Morena Prudo', 'Lecteur'])
  const row = page
    .locator('.kw-board tbody tr')
    .filter({ hasText: 'Une carte en échange d’un baiser' })
  await expect(row).toHaveCount(1)
  await expect(row.locator('td').first()).not.toContainText('Contagion')
  await expect(row.locator('td').last()).toContainText('Contagion')
})

test('switches witnesses inside the same scene and separates the names on mobile', async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1024, height: 768 })
  await open(page)
  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
  expect(webgl, 'The 3D knowledge scene requires a WebGL 2 context').toBe(true)
  await expect(page.locator('.kw-scene')).toHaveClass(/reconstructed/)
  const labels = page.locator('.kw-name')
  const selected = page.locator('.kw-name.current')
  await expect(selected).toHaveText('Kurapika')
  await labels.filter({ hasText: 'Oito' }).click()
  await expect(page.locator('.kw-feature h1')).toHaveText('Oito')
  await expect(page.locator('.kw-item')).toHaveAttribute('data-entry', /^ch-415-/)
  await openDisclosure(page, isMobile)
  await expect(page.locator('.kw-item')).toHaveAttribute('data-entry', /^ch-412-oito-/)
  await expect(labels).toHaveText(['Bill', 'Kurapika', 'Oito'])
  await rotateScene(page, isMobile)
  await page.getByRole('button', { name: 'Agrandir', exact: true }).click()
  await expect(page.locator('.kw-ratio')).toHaveText('115%')
  await page.getByRole('button', { name: 'Recentrer' }).click()
  await expect(page.locator('.kw-ratio')).toHaveText('100%')
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.locator('.kw-scene')).toHaveCSS('width', '375px')
  await labels.filter({ hasText: 'Bill' }).click()
  await expect(selected).toHaveText('Bill')
  await expect(page.locator('.kw-item')).toHaveAttribute('data-entry', /^ch-412-/)
  await expect
    .poll(() =>
      labels.evaluateAll((elements) => {
        const rects = elements.map((el) => el.getBoundingClientRect())
        return rects.some((a) =>
          rects.some(
            (b) =>
              a !== b &&
              a.left < b.right &&
              b.left < a.right &&
              a.top < b.bottom &&
              b.top < a.bottom,
          ),
        )
      }),
    )
    .toBe(false)
  await page.locator('.kw-actions button').first().click()
  await expect(page.locator('.kw-signature')).toContainText('Bill')
  await expect(page.locator('.kw-original')).toHaveAttribute('href', /ch-412-oito/)
})

async function openDisclosure(page: Page, isMobile: boolean) {
  if (!isMobile) return page.locator('.kw-other[data-entry^="ch-412-"]').click()
  await page.getByRole('button', { name: /^\d+ faits$/ }).click()
  const archive = page.getByRole('dialog')
  await expect(archive.getByRole('heading', { name: 'Oito' })).toBeVisible()
  await archive.getByRole('button', { name: /412.*chambre 1014/ }).click()
}

async function rotateScene(page: Page, isMobile: boolean) {
  const bill = page.locator('.kw-name').filter({ hasText: 'Bill' })
  const left = () => bill.evaluate((label) => label.getBoundingClientRect().left)
  const initial = await left()
  if (isMobile) {
    const canvas = page.locator('.kw-model canvas')
    await canvas.dragTo(canvas, {
      sourcePosition: { x: 95, y: 160 },
      targetPosition: { x: 40, y: 160 },
    })
  } else {
    await page.getByRole('button', { name: 'Tourner la scène' }).click()
  }
  await expect.poll(left).not.toBe(initial)
}
