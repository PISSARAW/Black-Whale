// From apps/web: node scripts/earth-projections.mjs [local Cesium module] < /tmp/world.json
// Measures projection math on identical inputs, not GPU frame rate.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { Vector3 } from 'three'
const atlas = JSON.parse(readFileSync(0, 'utf8'))
const points = [...atlas.land, ...atlas.regions].flatMap((a) => a.points)
const radians = points.map(([x, y]) => [(x - 0.5) * 2.6, (0.5 - y) * 1.56])
const out = new Vector3()
function measure(project) {
  let sum = 0
  const start = performance.now()
  for (let n = 0; n < 1000; n++) for (const [x, y] of radians) sum += project(x, y)
  return { ms: performance.now() - start, sum }
}
const result = {
  vertices: radians.length,
  three: measure((lon, lat) => out.setFromSphericalCoords(1, Math.PI / 2 - lat, lon).z),
  cesium: null,
}
if (process.argv[2]) {
  const { Cartesian3, Ellipsoid } = await import(pathToFileURL(resolve(process.argv[2])).href)
  const target = new Cartesian3()
  result.cesium = measure(
    (lon, lat) => Cartesian3.fromRadians(lon, lat, 0, Ellipsoid.UNIT_SPHERE, target).x,
  )
  if (Math.abs(result.cesium.sum - result.three.sum) > 1e-5) throw Error('Projection disagreement')
}
process.stdout.write(JSON.stringify(result) + '\n')
