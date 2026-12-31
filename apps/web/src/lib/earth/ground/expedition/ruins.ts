import { type SetPiece, hash, grove, tiles, tau } from '../exam/kit'
const stone = 0x9c9070
// Carve a spanning tree of passages, retaining the walls between all other neighbours.
function passages() {
  const edges = new Set<number>(),
    seen = new Set([4]),
    stack = [4]
  while (stack.length) {
    const cell = stack[stack.length - 1]!,
      x = cell % 9
    const options = [cell - 9, cell + 9]
    if (x > 0) options.push(cell - 1)
    if (x < 8) options.push(cell + 1)
    const next = options.filter((n) => n >= 0 && n < 81 && !seen.has(n))
    if (!next.length) {
      stack.pop()
      continue
    }
    const target = next[Math.floor(hash(cell, seen.size) * next.length)]!
    edges.add(Math.min(cell, target) * 100 + Math.max(cell, target))
    seen.add(target)
    stack.push(target)
  }
  return edges
}
function wall(p: SetPiece, [x, z]: [number, number], across: boolean) {
  const w = across ? 6.6 : 0.6,
    d = across ? 0.6 : 6.6
  p.box([x, 1.64, z], [w, 3.28, d], stone)
  p.block([x, z], [w / 2 + 0.24, d / 2 + 0.24])
  p.box([x, 3.33, z], [w + 0.24, 0.25, d + 0.24], 0x595c42)
  for (let j = 1; j <= 3; j++) p.box([x, j * 0.86, z], [w + 0.04, 0.05, d + 0.04], 0x64594b)
  for (let j = -2; j <= 2; j++) {
    const u = x + (across ? j : 0),
      v = z + (across ? 0 : j)
    p.add('leaf', [u, 3.5, v], { size: [0.62, hash(u, v) * 0.62, 0.65], color: 0x587044 })
  }
}
export function ruins(p: SetPiece) {
  tiles(p, [40, 46], 0xab9f7d)
  grove(p, (x, z) => Math.abs(x) < 35 && Math.abs(z) < 48)
  maze(p)
  monuments(p)
  p.limit = (x, z) => Math.abs(x) < 27 && Math.abs(z) < 46
}
function maze(p: SetPiece) {
  const edges = passages()
  for (let n = 0; n < 81; n++) {
    const x = ((n % 9) - 4) * 6,
      z = (Math.floor(n / 9) - 4) * 6
    if (!edges.has(n * 100 + n + 1)) wall(p, [x + 3, z], false)
    if (!edges.has(n * 100 + n + 9) && n !== 76) wall(p, [x, z + 3], true)
    if (n % 9 === 0) wall(p, [-27, z], false)
    if (n < 9 && n !== 4) wall(p, [x, -27], true)
  }
}
function monuments(p: SetPiece) {
  for (const s of [-1, 1]) {
    for (const z of [-29, 30]) {
      p.add('pole', [s * 4, 5, z], { size: [1.41, 10, 1.41], color: stone })
      p.block([s * 4, z], [1.57, 1.57])
      for (const y of [0.5, 8, 9.5])
        p.add('pole', [s * 4, y, z], { size: [1.69, 0.55, 1.69], color: 0x685f48 })
    }
    p.box([0, 10.43, s * 29.5], [13, 1.79, 4], stone)
  }
  for (const z of [-29.5, 29.5]) {
    for (let i = -5; i <= 5; i++)
      p.add('box', [i, 10.43, z - 2.11], {
        size: [0.62, 0.62, 0.22],
        color: 0x725b37,
        rotation: [0, 0, 0.785],
      })
    p.box([0, 11.55, z], [14.5, 0.51, 4.7], 0x5c6049)
    for (let i = -6; i <= 6; i++)
      p.add('leaf', [i, 11.91, z], { size: [1.3, hash(i, z) * 1.3, 1.8], color: 0x698144 })
  }
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18
    if (Math.sin(a) < -0.75) continue
    const x = Math.cos(a) * 7,
      z = 39 + Math.sin(a) * 5
    p.add('pole', [x, 3.5, z], { size: [0.54, 7, 0.54], color: stone })
    p.add('pole', [x, 7, z], { size: [0.83, 0.54, 0.83], color: 0x625e49 })
    p.block([x, z], [0.76, 0.76])
  }
  p.add('pole', [0, 0.72, 39], { size: [3.1, 1.44, 3.1], color: 0x584e45 })
  p.add('round', [0, 4.41, 39], { size: [3, 3, 3], color: 0x303636 })
  p.block([0, 39], [3.35, 3.35])
}
