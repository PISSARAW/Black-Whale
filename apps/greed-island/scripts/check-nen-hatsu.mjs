import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { startExpedition, places } = await server.ssrLoadModule('/src/lib/island.ts')
  const { castHatsu, characterHatsu } = await server.ssrLoadModule('/src/lib/nenHatsu.ts')
  const { walkable } = await server.ssrLoadModule('/src/lib/terrain.ts')
  const { makeDuel } = await server.ssrLoadModule('/src/lib/duel.ts')
  const expedition = startExpedition()
  const ids = ['biscuit-krueger', 'kurapika', 'melody', 'leorio-paradinight']
  const cards = ['lookout', 'pool', 'shrine'].map((id) => places[id].card)
  const totals = { allowed: 0, blocked: 0, duels: 0 }
  function duelCast(ability, frame, home) {
    const duel = makeDuel(
      () => {},
      () => {},
      { name: 'Test', centre: frame.position, home },
    )
    assert.equal(duel.prepareHatsu(ability, frame), undefined)
    assert.ok(duel.start(frame.position))
    return duel.prepareHatsu(ability, frame)
  }
  function checkSurface(frame, target) {
    const { position, bridgeOpen } = frame
    const clear = Array.from({ length: 49 }, (_, i) => i / 48).every((t) =>
      walkable(
        {
          x: position.x + (target.x - position.x) * t,
          y: position.y + (target.y - position.y) * t,
        },
        bridgeOpen,
      ),
    )
    const ability = characterHatsu('leorio-paradinight')
    const result = castHatsu(ability, { ...expedition, position, bridgeOpen }, frame.yaw)
    assert.equal(!!result.cast, clear)
    if (clear) assert.deepEqual(result.cast.target, target)
    totals[clear ? 'allowed' : 'blocked']++
    if (!walkable(target, bridgeOpen)) return
    const duel = duelCast(ability, frame, target)
    assert.equal(!!duel.cast, clear)
    if (clear) assert.deepEqual(duel.cast.target, target)
  }
  function checkOtherCommands(frame, home) {
    for (const id of ids.slice(0, 3)) {
      const ability = characterHatsu(id)
      const result = duelCast(ability, frame, home)
      assert.ok(result.cast?.combat, id)
      if (ability.kind !== 'seek') assert.deepEqual(result.cast.target, frame.position)
      totals.duels++
    }
  }
  function checkCards(position, bridgeOpen) {
    for (let mask = 0; mask < 8; mask++) {
      const found = cards.filter((_, i) => mask & (1 << i))
      const state = { ...expedition, position, bridgeOpen, found }
      const seek = castHatsu(characterHatsu('kurapika'), state, 0)
      const available = cards.filter((card, i) => (bridgeOpen || i !== 2) && !found.includes(card))
      assert.equal(!!seek.cast, available.length > 0)
      if (seek.cast) assert.ok(available.includes(seek.cast.target.card))
      for (const id of ['biscuit-krueger', 'melody'])
        assert.ok(castHatsu(characterHatsu(id), state, 0).cast)
    }
  }
  for (const bridgeOpen of [false, true])
    for (const { x, y } of Object.values(places)) {
      const position = { x, y }
      if (!walkable(position, bridgeOpen)) continue
      checkCards(position, bridgeOpen)
      for (let i = 0; i < 32; i++) {
        const yaw = (i * Math.PI) / 16
        const target = { x: x + 8 * Math.sin(yaw), y: y + 12 * Math.cos(yaw) }
        const frame = { position, yaw, bridgeOpen }
        checkSurface(frame, target)
        if (walkable(target, bridgeOpen)) checkOtherCommands(frame, target)
      }
    }
  assert.ok(totals.allowed && totals.blocked && totals.duels)
  console.log(totals)
} finally {
  await server.close()
}
