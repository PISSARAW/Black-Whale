// Run with the web Vite dev server active. Keep diagnostics out of the tour bundle.
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  await page.route('**/__room-survey', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  )
  await page.goto(new URL('/__room-survey', process.env.TOUR_URL ?? 'http://127.0.0.1:3100').href)
  const { rows, sheet } = await page.evaluate(survey)
  if (errors.length) throw Error(errors.slice(0, 3).join('\n'))
  const csv = [Object.keys(rows[0]), ...rows.map((row) => Object.values(row))]
    .map((values) => values.join(','))
    .join('\n')
  await writeFile(process.argv[2] ?? 'rooms.csv', csv + '\n')
  if (process.argv[3]) await writeFile(process.argv[3], Buffer.from(sheet.split(',')[1], 'base64'))
  const gaps = rows.filter((row) => !row.detail || !row.mapBytes || !row.lowRange || !row.highRange)
  console.log(
    rows.length,
    'spaces, gaps:',
    gaps.map((row) => row.id),
  )
  if (gaps.length) process.exitCode = 1
} finally {
  await browser.close()
}

async function survey() {
  const load = (name) => import('/src/lib/tour/' + name + '.ts')
  const { theShip, spawnPoint, spawnFacing, floorOf } = await load('blueprint')
  const { TierView } = await load('TierView')
  const { InspectionBeam } = await load('roomInspection')
  const { createDeckMaterials } = await load('deckMaterials')
  const { qualityProfile } = await load('quality')
  const { EMPTY_WORLD } = await load('hatsu')
  const { roomActivity } = await load('roomActivity')
  const { roomConditionOf } = await load('roomCondition')
  const { roomSoundProfileOf } = await load('roomSound')
  const { viewsForSpace } = await load('mangaViews')
  const { detailTagRangesOf } = await load('detailTag')
  const three = performance
    .getEntriesByType('resource')
    .find((entry) => new URL(entry.name).pathname.endsWith('/three.js'))
  const T = await import(three?.name ?? '/node_modules/.vite/deps/three.js')
  const ship = theShip()
  const renderer = new T.WebGLRenderer({ preserveDrawingBuffer: true })
  renderer.debug.onShaderError = (...args) => {
    const [gl, p, v, f] = args
    throw Error(
      [gl.getProgramInfoLog(p), gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)]
        .join('\n')
        .slice(0, 800),
    )
  }
  const w = 160,
    h = 96
  renderer.setSize(w, h)
  const sheet = document.createElement('canvas')
  sheet.width = w * 14
  sheet.height = h * Math.ceil(ship.spaces.size / 14)
  const ctx = sheet.getContext('2d')
  const gl = renderer.getContext(),
    pixels = new Uint8Array(w * h * 4)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(73, w / h, 0.04, 1000)
  scene.add(new T.AmbientLight(0xffffff, 1.8))
  const rows = new Map()
  function measure(yaw) {
    camera.rotation.set(-0.1, yaw, 0, 'YXZ')
    renderer.render(scene, camera)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    let min = 765,
      max = 0
    for (let i = 0; i < pixels.length; i += 4) {
      const sum = pixels[i] + pixels[i + 1] + pixels[i + 2]
      min = Math.min(min, sum)
      max = Math.max(max, sum)
    }
    return max - min
  }
  function describeRoom(room, plan, space) {
    const id = room.spaceId
    let tags = 0,
      detail = 0
    room.details?.traverse((o) => {
      tags += detailTagRangesOf(o).length
      if (o.isMesh) detail++
    })
    const mapBytes = room.details?.userData.roomLightBytes ?? 0
    const views = viewsForSpace(id).length
    const condition = roomConditionOf({ space, tier: plan.tier })
    const air = roomSoundProfileOf(space, condition).ventilation
    const score =
      20 *
      [detail, mapBytes, tags, views, plan.structures.some((s) => s.spaceId === id)].filter(Boolean)
        .length
    rows.set(id, {
      id,
      plan: plan.tier.id,
      source: space.provenance,
      lining: Number(room.details?.name === 'compartment-lining'),
      detail,
      mapBytes,
      tags,
      views,
      activity: roomActivity(space),
      airHz: Math.round(air.cutoff),
      vent: Number(!!room.details?.getObjectByName('cabin-vent-cover')),
      score,
    })
  }
  function capture(room, plan, options) {
    const { index, tier } = options
    const id = room.spaceId,
      space = ship.spaces.get(id)
    const group = new T.Group()
    for (const node of [
      room.mesh,
      room.edges,
      room.seams,
      room.patterns,
      room.fittings,
      room.panes,
    ])
      if (node) group.add(node)
    scene.add(group)
    const at = spawnPoint(space, plan.structures)
    camera.position.set(at[0], floorOf(space, plan.tier) + 1.55, at[1])
    const yaw = spawnFacing(space, at)

    const range = measure(yaw) || measure(yaw + Math.PI / 2)
    if (gl.isContextLost()) throw Error('Lost WebGL context in ' + id)
    if (tier === 'low') {
      describeRoom(room, plan, space)
    } else ctx.drawImage(renderer.domElement, (index % 14) * w, Math.floor(index / 14) * h)
    const row = rows.get(id)
    if (row.mapBytes !== (room.details?.userData.roomLightBytes ?? 0))
      throw Error('Profile mismatch in ' + id)
    row[tier + 'Range'] = range
    row[tier + 'Calls'] = renderer.info.render.calls
    scene.remove(group)
  }
  for (const tier of ['low', 'high']) {
    const materials = createDeckMaterials(T, qualityProfile({ tier, coarse: false }))
    const beam = new InspectionBeam([materials.surface, materials.skylit])
    const view = new TierView(T, materials)
    let index = 0
    for (const plan of ship.plans.values()) {
      const built = view.build({ ship, world: EMPTY_WORLD, tierId: plan.tier.id, reveal: false })
      for (const room of built.rooms) {
        beam.step(built, room.spaceId, { enabled: false, calm: true, delta: 0 })
        capture(room, plan, { tier, index })
        index++
      }
      view.dispose(built)
    }
    if (rows.size !== ship.spaces.size || index !== ship.spaces.size) throw Error('Incomplete ship')
  }
  renderer.dispose()
  return { rows: [...rows.values()], sheet: sheet.toDataURL() }
}
