import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { grandInteriorStops } from './grand-interior-stops.mjs'
import { compareAtlasGeometry } from './atlas-geometry.mjs'
import { auditReferenceCoverage } from './atlas-coverage.mjs'
import { Box3, Line, Mesh, Scene, Vector3 } from 'three'
import { createServer } from 'vite'

// The playable district uses different buildings and terrain from the display model.
const districtReplacementPieces = {
  12: 602,
  18: 113,
  20: 148,
  21: 163,
  22: 222,
  23: 278,
  24: 305,
  48: 39,
}

function placeModule(name) {
  const path = `../src/lib/three/atlasPlaces/${name}.ts`
  if (existsSync(new URL(path, import.meta.url))) return path.slice(2)
  return `@black-whale/island-kit/three/atlasPlaces/${name}`
}

const server = await createServer({
  configFile: false,
  resolve: { alias: { $lib: fileURLToPath(new URL('../src/lib', import.meta.url)) } },
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
})
// Only the label textures require a canvas. Geometry and routing use the
// actual scene builders and movement functions.
const drawing = {
  fillRect() {},
  strokeRect() {},
  fillText() {},
  beginPath() {},
  closePath() {},
  moveTo() {},
  lineTo() {},
  stroke() {},
  fill() {},
  save() {},
  restore() {},
  translate() {},
  rotate() {},
}
globalThis.document = { createElement: () => ({ getContext: () => drawing }) }
globalThis.window = { matchMedia: () => ({ matches: true }) }

