import { expect, test } from 'playwright/test'

test('keeps the selected chapter when switching from Nen classes to the mafia war', async ({
  page,
}) => {
  await page.goto('/fr/recap?story=nen-classes&chapter=376')
  await expect(page.getByRole('heading', { name: 'Les cours de Nen de Kurapika' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '376 Myuhan est tué' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /deuxième cours/ })).toHaveCount(0)

  await page.getByRole('link', { name: 'Guerre des mafias', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'La guerre des mafias' })).toBeVisible()
  const chapter = page.getByRole('combobox', { name: 'Dernier chapitre lu' })
  await expect(chapter).toHaveValue('376')
  await expect(page.getByRole('heading', { name: /Xi-Yu et les Heil-Ly/ })).toHaveCount(0)

  await chapter.selectOption('390')
  await page.getByRole('button', { name: 'Voir le récapitulatif' }).click()
  await expect(
    page.getByRole('heading', { name: '390 Les Xi-Yu et les Heil-Ly s’affrontent sur le pont 3' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Voir l’intrigue dans la chronologie' }).click()
  await expect(page.getByRole('heading', { name: 'La guerre des mafias' })).toBeVisible()
  await expect(page.locator('#chapter-390')).toBeVisible()
  await expect(page.locator('#chapter-399')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Reprendre la lecture' })).toHaveAttribute(
    'href',
    '/fr/recap?story=mafia-war&chapter=390',
  )
})

test('filters both storylines in the HTML and navigation data using the existing cookie limit', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: 'userSpoilerLimit', value: '369', url: baseURL! }])

  for (const [story, forbidden] of [
    ['nen-classes', /ch-370-silent-majority-kills-barrigen|Myuhan est tué|postpones-the-second/i],
    ['mafia-war', /ch-371-the-phantom-troupe-subdues|Les Xi-Yu et les Heil-Ly|Bonolenov couvre/i],
  ] as const) {
    for (const path of ['/fr/recap', '/fr/recap/__data.json', '/fr/timeline']) {
      const response = await page.request.get(`${path}?story=${story}&chapter=420`)
      expect(response.ok()).toBe(true)
      expect(await response.text()).not.toMatch(forbidden)
    }
  }

  await page.goto('/fr/recap?story=nen-classes&chapter=412')
  await expect(page.getByRole('combobox', { name: 'Dernier chapitre lu' })).toHaveValue('369')
  await expect(page.getByRole('heading', { name: '369 Loberry voit la poupée' })).toBeVisible()
})
