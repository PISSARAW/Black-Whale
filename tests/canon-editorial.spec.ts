import { expect, test } from 'playwright/test'
import { openPage } from './helpers/open-page'

const referencedEvent = '/events/ch-407-morena-begins-her-negotiation-game-with-borksen'
const woody = '/events/ch-359-woody-is-found-dead'
const correction = '/events/ch-374-thirty-seven-and-a-half-hours-out-of-port'

for (const locale of ['en', 'fr'] as const) {
  test(`serves the same canon correction after warming both views (${locale})`, async ({
    request,
  }) => {
    const prefix = locale === 'fr' ? '/fr' : ''
    const paths = [`${prefix}${correction}`, `${prefix}/timeline`]
    for (const path of paths) await expect(await request.get(path)).toBeOK()
    const text = locale === 'fr' ? 'départ à midi du chapitre 359' : 'noon departure of chapter 359'
    for (const path of paths) {
      const response = await request.get(path)
      expect(await response.text()).toContain(text)
      if (process.env.CANON_REVISION) {
        expect(response.headers()['x-black-whale-canon-revision']).toBe(process.env.CANON_REVISION)
        expect(response.headers()['cache-control']).toBe('public, no-cache, must-revalidate')
      }
    }
  })

  test(`distinguishes chapter coverage and retains editorial citations (${locale})`, async ({
    page,
    baseURL,
  }) => {
    const prefix = locale === 'fr' ? '/fr' : ''
    const selection =
      locale === 'fr' ? /une sélection d’événements/ : /selected events from chapters/
    await openPage(page, `${prefix}/about`)
    await expect(page.getByRole('main')).toContainText(selection)
    await expect(page.getByRole('main')).not.toContainText(
      locale === 'fr' ? 'Le chapitre 407 est cité' : 'Chapter 407 is cited',
    )

    await page.context().addCookies([{ name: 'userSpoilerLimit', value: '406', url: baseURL! }])
    expect((await page.request.get(`${prefix}${referencedEvent}`)).status()).toBe(404)
    await page.context().addCookies([{ name: 'userSpoilerLimit', value: '407', url: baseURL! }])
    expect((await openPage(page, `${prefix}${referencedEvent}`))?.status()).toBe(200)
    await expect(
      page.locator(`section.sources a[href="${prefix}/timeline#chapter-407"]`),
    ).toBeVisible()

    expect((await openPage(page, `${prefix}${woody}`))?.status()).toBe(200)
    await expect(page.getByRole('main')).toContainText(
      locale === 'fr' ? 'deux autres gardes' : 'two more of the detail',
    )
    await expect(
      page.locator(`section.sources a[href="${prefix}/timeline#chapter-359"]`),
    ).toBeVisible()
  })
}
