const { rows, out, src } = require('./exposition.cjs'),
  fs = require('fs'),
  z = require('zlib')
const read = (n) => fs.readFileSync(src + '/dessins/' + n + '.svg', 'utf8')
function values(s, id) {
  return s
    .match(new RegExp('id="' + id + '" transform="([^"]*)"'))[1]
    .match(/-?\d+(?:\.\d+)?/g)
    .map(Number)
}
for (const { n, plan, a, b, etat } of rows) {
  if (!['C018', 'C019', 'C036'].includes(plan) || etat !== 'dessiné') continue
  const A = read(a),
    B = read(b),
    t = (n - a) / (b - a),
    u = t * 0.53 + 0.47 * t * t * (3 - 2 * t),
    arc = Math.sin(t * Math.PI)
  const map = (id) => {
    const v = values(B, id)
    return values(A, id).map((x, i) => +(x + (v[i] - x) * u).toFixed(3))
  }
  const [x, y, angle] = map('prise')
  const [l, h] = map('paume-gauche'),
    [, , , , r, k] = map('paume-droite')
  const opening = a === 1742,
    closing = a === 1096 || a === 1727
  let s = closing ? (l < -75 ? A : B) : opening ? (t < 0.5 ? A : B) : A
  const replace = (id, tr) =>
    (s = s.replace(new RegExp('(id="' + id + '" transform=")[^"]*"'), '$1' + tr + '"'))
  replace(
    'prise',
    `translate(${x} ${y - arc * (b - a) * 0.49}) rotate(${angle}) translate(-400 -225)`,
  )
  for (const name of ['paume', 'pouce']) {
    const lift = name === 'pouce' ? arc * 4 : 0
    replace(
      name + '-gauche',
      `translate(${l} ${h + (closing ? arc * 12 : 0) - lift}) rotate(${closing ? arc * -8 : name === 'pouce' && n < 1111 ? arc * -2 : 0} 180 250)`,
    )
    replace(
      name + '-droite',
      `translate(800 0) scale(-1 1) translate(${r} ${k - (opening ? arc * 10 : 0)}) rotate(${opening ? arc * 9 : r < -90 ? arc * -4 : 0} 180 250)`,
    )
  }
  if ((closing && l < -75) || (opening && t > 0.5)) {
    const bend = closing ? u : 1 - u
    s = s
      .replace(
        'L221 149 Q232 138 241 144 Q251 151 241 166',
        `L${221 + 18 * bend} ${149 + 19 * bend} Q${232 + 18 * bend} ${138 + 19 * bend} ${241 + 18 * bend} ${144 + 19 * bend} Q${251 + 18 * bend} ${151 + 19 * bend} ${241 + 18 * bend} ${166 + 19 * bend}`,
      )
      .replace('M228 149L237 155 226 168 217 162Z', '')
  }
  if (/undefined|NaN/.test(s)) throw Error(n)
  fs.writeFileSync(out + '/dessins/' + n + '.gz', z.gzipSync(s))
}
