import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'

const folder = await mkdtemp(join(tmpdir(), 'greed-duo-'))
const previousDirectory = process.env.GREED_ISLAND_DUO_DATA
process.env.GREED_ISLAND_DUO_DATA = folder
const server = await createServer({
  cacheDir: join(folder, 'vite'),
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
})
const load = (name) => server.ssrLoadModule(`/src/lib/${name}.ts`)

try {
  const { actOnDuo, addDuoPlayer, advanceDuo, duoView, newDuo } = await load('server/duoGame')
  const { withDuoRoom } = await load('server/duoStorage')
  const { duoStops } = await load('cards/duo')
  const { allocate, storageTime } = await load('cards/book')
  const game = newDuo()
  const now = 100_000
  const gon = addDuoPlayer(game, 'Gon', { entry: 'premier', now })
  const killua = addDuoPlayer(game, 'Killua', { entry: 'second', now })
  const act = (slot, payload, time = now) => actOnDuo(game, slot, { payload, now: time })
  const grant = (player, id) => {
    player.book.serial = game.serial
    const copy = allocate(player.book, id)
    game.serial = player.book.serial
    player.book.free.push(copy)
    return copy
  }

  act(0, { action: 'sync', position: duoStops.masadora })
  assert.equal(duoView(game, 'ROOM', { slot: 0, now }).stop, 'shiso')
  gon.position = { ...duoStops.counter }
  killua.position = { ...duoStops.counter }
  gon.milestone = killua.milestone = 1
  const fork = grant(gon, '21983')
  const fish = grant(killua, '1217')

  act(0, { action: 'offer', card: fork.key })
  const offer = game.offer.id
  act(1, { action: 'reply', card: fish.key, offer })
  assert.match(act(1, { action: 'accept', offer }), /valider/)
  assert.match(act(0, { action: 'accept', offer }), /conclu/)
  assert.match(act(0, { action: 'accept', offer }), /terminée/)
  assert.deepEqual(gon.book.free, [fish])
  assert.deepEqual(killua.book.free, [fork])

  grant(gon, '1006')
  grant(killua, '1003')
  act(0, { action: 'steal' })
  const first = game.attack.id
  assert.match(act(0, { action: 'defend', attack: first, spell: '1003' }), /plus de vol/)
  assert.match(act(1, { action: 'defend', attack: first, spell: '1003' }), /bloqué/)
  assert.deepEqual(killua.book.free, [fork])
  assert.deepEqual(gon.book.free, [fish])

  grant(gon, '1006')
  grant(killua, '1004')
  act(0, { action: 'steal' })
  assert.match(act(1, { action: 'defend', attack: game.attack.id, spell: '1004' }), /renvoyé/)
  assert.equal(killua.book.pending[0].key, fish.key)
  assert.equal(gon.book.free.length, 0)
  assert.match(act(1, { action: 'store', card: fish.key }), /classeur/)
  assert.deepEqual(killua.book.free, [fork, fish])

  grant(gon, '1006')
  act(0, { action: 'steal' })
  const due = game.attack.due
  assert.match(
    act(1, { action: 'defend', attack: game.attack.id, spell: '1003' }, due),
    /plus de vol/,
  )
  assert.equal(gon.book.pending.length, 1)
  assert.equal(killua.book.free.length, 1)
  advanceDuo(game, due + storageTime)
  assert.equal(gon.book.pending.length, 0)
  assert.equal(gon.book.material.length, 1)

  const code = '0000000001'
  await withDuoRoom(code, async (_, save) => save(game))
  await Promise.all(
    ['Gon 2', 'Gon 3'].map((next) =>
      withDuoRoom(code, async (saved, save) => {
        saved.players[0].name = next
        saved.nextEvent++
        await save(saved)
      }),
    ),
  )
  const restored = await withDuoRoom(code, (saved) => saved)
  assert.equal(restored.nextEvent, game.nextEvent + 2)
  assert.equal(restored.players[0].name, 'Gon 3')
  assert.deepEqual(
    restored.players.map(({ key, book }) => ({ key, free: book.free, material: book.material })),
    JSON.parse(
      JSON.stringify(
        game.players.map(({ key, book }) => ({ key, free: book.free, material: book.material })),
      ),
    ),
  )
  console.log(
    'Expédition à deux · déplacement invalide, troc, rejeu, défense, renvoi, échéances et sauvegardes concurrentes vérifiés.',
  )
} finally {
  await server.close()
  if (previousDirectory === undefined) delete process.env.GREED_ISLAND_DUO_DATA
  else process.env.GREED_ISLAND_DUO_DATA = previousDirectory
  await rm(folder, { recursive: true, force: true })
}
