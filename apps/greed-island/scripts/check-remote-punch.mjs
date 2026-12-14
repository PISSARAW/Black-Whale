import assert from 'node:assert/strict'

export async function verifyRemotePunch(load) {
  const { startExpedition } = await load('../island')
  const { characterHatsu } = await load('../nenHatsu')
  const { fistEmergesAt, prepareRemotePunch, trackRemotePunch, recoilDuration } =
    await load('../remotePunch')
  const expedition = startExpedition()
  expedition.position = { x: 155.7, y: 161.7 }
  const cyclops = {
    key: -550,
    id: '527',
    name: 'Géant cyclope',
    wild: true,
    form: 'creature',
    point: { x: 161.8, y: 161.7 },
    size: 1.56,
  }
  const aim = {
    expedition,
    props: [cyclops],
    yaw: Math.PI / 2,
    hatsu: characterHatsu('leorio-paradinight'),
  }
  const { cast } = prepareRemotePunch(aim)
  assert.deepEqual(cast?.target, cyclops.point, 'Le point d’émergence se fixe à la frappe')
  assert.notEqual(cast.target, cyclops.point, 'La cible ne déplace pas le point d’émergence')
  const messages = []
  const impact = trackRemotePunch((message) => messages.push(message))
  const frame = {
    props: [cyclops],
    time: 1,
    book: expedition.book,
    bridgeOpen: expedition.bridgeOpen,
  }
  const first = impact.advance({ ...frame, cast: { ...cast, elapsed: fistEmergesAt } })
  assert.equal(first.recoil, undefined, 'Le poing ne touche pas pendant la transmission')
  const emerged = { ...cast, elapsed: fistEmergesAt + 0.1 }
  assert.equal(impact.advance({ ...frame, cast: emerged }).recoil?.key, cyclops.key)
  const after = impact.advance({ ...frame, cast: { ...emerged }, time: 1.23 })
  assert.ok(
    after.props[0].point.x > cyclops.point.x,
    'Le Cyclope recule dans la direction du poing',
  )
  assert.equal(messages.length, 1, 'Une seule touche par lancement')
  assert.equal(impact.advance({ ...frame, time: 1 + recoilDuration + 0.01 }).recoil, undefined)

  const miss = trackRemotePunch()
  const moving = { ...cyclops, point: { ...cyclops.point, y: cyclops.point.y + 3 } }
  assert.equal(miss.advance({ ...frame, cast: emerged, props: [moving] }).recoil, undefined)
  assert.equal(
    miss.advance({ ...frame, cast: emerged }).recoil,
    undefined,
    'Le poing ne rattrape pas sa cible',
  )
  assert.equal(
    trackRemotePunch().advance({ ...frame, cast: { ...emerged, combat: true } }).recoil,
    undefined,
  )
}
