import { expect, test, type Page } from 'playwright/test'

async function openArchive(page: Page, path = '/abilities') {
  const response = await page.goto(path)
  expect(response?.status()).toBeLessThan(400)
  await page.locator('.ability-archive[data-ready=true]').waitFor()
}
function choose(page: Page, id: string) {
  return page.locator(`[data-ability="${id}"] .pick-power`).click()
}

test.describe('the ability catalogue', () => {
  test('filters, explains and previews a canonical use', async ({ page, isMobile }) => {
    await openArchive(page)
    if (isMobile) await page.locator('.search-open').click()

    const search = page.getByRole('searchbox', { name: 'Search an ability, owner, or rule' })
    const category = page.getByRole('combobox', { name: 'All categories' })
    const owner = page.getByRole('combobox', { name: 'All owners' })

    await search.fill('Bungee Gum')
    const card = page.locator('article[data-hatsu-id="bungee-gum"]')
    await expect(page.locator('.result-count')).toHaveText(/\d+ abilit(?:y|ies)/)
    await choose(page, 'bungee-gum')
    await expect(card).toBeVisible()

    const categoryValue = await card.locator('.category').textContent()
    const ownerValue = await card.locator('.owner').textContent()
    if (isMobile) {
      await page.locator('.detail-back').getByText('Catalogue').click()
      await page.locator('.search-open').click()
    }
    await search.fill('')
    await category.selectOption({ label: categoryValue!.trim() })
    await owner.selectOption({ label: ownerValue!.trim() })
    await search.fill('rubber')
    await expect(page.locator('.result-count')).toHaveText('1 ability')
    await choose(page, 'bungee-gum')
    await expect(card).toBeVisible()

    await card.locator('summary').click()
    const wheel = card.getByRole('list', { name: 'Hatsu uses' })
    await expect(wheel).toBeVisible()
    await expect(card.locator('[data-component-key="BungeeGumInteraction"]')).toBeVisible()
    await expect(card.getByText(/^Cost:/)).toBeVisible()

    const refusal = wheel.locator('button[data-action-id="attach-to-aura"]')
    await expect(refusal).toHaveAttribute('aria-disabled', 'true')
    if (isMobile) await refusal.tap({ force: true })
    else {
      await refusal.focus()
      await refusal.press('Enter')
    }
    await expect(refusal).toHaveClass(/current/)
    await expect(card.locator('.why[data-status="LOCKED"]')).toBeVisible()
    await expect(refusal.locator('small').last()).not.toBeEmpty()

    await expect(card.getByRole('link', { name: /Try in the tour/ })).toHaveAttribute(
      'href',
      /\/tour\?hatsu=bungee-gum$/,
    )
  })

  test('routes Contagion to the Morena encounter with source chapters', async ({
    page,
    isMobile,
  }) => {
    await openArchive(page)
    if (isMobile) await page.locator('.search-open').click()
    await page
      .getByRole('searchbox', { name: 'Search an ability, owner, or rule' })
      .fill('Contagion')
    await choose(page, 'contagion')

    const card = page.locator('article[data-hatsu-id="contagion"]')
    await expect(card).toBeVisible()
    await expect(card.getByText('Source chapters')).toBeVisible()
    await card.getByRole('button', { name: /Chapter 408/ }).click()
    await expect(card.locator('.source-context')).toContainText('Chapter 408')
    await card.locator('summary').click()
    await expect(card.getByRole('link', { name: /Try in the tour/ })).toHaveAttribute(
      'href',
      /\/tour\/morena$/,
    )
  })
  test('the strand follows the panel, breaks beyond ten metres and can be reattached', async ({
    page,
    isMobile,
  }) => {
    await openArchive(page, '/fr/abilities')
    await choose(page, 'bungee-gum')
    await expect(page.locator('[data-hatsu-release]')).toHaveCount(0)
    await expect(page.locator('.gum-line')).toHaveCount(0)
    await page.locator('.activate').click()
    const line = page.locator('.gum-line .thread')
    await expect(line).toHaveAttribute('d', /^M/)
    if (isMobile) {
      const anchor = await page.locator('[data-anchor=catalogue]').boundingBox()
      const pin = await page.locator('.gum-line circle').boundingBox()
      expect(Math.abs(pin!.y + pin!.height / 2 - anchor!.y - anchor!.height)).toBeLessThan(2)
      expect(pin!.x).toBeGreaterThan(anchor!.x)
      expect(pin!.x).toBeLessThan(anchor!.x + anchor!.width)
    }
    await page.getByRole('button', { name: /Rétracter/ }).click()
    await expect(page.locator('.archive-deck')).toHaveClass(/drawn/)
    const slider = page.getByRole('slider', { name: /Longueur/ })
    await slider.press('End')
    await expect(line).toHaveCount(0)
    await expect(page.locator('.meter')).toContainText('Fil rompu')
    await page.getByRole('button', { name: /Rattacher/ }).click()
    await expect(line).toHaveAttribute('d', /^M/)
    await page.locator('.activate').click()
    await expect(line).toHaveCount(0)
  })

  test('Skill Hunter relocates live controls and Texture Surprise changes the workspace', async ({
    page,
    isMobile,
  }) => {
    await openArchive(page)
    await choose(page, 'skill-hunter')
    await page.locator('.activate').click()
    const select = page.getByRole('combobox', { name: 'Command to steal' })
    for (const key of ['favorites', 'scene', 'theme']) {
      await select.selectOption(key)
      await expect(page.locator(`.bw-tools [data-command="${key}"]`)).toHaveCount(0)
      await expect(page.locator(`.stolen [data-command="${key}"]`)).toBeVisible()
    }
    await page.locator('.stolen [data-command=theme]').click()
    await expect(page.locator('.ability-archive')).toHaveClass(/night/)
    await page.locator('.exercise').click()
    await expect(page.locator('.bw-tools [data-command=theme]')).toBeVisible()
    await page.locator('.activate').click()
    if (isMobile) await page.locator('.detail-back').getByText('Catalogue').click()
    await page.getByRole('button', { name: 'Next page' }).click()
    await choose(page, 'texture-surprise')
    await page.locator('.activate').click()
    for (const surface of ['paper', 'metal', 'relief', 'cloth']) {
      await expect(page.locator('.ability-archive')).toHaveAttribute('data-surface', surface)
      await page.locator('.exercise').click()
    }
    await page.locator('.activate').click()
    await expect(page.locator('.ability-archive')).not.toHaveAttribute('data-surface')
  })

  test('keeps favorites and opens a comparison without stacking the old catalogue', async ({
    page,
  }) => {
    await openArchive(page)
    await page.locator('[data-ability=bungee-gum] .mark').click()
    await page.reload()
    await page.locator('.ability-archive[data-ready=true]').waitFor()
    await page.locator('.bw-tools [data-command=favorites]').click()
    await expect(page.locator('.power-row')).toHaveCount(1)
    await page.locator('.compare-toggle').click()
    await expect(page).toHaveURL(/#compare$/)
    await expect(page.locator('.archive-list')).toHaveCount(0)
    await expect(page.locator('.power-pair select').first()).toHaveValue('bungee-gum')
    await page.locator('.power-pair select').last().selectOption('skill-hunter')
    await page.locator('.power-pair section .compare-actions button.bw-soft').last().click()
    await expect(page.locator('.power-detail')).toHaveAttribute('data-hatsu-id', 'skill-hunter')
    await expect(page.locator('.stolen')).toBeVisible()
  })
})
