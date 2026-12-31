import { voyageHull } from '../../../voyage/hull'
import { SetPiece, cream, iron, red } from '../exam/kit'
function crane(p: SetPiece, s: number) {
  const x = s * 28
  for (const k of [-1, 1]) {
    p.box([x + k * 2, 8, -17], [0.68, 16, 0.68], 0xd18c3c)
    p.beam([x + k * 2, 15, -17], [x - k * 2, 2, -17], { radius: 0.21, color: iron })
  }
  p.box([x, 16, -17], [7, 1.3, 4], iron)
  p.box([x, 17.4, -17], [3, 2, 2.7], cream)
  p.beam([x, 17, -17], [x - s * 12, 27, -26], { radius: 0.52, color: 0xc17b35 })
  p.beam([x - s * 12, 27, -26], [x - s * 12, 13, -26], { radius: 0.071, color: iron })
  p.box([x - s * 12, 12, -26], [4, 2, 2.5], red)
}
export function departure() {
  const p = new SetPiece()
  if (typeof document !== 'undefined') {
    const hull = voyageHull()
    hull.rotation.y = 0.57
    hull.position.set(9, -1.1, -61)
    hull.scale.setScalar(0.91)
    p.root.add(hull)
  }
  for (const s of [-1, 1]) {
    crane(p, s)
    p.box([s * 32, -0.7, -8], [27, 1.4, 49], 0x837c76)
    for (let j = 0; j < 7; j++) {
      p.box([s * (24 + j * 2.7), 1, -5], [2.57, 2, 6], j % 2 ? 0x8e473b : 0x38596b)
      p.add('pole', [s * 13, 3.8, 14 - j * 3.4], { size: [0.078, 7.6, 0.078], color: iron })
      p.box([s * 13, 6.2, 14 - j * 3.4], [0.12, 2.6, 1.4], j % 2 ? red : cream)
    }
  }
  p.build(p.root)
  return p.root
}
