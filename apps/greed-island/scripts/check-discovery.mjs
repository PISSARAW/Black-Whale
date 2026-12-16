import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { handler } from '../build/handler.js'

const origin = 'https://greed-island.exploreblackwhale.com'
const server = createServer(handler)
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const host = 'http://127.0.0.1:' + server.address().port
async function read(path, status = 200) {
  const response = await fetch(host + path, { redirect: 'manual' })
  assert.equal(response.status, status, path)
  return response.text()
}
function metadata(html, path) {
  const url = origin + path
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), path)
  const json = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)?.[1] ?? 'null',
  )
  assert.equal(json?.url, url, path)
  return json
}
async function checkPages() {
  const robots = await read('/robots.txt')
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'))
  const xml = await read('/sitemap.xml')
  const paths = Array.from(
    xml.matchAll(/<loc>(.*?)<\/loc>/g),
    (match) => new URL(match[1]).pathname,
  )
  assert.equal(paths.length, new Set(paths).size)
  for (const route of ['/duo', '/lieux', '/personnages', '/bestiaire']) {
    assert.ok(paths.includes(route), route)
    metadata(await read(route), route)
  }
  metadata(await read('/lieux?lieu=antokiba'), '/lieux')
  metadata(await read('/personnages?nom=biscuit'), '/personnages')
  const cards = paths.filter((path) => path.startsWith('/cards/'))
  assert.equal(cards.length, 184)
  const list = await read('/cards')
  const index = metadata(list, '/cards')
  assert.equal(index.mainEntity.itemListElement.length, cards.length)
  const guide = await read('/llms.txt')
  const home = await read('/')
  assert.equal(metadata(home, '/')['@type'], 'VideoGame')
  assert.match(home, /href="\.?\/cards"/)
  metadata(await read('/guide'), '/guide')
  const titles = new Set()
  let material = 0
  for (const path of cards) {
    assert.ok(list.includes('href="' + path + '"'), path)
    assert.ok(guide.includes('(' + origin + path + ')'), path)
    const html = await read(path)
    const json = metadata(html, path)
    assert.equal(json.mainEntity.termCode, path.slice(7))
    assert.ok(json.mainEntity.description, path)
    titles.add(json.name)
    if (html.includes('Obtention vérifiée')) material++
  }
  assert.equal(titles.size, 184)
  assert.equal(material, 144)
  for (const id of ['17', '-003', '99999', '017-extra']) await read('/cards/' + id, 404)
  console.log('184 fiches, 144 parcours, 40 sorts et 4 URL invalides vérifiés.')
}
try {
  await checkPages()
} finally {
  server.close()
}
