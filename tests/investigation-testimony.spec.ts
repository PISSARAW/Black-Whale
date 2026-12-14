import { expect, test } from 'playwright/test'

test('a long testimony stays closable below the mobile site header', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The mobile site header was covering the close button.')
  await page.goto('/investigation')
  await page.getByRole('link', { name: /Open case/ }).tap()
  const begin = page.getByRole('button', { name: /^begin$/i })
  await begin.tap()
  await expect(begin).toBeHidden()
  const notebook = page.getByRole('dialog', { name: 'Investigation binder' })
  const openNotebook = page.getByRole('button', { name: /^Book/i })

  await openNotebook.tap()
  await notebook.getByRole('button', { name: 'People', exact: true }).tap()
  await notebook.getByRole('button', { name: /Barrigen/ }).tap()
  await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).tap()

  await openNotebook.tap()
  await notebook.getByRole('button', { name: 'People', exact: true }).tap()
  await notebook.getByRole('button', { name: /Witness Bill/ }).tap()
  const testimony = page.getByRole('dialog', { name: 'Bill' })
  await testimony.getByRole('button', { name: /What did you see/ }).tap()
  await testimony.getByRole('button', { name: 'Pressing', exact: true }).tap()
  await testimony.getByRole('button', { name: /How long did we have/ }).tap()
  await testimony.getByRole('button', { name: 'Close', exact: true }).tap()
  await expect(testimony).toBeHidden()
  await expect(openNotebook).toBeVisible()
})
