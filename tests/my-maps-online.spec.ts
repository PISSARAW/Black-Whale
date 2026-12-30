import { test, expect, type APIRequestContext } from 'playwright/test'

// This suite creates Hunter accounts and requires a disposable, migrated local database.
test.skip(process.env.HUNTER_MAPS_TEST_DB !== '1', 'Requires an isolated Hunter database')

test('permanent links protect restricted pins, revisions and owner permissions', async ({
  browser,
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin
  expect(['127.0.0.1', 'localhost']).toContain(new URL(origin).hostname)
  const editor = await browser.newContext()
  const guest = await browser.newContext()
  const post = (client: APIRequestContext, data: object, path = '/my-maps/online') =>
    client.post(origin + path, { data, headers: { origin } })
  const owner = page.request
  for (const [client, alias] of [
    [owner, 'Cartographe'],
    [editor.request, 'Archiviste'],
  ] as const) {
    const response = await post(client, { action: 'create', alias }, '/hunter/session')
    expect(response.status()).toBe(200)
  }
  const pin = {
    deck: 'tier-2',
    color: 1,
    icon: 'number',
    x: 200,
    y: 250,
    note: '',
    label: 'Entrée',
    chapter: 359,
  }
  const layer = {
    name: 'Parcours',
    visible: true,
    mode: 'direct',
    icon: 'number',
    color: 1,
    drawings: [],
    pins: [pin, { ...pin, x: 500, chapter: 410, storyChapter: 359, label: 'Secret' }],
  }
  const plan = { name: 'Patrouille', chapter: 359, layers: [layer] }
  const create = { action: 'create', plan }
  expect((await post(guest.request, create)).status()).toBe(401)
  const result = await post(owner, create)
  expect(result.status()).toBe(200)
  const { id, revision } = await result.json()
  const open = { action: 'open', id }
  const invite = { action: 'invite', enabled: true, id, revision }
  expect((await post(editor.request, invite)).status()).toBe(403)
  const { editKey: key, revision: second } = await (await post(owner, invite)).json()
  expect(key).toHaveLength(43)
  const anonymous = await (await post(guest.request, { ...open, key })).json()
  expect(anonymous.writable).toBe(false)
  expect(anonymous).not.toHaveProperty('editKey')
  expect((await (await post(editor.request, open)).json()).writable).toBe(false)
  const write = {
    action: 'save',
    plan: { ...plan, name: 'Patrouille B' },
    id,
    key,
    revision: second,
  }
  await editor.addCookies([{ name: 'userSpoilerLimit', value: '359', url: origin }])
  const filtered = await (await post(editor.request, { ...open, key })).json()
  expect(filtered).toMatchObject({ writable: false, partial: true })
  expect(JSON.stringify(filtered)).not.toContain('Secret')
  expect((await post(editor.request, write)).status()).toBe(403)
  await editor.clearCookies({ name: 'userSpoilerLimit' })
  expect((await (await post(editor.request, { ...open, key })).json()).writable).toBe(true)
  const writes = await Promise.all([post(editor.request, write), post(owner, write)])
  expect(writes.map((r) => r.status()).sort()).toEqual([200, 409])
  const gallery = async () => (await (await post(guest.request, { action: 'list' })).json()).gallery
  expect(await gallery()).not.toContainEqual(expect.objectContaining({ id }))
  const publish = { action: 'listMap', id, enabled: true, key, revision: second + 1 }
  expect((await post(editor.request, publish)).status()).toBe(403)
  expect((await post(owner, publish)).ok()).toBe(true)
  expect(await gallery()).toContainEqual(expect.objectContaining({ id, title: 'Patrouille B' }))
  expect((await post(owner, { ...invite, enabled: false, revision: second + 2 })).ok()).toBe(true)
  expect((await post(editor.request, { ...write, revision: second + 3 })).status()).toBe(403)
  expect((await post(owner, { action: 'delete', id, revision: second + 3 })).ok()).toBe(true)
  expect((await post(guest.request, open)).status()).toBe(404)
  await editor.close()
  await guest.close()
})

test('publishing a selection keeps the original local map independent', async ({
  page,
  baseURL,
  browser,
}) => {
  const origin = new URL(baseURL!).origin
  expect(['127.0.0.1', 'localhost']).toContain(new URL(origin).hostname)
  const login = await page.request.post('/hunter/session', {
    data: { action: 'create', alias: 'Lectrice' },
    headers: { origin },
  })
  expect(login.ok()).toBe(true)
  await page.goto('/fr/my-maps')
  const main = page.locator('.map-studio')
  const btn = (name: string) => main.getByRole('button', { name, exact: true })
  await main.getByLabel('Nom de la carte').fill('Relevé de nuit')
  await main.locator('.surface').click()
  await main.getByLabel('Notes').fill('Confidentiel')
  await btn('Terminé').click()
  await btn('Partager').click()
  await main.getByLabel('Inclure les notes des repères').uncheck()
  await btn('Créer une carte en ligne').click()
  const url = await main.getByLabel('Lien de lecture', { exact: true }).inputValue()
  expect(url).toContain('#atlas=')
  await btn('Autoriser la modification par lien').click()
  await expect(main.getByLabel('Lien de modification', { exact: true })).toHaveValue(
    /#atlas=.+\..+/,
  )
  await btn('Fermer').click()
  await main.getByLabel('Nom de la carte').fill('Relevé public')
  await expect(main.locator('.online-label')).toHaveText('En ligne')
  const visitor = await browser.newPage()
  await visitor.goto(url)
  await expect(visitor.locator('.online-label')).toHaveText('Lecture seule')
  await expect(visitor.locator('.map-studio')).toContainText('Relevé public')
  await visitor.locator('.pin').click()
  await expect(visitor.locator('.info')).not.toContainText('Confidentiel')
  await visitor.close()
  await btn('Mes cartes').click()
  await expect(btn('Relevé de nuit')).toBeVisible()
  await btn('Fermer').click()
  await btn('Partager').click()
  page.once('dialog', (d) => d.accept())
  await btn('Supprimer la carte en ligne').click()
  await expect(main.locator('.online-label')).toHaveCount(0)
})

test('private invitations, changes of role, version recovery and trash are owner-controlled', async ({
  page,
  browser,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin
  expect(['127.0.0.1', 'localhost']).toContain(new URL(origin).hostname)
  const other = await browser.newContext()
  const owner = page.request,
    guest = other.request
  const post = (client: APIRequestContext, data: object, path = '/my-maps/online') =>
    client.post(origin + path, { data, headers: { origin } })
  for (const [client, alias] of [
    [owner, 'Auteur'],
    [guest, 'Éclaireur'],
  ] as const) {
    expect((await post(client, { action: 'create', alias }, '/hunter/session')).ok()).toBe(true)
  }
  const request = async (client: APIRequestContext, data: object) => {
    const response = await post(client, data)
    expect(response.status()).toBe(200)
    return response.json()
  }
  const recipient = (await request(guest, { action: 'list' })).myId
  const plan = { name: 'Quart de nuit', chapter: 359, pins: [], route: false }
  const created = await request(owner, { action: 'create', plan })
  const id = created.id
  let revision = created.revision
  const update = async (client: APIRequestContext, patch: object) => {
    const result = await request(client, { id, revision, ...patch })
    revision = result.revision
  }
  const open = { action: 'open', id }
  const grant = { action: 'grant', recipient }
  await update(owner, { action: 'restrict', enabled: true })
  expect((await post(guest, open)).status()).toBe(404)
  expect((await post(owner, { action: 'invite', enabled: true, id, revision })).status()).toBe(403)
  await update(owner, { ...grant, role: 'view' })
  expect((await request(guest, open)).writable).toBe(false)
  expect((await request(guest, { action: 'list' })).shared).toContainEqual(
    expect.objectContaining({ id }),
  )
  expect((await post(guest, { action: 'save', plan, id, revision })).status()).toBe(403)
  expect((await request(owner, open)).present).toContain('Éclaireur')
  await update(owner, { ...grant, role: 'edit' })
  const version = revision
  expect((await request(guest, open)).writable).toBe(true)
  await update(guest, { action: 'save', plan: { ...plan, name: 'Quart du matin' } })
  expect((await request(owner, { action: 'history', id }))[0]).toMatchObject({
    revision: version,
    author: 'Auteur',
  })
  expect((await post(guest, { action: 'restore', id, revision, version })).status()).toBe(403)
  await update(owner, { action: 'restore', version })
  expect((await request(guest, open)).plan.name).toBe(plan.name)
  expect((await request(owner, { action: 'history', id }))[0].author).toBe('Éclaireur')
  await update(owner, { ...grant, role: 'remove' })
  expect((await post(guest, open)).status()).toBe(404)
  await update(owner, { action: 'delete' })
  expect((await request(owner, { action: 'list' })).trash).toContainEqual(
    expect.objectContaining({ id }),
  )
  expect((await post(guest, { action: 'recover', id, revision })).status()).toBe(404)
  await update(owner, { action: 'recover' })
  expect((await request(owner, open)).restricted).toBe(true)
  expect((await post(guest, open)).status()).toBe(404)
  await update(owner, { action: 'delete' })
  await request(owner, { action: 'purge', id, revision })
  expect((await post(owner, { action: 'recover', id, revision })).status()).toBe(404)
  await other.close()
})
