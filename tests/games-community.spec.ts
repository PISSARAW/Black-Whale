import { test, expect, type BrowserContext } from 'playwright/test'
import type { Dashboard } from '../apps/web/src/lib/games/platform'

const club = '/fr/tour/modes?view=community'
const api = '/hunter/games'
const library = 'black-whale:games:v1'
type Data = Record<string, unknown>
function session(ctx: BrowserContext, origin: string, data: Data) {
  return ctx.request.post('/hunter/session', { headers: { origin }, data })
}
async function create(ctx: BrowserContext, alias: string, origin: string) {
  const response = await session(ctx, origin, { action: 'create', alias })
  expect(response.status()).toBe(200)
  const { profile, key } = await response.json()
  const id = profile.id
  async function post(action: string, input: Data = {}, status = 200) {
    const res = await ctx.request.post(api, { headers: { origin }, data: { id, action, ...input } })
    expect(res.status(), action).toBe(status)
    return res.json()
  }
  async function dashboard(): Promise<Dashboard> {
    const res = await ctx.request.get(api + '?scope=dashboard&id=' + id)
    expect(res.status()).toBe(200)
    return res.json()
  }
  async function cleanup() {
    const result = await session(ctx, origin, {
      action: 'delete',
      id,
      key,
      revision: profile.revision,
    })
    expect(result.status()).toBe(200)
  }
  return { id, key, ctx, post, dashboard, cleanup }
}

test('friendship, groups, private duel invitations and chapter-filtered reviews', async ({
  browser,
  baseURL,
  page,
  context,
}, info) => {
  test.skip(info.project.name === 'mobile', 'Covered by the desktop service test')
  const contexts = [
    context,
    await browser.newContext({ baseURL }),
    await browser.newContext({ baseURL }),
  ]
  const users: Awaited<ReturnType<typeof create>>[] = []
  try {
    for (const [index, ctx] of contexts.entries()) {
      const player = await create(ctx, 'Club QA ' + index, baseURL!)
      users.push(player)
      await player.post('pulse', { game: null })
    }
    const [a, b, c] = users
    const aCode = (await a.dashboard()).me.code
    const bCode = (await b.dashboard()).me.code
    await a.post('pulse', { id: b.id, game: null }, 401)
    await a.post('post', { peer: bCode, body: 'test' }, 403)
    await a.post('request', { peer: bCode })
    await a.post('accept', { peer: bCode }, 403)
    expect((await b.dashboard()).friends[0].state).toBe('received')
    await b.post('accept', { peer: aCode })
    await b.post('pulse', { game: 'arena', xp: 500 })
    expect((await a.dashboard()).friends[0]).toMatchObject({
      playing: 'arena',
      xp: 0,
      online: true,
    })
    await b.post('privacy', { presence: false, listed: false })
    expect((await a.dashboard()).friends[0]).toMatchObject({ playing: null, online: false })
    await page.goto(club + '&tab=friends')
    const hub = page.locator('.games-hub')
    await hub.getByRole('button', { name: 'Message', exact: true }).click()
    await hub.getByRole('textbox', { name: 'Message' }).fill('À bord !')
    await hub.getByRole('button', { name: 'Envoyer' }).click()
    await expect(hub.getByRole('log')).toContainText('À bord !')
    expect((await b.dashboard()).friends[0].unread).toBe(1)
    const posts = await b.post('thread', { peer: aCode })
    expect(posts[0].body).toBe('À bord !')
    await b.post('report', { kind: 'post', item: posts[0].id })
    expect(await b.post('thread', { peer: aCode })).toHaveLength(0)
    const room = (await a.post('makeRoom', { members: [bCode], name: 'Équipe' })).id
    await a.post('post', { room, body: 'Groupe privé' })
    expect((await b.post('thread', { room }))[0].body).toBe('Groupe privé')
    await c.post('thread', { room }, 403)
    const offer = await a.post('offer', { room, game: 'arena' })
    const opened = (await b.post('thread', { room })).find(
      (p: { invite: string | null }) => p.invite === 'arena',
    )
    expect(opened).toBeTruthy()
    await c.post('claim', { room, item: opened.id }, 403)
    const claim = async () =>
      b.ctx.request.post(api, {
        headers: { origin: baseURL! },
        data: { id: b.id, action: 'claim', room, item: opened.id },
      })
    const claims = await Promise.all([claim(), claim()])
    expect(claims.filter((r) => r.ok())).toHaveLength(1)
    expect([404, 409]).toContain(claims.find((r) => !r.ok())?.status())
    expect((await claims.find((r) => r.ok())!.json()).href).toBe(offer.inviteHref)
    expect(
      (await b.post('thread', { room })).some((p: { invite: string | null }) => p.invite),
    ).toBe(false)
    await b.post('leave', { room })
    await b.post('thread', { room }, 403)
    const host = await a.post('invite', { peer: bCode, game: 'clash' })
    const item = (await b.dashboard()).invitations[0].id
    await c.post('join', { item }, 404)
    const joined = await b.post('join', { item })
    expect(joined.href).toBe(host.inviteHref)
    expect(joined.href).not.toContain(host.token)
    await b.post('join', { item }, 404)
    const guest = await b.ctx.newPage()
    const arena = await a.post('invite', { peer: bCode, game: 'arena' })
    await guest.goto(club)
    await guest.locator('.notification').getByRole('button', { name: 'Rejoindre' }).click()
    await expect(guest).toHaveURL(baseURL + '/fr' + arena.inviteHref)
    await guest.getByRole('button', { name: 'Rejoindre le duel' }).click()
    await expect
      .poll(() =>
        guest.evaluate(
          (id) => !!sessionStorage.getItem('black-whale:arena:pvp:' + id),
          arena.matchId,
        ),
      )
      .toBe(true)
    await a.post('rate', { game: 'arena', rating: 5, chapter: 350, body: 'Essai' })
    const path = api + '?scope=reviews&game=arena'
    const all = await (await b.ctx.request.get(path)).json()
    const review = all.items.find((r: { code: string }) => r.code === aCode)
    expect(review.rating).toBe(5)
    await c.ctx.addCookies([{ name: 'userSpoilerLimit', value: '100', url: baseURL! }])
    expect(JSON.stringify(await (await c.ctx.request.get(path)).json())).not.toContain(review.id)
    await b.post('report', { item: review.id, kind: 'review' })
    expect(JSON.stringify(await (await b.ctx.request.get(path)).json())).not.toContain(review.id)
    await b.post('block', { peer: aCode })
    await a.post('thread', { peer: bCode }, 403)
    await a.post('remove', { peer: bCode }, 403)
  } finally {
    await Promise.all(users.map((player) => player.cleanup()))
    await Promise.all(contexts.slice(1).map((ctx) => ctx.close()))
  }
})

