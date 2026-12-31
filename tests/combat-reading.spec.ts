import { expect, test } from 'playwright/test'
import { openPage } from './helpers/open-page'
import { PVP_RULESET } from '../apps/web/src/lib/fighting/pvp/types'

const matchPath = '/fighting/pvp/api/matches'
const earlySetup = {
  player: 'kurapika',
  opponent: 'hisoka',
  formatId: 'knockout',
  environment: {
    stageId: 'whale-hold',
    arenaInteractions: false,
    morenaPresent: false,
    unlawfulIntruders: { player: false, opponent: false },
  },
}

for (const locale of ['en', 'fr'] as const) {
  const prefix = locale === 'fr' ? '/fr' : ''

  test(`keeps PvP, replays and Academy available with filtered content (${locale})`, async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([{ name: 'userSpoilerLimit', value: '359', url: baseURL! }])
    await openPage(page, prefix + '/fighting')
    await page.waitForLoadState('networkidle')
    for (const section of ['pvp', 'academy', 'replays']) {
      await expect(
        page.locator(`#main-content a[href="${prefix}/fighting/${section}"]`).first(),
      ).toBeVisible()
    }
    await openPage(page, prefix + '/fighting/academy')
    await expect(page.locator('#academy-title')).toBeVisible()
    await expect(
      page.getByRole('button', { name: /attacher et rappeler|attach and recall/ }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /observer sans blesser|observe without harm/ }),
    ).toHaveCount(0)
    await page.getByRole('button', { name: /Défis & Arcade|Challenges & Arcade/ }).click()
    await expect(page.locator('option[value=kurapika]')).toBeAttached()
    await expect(page.locator('option[value=lynch]')).toHaveCount(0)

    await openPage(page, prefix + '/fighting/replays')
    await expect(page.getByRole('heading', { name: /Salle des replays|Replay room/ })).toBeVisible()
    await openPage(page, prefix + '/fighting/pvp')
    await expect(page.locator('option[value=kurapika]').first()).toBeAttached()
    await expect(page.locator('option[value=lynch]')).toHaveCount(0)
    await expect(page.locator('option[value=morena]')).toHaveCount(0)

    const allowed = await page.request.post(prefix + matchPath, {
      data: { ruleset: PVP_RULESET, setup: earlySetup },
    })
    expect(allowed.status()).toBe(201)
    const hidden = await page.request.post(prefix + matchPath, {
      data: { ruleset: PVP_RULESET, setup: { ...earlySetup, opponent: 'lynch' } },
    })
    expect(hidden.status()).toBe(403)
    expect(await hidden.json()).toEqual({ error: 'READING_LIMIT' })

    await openPage(page, prefix + '/arena/pvp')
    await expect(page.getByRole('heading', { name: /Duel privé|Private duel/ })).toBeVisible()
    expect((await page.request.post(prefix + '/arena/pvp/api/matches')).status()).toBe(201)
  })
}

test('Clash denies only an incompatible invitation, snapshot or spectator feed', async ({
  request,
}) => {
  const created = await request.post(matchPath, {
    data: { ruleset: PVP_RULESET, setup: { ...earlySetup, opponent: 'lynch' } },
  })
  expect(created.status()).toBe(201)
  const lobby = await created.json()
  const endpoint = `${matchPath}/${lobby.matchId}`
  const cap = { cookie: 'userSpoilerLimit=359' }
  const join = {
    kind: 'join',
    ruleset: PVP_RULESET,
    invitation: lobby.inviteHref.split('#')[1],
  }
  expect((await request.post(endpoint, { headers: cap, data: join })).status()).toBe(403)
  expect((await request.post(endpoint, { data: join })).status()).toBe(201)
  const seat = { ...cap, authorization: `Bearer ${lobby.token}` }
  const watch = { ...cap, authorization: `Bearer ${lobby.watchHref.split('#')[1]}` }
  for (const [query, headers] of [
    ['', seat],
    ['?stream', seat],
    ['?watch', watch],
  ] as const) {
    const response = await request.get(endpoint + query, { headers })
    expect(response.status()).toBe(403)
    expect(await response.json()).toEqual({ error: 'READING_LIMIT' })
  }
})