try {
  const { atlasDistricts, districtPoint } = await server.ssrLoadModule(
    '@black-whale/island-kit/atlasDistricts',
  )
  const { atlasDistrictSources } = await server.ssrLoadModule(
    '/src/lib/three/atlasDistrictSources.ts',
  )
  const { buildings } = await server.ssrLoadModule('@black-whale/island-kit/settlementLayout')
  const { buildingPassage, worldSites } = await server.ssrLoadModule(
    '@black-whale/island-kit/worldPassages',
  )
  const { shelterSites } = await server.ssrLoadModule('/src/lib/terrainModels.ts')
  const { localLandmarks } = await server.ssrLoadModule('@black-whale/island-kit/localLandmarks')
  const { sectorEntries } = await server.ssrLoadModule('/src/lib/sectorAtlas.ts')
  const { startExpedition } = await server.ssrLoadModule('/src/lib/island.ts')
  const { routeTo, walkable, stepToward, movementTick } =
    await server.ssrLoadModule('/src/lib/terrain.ts')
  const { roomAt } = await server.ssrLoadModule('/src/lib/worldBuildings.ts')
  const { atlasRoomEntries } = await server.ssrLoadModule('@black-whale/island-kit/atlasRoomLayout')
  const { shopFixtures } = await server.ssrLoadModule('@black-whale/island-kit/shopInteriors')
  const { offset } = await server.ssrLoadModule('@black-whale/island-kit/placeLayout')
  const { caveRoom, grottoLookout } = await server.ssrLoadModule(
    '@black-whale/island-kit/relativeTerrain',
  )
  const { worldPoint } = await server.ssrLoadModule('/src/lib/three/terrainSurface.ts')
  const { makeLandmarks } = await server.ssrLoadModule('/src/lib/three/landmarks.ts')
  const { addTerrainArchitecture } = await server.ssrLoadModule(
    '/src/lib/three/terrainArchitecture.ts',
  )

  const scene = new Scene()
  makeLandmarks(scene)
  addTerrainArchitecture(scene)
  scene.updateMatrixWorld(true)
  const models = new Map()
  const completeDistricts = new Map()
  const roots = new Map()
  scene.traverse((node) => {
    const district = node.userData.completeAtlasDistrict
    if (district) completeDistricts.set(district, node)
    const entries = node.userData.atlasEntries
    if (!entries) return
    let hasGeometry = false
    node.traverse((child) => {
      if (
        (child instanceof Mesh || child instanceof Line) &&
        child.geometry.attributes.position?.count
      )
        hasGeometry = true
    })
    assert(hasGeometry, `Missing visible geometry for ${entries.join(', ')}`)
    const box = new Box3().setFromObject(node)
    assert(!box.isEmpty(), `Empty bounds for ${entries.join(', ')}`)
    for (const id of entries) {
      if (!models.has(id)) models.set(id, [])
      models.get(id).push(box)
      if (!roots.has(id)) roots.set(id, [])
      roots.get(id).push(node)
    }
  })

  const errors = []
  function check(id, point, label) {
    const start = startExpedition().position
    const gate = id === '85' || id === '87'
    if (gate) assert.equal(walkable(point, false), false, label)
    const path = routeTo(start, point, gate)
    if (!path) errors.push(`${id} ${label}: aucun trajet`)
    let at = start
    for (const waypoint of path ?? []) {
      while (at !== waypoint) {
        const next = stepToward(at, waypoint, movementTick)
        if (!walkable(next, gate)) {
          errors.push(`${id} ${label}: trajet bloqué`)
          break
        }
        at = next
      }
    }
    const here = worldPoint(point)
    const gap = Math.min(
      ...(models.get(id) ?? []).map((box) => {
        const closest = box.clampPoint(here, new Vector3())
        return Math.hypot(closest.x - here.x, closest.z - here.z)
      }),
    )
    if (gap > 8) errors.push(`${id} ${label}: maquette absente ou distante (${gap.toFixed(1)})`)
    return gap.toFixed(1)
  }

  for (const [id, point] of worldSites) {
    const name = sectorEntries[id]?.name ?? id
    if (atlasRoomEntries.has(id) && !shopFixtures(id) && id !== '54' && id !== '64') {
      assert.equal(roomAt(point)?.entry, id, name)
    }
    console.log(`${id.padStart(8)}  ${check(id, point, name).padStart(4)}  ${name}`)
  }
  assert.equal(
    roots.get('42')?.filter(({ name }) => name.startsWith('Abri conique ')).length,
    shelterSites.length,
  )
  for (const [index, site] of shelterSites.entries()) {
    check('42', site.approach, `Abri conique ${index + 1}`)
  }
  for (const halt of localLandmarks.filter(({ entry }) => entry === '44')) {
    check('44', halt.point, halt.label)
  }
  const { center: lookout, stair } = grottoLookout
  const lookoutFoot = offset(lookout, stair.start - 0.1, stair.z)
  const lookoutLanding = offset(lookout, 0.47, stair.z)
  assert(routeTo(worldSites.get('68'), lookoutFoot, false), 'Pied du belvédère inaccessible')
  assert.deepEqual(routeTo(lookoutFoot, lookoutLanding, false), [lookoutLanding])
  assert(routeTo(lookoutLanding, lookout, false), 'Galerie du belvédère inaccessible')
  assert(worldPoint(lookout).y - worldPoint(lookoutFoot).y > 1.4)
  assert.equal(roomAt(lookout)?.name, 'Belvédère de Soufrabi')
  assert(routeTo(caveRoom, offset(caveRoom, 0.18, -1.32), false), 'Coupe de la grotte inaccessible')
  assert.equal(roomAt(caveRoom)?.entry, '95')
  for (const [id, depth] of [
    ['32', 2.85],
    ['34', 1.6],
    ['50', 1.6],
    ['67', 0.6],
  ]) {
    const threshold = worldSites.get(id)
    const inside = offset(threshold, 0, -depth)
    assert.equal(roomAt(inside)?.entry, id)
    assert.deepEqual(routeTo(threshold, inside, false), [inside])
  }
  for (const [id, stops] of Object.entries(grandInteriorStops)) {
    const site = buildings.find((building) => buildingPassage(building)?.entry === id)
    let from = worldSites.get(id)
    for (const [x, z, name] of stops) {
      const point = offset(site.center, x, z)
      assert.equal(roomAt(point)?.name, name)
      assert(routeTo(from, point, id === '85'), `${name} inaccessible à pied en ${x}, ${z}`)
      from = point
    }
  }
  for (const [id, sourceFile, presentationPieces] of [
    ['34', 'caveau-riquewihr', 1],
    ['35', 'wig-and-pen', 1],
    ['36', 'amandine', 1],
    ['57', 'casino-dorias', 0],
    ['64', 'bar-bopobo', 1],
    ['67', 'phare-razor', 3],
    ['68', 'grotte-dieu-mer', 6],
    ['95', 'grotte-dieu-mer', 6],
    ['85', 'chateau-limeiro', 3],
  ]) {
    const { build } = await server.ssrLoadModule(placeModule(sourceFile))
    const comparison = compareAtlasGeometry(build(), roots.get(id) ?? [])
    assert.equal(
      comparison.referencePieces - comparison.matchedPieces,
      presentationPieces,
      `Pièces absentes de la scène pour ${id}`,
    )
    if (sourceFile === 'grotte-dieu-mer') {
      assert.deepEqual(comparison.unmatched.map(({ geometry }) => geometry).sort(), [
        'BoxGeometry',
        'BoxGeometry',
        'BoxGeometry',
        'ExtrudeGeometry',
        'ShapeGeometry',
        'ShapeGeometry',
      ])
    }
  }
  function pieces(model) {
    let count = 0
    model.traverse((part) => {
      if (part instanceof Mesh) count += part.isInstancedMesh ? part.count : 1
    })
    return count
  }

  for (const district of atlasDistricts) {
    const { entry, stops } = district
    const model = completeDistricts.get(entry)
    assert(model, `${entry}: quartier complet absent`)
    const source = atlasDistrictSources[entry](true)
    assert.equal(pieces(model), pieces(source), `${entry}: pièces jouables manquantes`)
    const comparison = compareAtlasGeometry(source, [model])
    assert.deepEqual(comparison.unmatched, [], `${entry}: géométrie jouable incomplète`)
    assert.equal(
      pieces(atlasDistrictSources[entry]()) - pieces(model),
      districtReplacementPieces[entry],
      `${entry}: écart entre la maquette et le quartier jouable`,
    )
    let from = worldSites.get(entry)
    for (const stop of stops) {
      const point = districtPoint(district, stop)
      if (!routeTo(from, point, false)) errors.push(`${entry}: quartier inaccessible en ${stop}`)
      from = point
    }
  }
  for (const name of ['Halle haute', 'Halle aux arcades', 'Tourelle de guet']) {
    assert(scene.getObjectByName(name)?.visible, `Antokiba: bâtiment jouable absent (${name})`)
  }

  const catalog = JSON.parse(
    await readFile(new URL('../src/lib/assets/sector-models.json', import.meta.url), 'utf8'),
  )
  const report = []
  for (const [id] of worldSites) {
    const source = catalog[id]
    const name = sectorEntries[id]?.name ?? id
    if (!source) {
      const expected = new Map([
        ['repere-s', 4],
        ['repere-e', 2],
      ]).get(id)
      const sceneModels = roots.get(id) ?? []
      assert(expected, `${id}: maquette source absente`)
      assert.equal(
        sceneModels.reduce((count, model) => count + pieces(model), 0),
        expected,
      )
      report.push({ id, name, source: null, statut: 'repère cartographique', pieces: expected })
      continue
    }
    const { build } = await server.ssrLoadModule(placeModule(source))
    const sceneModels = roots.get(id)
    assert(sceneModels?.length, `${id}: maquette jouable absente`)
    const comparison = compareAtlasGeometry(build(), sceneModels)
    const coverage = auditReferenceCoverage(source, comparison, scene)
    report.push({ id, name, source, ...comparison, ...coverage })
    console.log(`${id}  ${comparison.matchedPieces}/${comparison.referencePieces}  ${name}`)
  }
  if (process.env.GREED_ATLAS_INVENTORY) {
    await writeFile(
      process.env.GREED_ATLAS_INVENTORY,
      JSON.stringify(
        {
          description:
            'Inventaire de la scène jouable. Chaque signature source est comptée une seule fois par objet installé. Les adaptations et les surfaces reprises par le monde principal sont indiquées à part.',
          sites: report,
        },
        null,
        2,
      ),
    )
  }
  assert.deepEqual(errors, [])
  console.log(`Vérification terminée pour les ${worldSites.size} destinations du monde principal.`)
} finally {
  await server.close()
}