test('two devices sync saves, prevent stale writes and resolve a real conflict', async ({
  page,
  browser,
  context,
  baseURL,
}) => {
  const player = await create(context, 'Cloud QA', baseURL!)
  const second = await browser.newContext({ baseURL })
  try {
    expect((await session(second, baseURL!, { action: 'login', key: player.key })).status()).toBe(
      200,
    )
    await page.goto(club)
    const hub = page.locator('.games-hub')
    await expect(hub.getByRole('heading', { name: 'Cloud QA' })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
    await page.evaluate((key) => {
      localStorage.setItem(key, JSON.stringify({ favorites: ['island'], recent: [] }))
      localStorage.setItem(
        'black-whale:greed-island',
        JSON.stringify({ version: 16, stage: 'town' }),
      )
      localStorage.setItem('black-whale:clash:pvp:test', 'private')
    }, library)
    await hub.getByRole('button', { name: 'Activer la synchronisation' }).click()
    await expect(hub.getByText('Synchronisé', { exact: true })).toBeVisible()
    const backup = await (await context.request.get(api + '?scope=backup&id=' + player.id)).json()
    expect(Object.keys(backup.data)).toEqual(
      expect.arrayContaining([library, 'black-whale:greed-island']),
    )
    expect(JSON.stringify(backup)).not.toContain('private')
    await player.post('save', { revision: 0, data: {} }, 409)
    await player.post('save', { revision: 1, data: { hunterSession: '{}' } }, 400)
    const other = await second.newPage()
    await other.goto('/fr/tour/modes?view=library')
    await other.getByRole('button', { name: 'Activer la synchronisation' }).click()
    await expect(other.getByText('Synchronisé', { exact: true })).toBeVisible()
    expect(await other.evaluate((key) => localStorage.getItem(key), library)).toContain('island')
    await other.evaluate(
      (key) => localStorage.setItem(key, JSON.stringify({ favorites: ['arena'] })),
      library,
    )
    await page.evaluate(
      (key) => localStorage.setItem(key, JSON.stringify({ favorites: ['hunt'] })),
      library,
    )
    await hub.getByRole('button', { name: 'Synchroniser maintenant' }).click()
    await expect(hub.getByText('Synchronisé', { exact: true })).toBeVisible()
    await other.reload()
    const choice = other.getByRole('button', { name: /Version en ligne/ })
    await expect(choice).toBeVisible()
    expect(await other.evaluate((key) => localStorage.getItem(key), library)).toContain('arena')
    other.once('dialog', (dialog) => dialog.accept())
    await choice.click()
    await expect(other.getByText('Synchronisé', { exact: true })).toBeVisible()
    expect(await other.evaluate((key) => localStorage.getItem(key), library)).toContain('hunt')
  } finally {
    await second.close()
    await player.cleanup()
  }
})

test('Hunter ID awards persist, respect sharing, and never raise competitive XP', async ({
  browser,
  context,
  baseURL,
  page,
}, info) => {
  test.skip(info.project.name === 'mobile', 'Account boundary covered on desktop')
  const other = await browser.newContext({ baseURL })
  const users: Awaited<ReturnType<typeof create>>[] = []
  try {
    users.push(await create(context, 'Journal QA', baseURL!))
    users.push(await create(other, 'Ami QA', baseURL!))
    const [a, b] = users
    await a.post('pulse', { game: null })
    await b.post('pulse', { game: null })
    const peer = (await b.dashboard()).me.code
    const self = (await a.dashboard()).me.code
    await a.post('request', { peer })
    await b.post('accept', { peer: self })
    const badges = ['island.contests.1']
    await a.post('record', { badges: ['island.minutes.1'] }, 400)
    await a.post('record', { badges: ['fake'] }, 400)
    const first = await a.post('record', { badges })
    expect(first.awards).toHaveLength(1)
    expect((await a.post('record', { badges })).awards).toEqual(first.awards)
    expect((await a.dashboard()).me.xp).toBe(0)
    expect((await b.dashboard()).circle).toEqual([])
    expect((await other.request.get(api + '?scope=book&id=' + a.id)).status()).toBe(401)
    const publicStats = await (await other.request.get(api + '?scope=rarity')).json()
    expect(publicStats.counts[badges[0]]).toBeGreaterThan(0)
    expect(JSON.stringify(publicStats)).not.toContain(self)
    await page.goto(club)
    const hub = page.locator('.games-hub')
    await hub.getByRole('button', { name: 'Personnaliser mon profil' }).click()
    await hub.getByRole('button', { name: 'Greed Island', exact: true }).click()
    await hub.getByLabel('Devise').fill('Cap au nord')
    await hub.getByLabel(/Partager mes succès/).check()
    await hub.getByRole('button', { name: 'Enregistrer', exact: true }).click()
    await expect(hub.getByText('Cap au nord', { exact: true })).toBeVisible()
    expect((await b.dashboard()).circle[0]).toMatchObject({ badge: badges[0], code: self })
    const live = page.evaluate(
      (id) =>
        new Promise<boolean>((resolve) => {
          const stream = new EventSource('/hunter/games?scope=events&id=' + id)
          const timeout = setTimeout(() => {
            stream.close()
            resolve(false)
          }, 15000)
          stream.onopen = () => (document.documentElement.dataset.feed = 'ready')
          stream.onmessage = () => {
            clearTimeout(timeout)
            stream.close()
            resolve(true)
          }
        }),
      a.id,
    )
    await expect(page.locator('html')).toHaveAttribute('data-feed', 'ready')
    await b.post('post', { peer: self, body: 'Message en direct' })
    expect(await live).toBe(true)
    await hub.getByRole('link', { name: 'Succès', exact: true }).click()
    await expect(hub.getByRole('progressbar', { name: 'Succès débloqués' })).toHaveAttribute(
      'value',
      '1',
    )
    await expect(hub.locator('.completed time')).toHaveCount(1)
    const friend = await other.newPage()
    await friend.goto(club + '&tab=activity')
    const activity = friend.locator('.games-hub')
    await expect(activity.getByRole('link', { name: 'Gagner un concours' })).toBeVisible()
    await activity.getByRole('combobox', { name: 'Comparer avec' }).selectOption(self)
    await activity.getByRole('combobox', { name: 'Jeu', exact: true }).selectOption('island')
    await expect(activity.locator('.comparison .earned')).toHaveCount(1)
    await expect(activity.locator('.comparison')).toContainText('Journal QA · 1')
    await b.post('block', { peer: self })
    expect((await b.dashboard()).circle).toEqual([])
  } finally {
    await Promise.all(users.map((player) => player.cleanup()))
    await other.close()
  }
})
