import { Shape, Mesh, MeshLambertMaterial, ExtrudeGeometry } from 'three'
import {
  azian,
  yorbian,
} from '../../../../../../../packages/canon-compiler/src/geography/atlas/mainlands'
import { powers } from '../../../../../../../packages/canon-compiler/src/geography/atlas/powers'
import { type SetPiece, iron } from '../exam/kit'
import { gilt, ink } from '../york/city'
const regions = [yorbian, azian, ...powers]
export function relief(p: SetPiece, id: number) {
  const { points } = regions[id - 1]!
  const outline = new Shape()
  // Restore the pixel aspect of the atlas. The board faces north (+Z).
  points.forEach(([u, v], i) => {
    if (i === 0) outline.moveTo(256 * u, -179 * v)
    else outline.lineTo(256 * u, -179 * v)
  })
  const geometry = new ExtrudeGeometry(outline, { depth: 0.8, bevelEnabled: false })
  geometry.center()
  const { min, max } = geometry.boundingBox!
  const scale = Math.min(3.55 / (max.x - min.x), 2.15 / (max.y - min.y))
  const map = new Mesh(geometry, new MeshLambertMaterial({ color: 0x85d7bd }))
  map.scale.set(scale, scale, 0.17)
  map.position.set(4, 1.98, -26.78)
  p.root.add(map)
  p.box([4, 1.98, -27], [4.4, 2.81, 0.24], ink)
  for (const s of [-1, 1]) {
    p.box([4 + s * 1.76, 1.63, -27.18], [0.14, 3.26, 0.14], iron)
    p.box([4, 1.98 + s * 1.35, -26.86], [4.46, 0.08, 0.07], gilt)
    p.box([4 + s * 2.18, 1.98, -26.86], [0.08, 2.73, 0.07], gilt)
  }
  p.block([4, -27], [2.4, 0.51])
}
