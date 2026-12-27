const fs = require('fs'),
  path = require('path')
const root = path.resolve(__dirname, '../../../../../../output/sarasa'),
  out = root + '/Doga',
  src = root + '/Nigen'
const refs = JSON.parse(fs.readFileSync(src + '/Reperes.json'))
const titres = Object.fromEntries(
  fs
    .readFileSync('../v2/plans.txt', 'utf8')
    .trim()
    .split('\n')
    .map((l) => l.split('|'))
    .map((a) => ['C' + a[0], a[5]]),
)
const inserts = 'C001 C002 C003 C004 C009A C018 C019 C032A C036 C043 C044A'.split(' ')
const rows = []
for (const s of refs) {
  const done = inserts.includes(s.plan)
  const images = s.cles.map((k) => k.image)
  let source = 0,
    idx = 0
  for (let n = s.entree; n < s.sortie; n++) {
    const key = images.includes(n),
      a = images.filter((i) => i <= n).at(-1),
      b = images.find((i) => i > n) ?? s.sortie
    const fast =
      (n >= 962 && n < 981) ||
      (n >= 998 && n < 1037) ||
      (n >= 1096 && n < 1120) ||
      (n >= 1289 && n < 1303) ||
      (n >= 1313 && n < 1344) ||
      (n >= 1525 && n < 1542) ||
      (n >= 1727 && n < 1761)
    const hold =
      (n >= 2023 && n < 2084) ||
      (b === s.sortie &&
        ![
          'C005',
          'C006A',
          'C006B',
          'C007',
          'C008',
          'C009B',
          'C012A',
          'C017',
          'C021',
          'C022',
          'C023',
          'C026',
          'C033',
          'C035A',
          'C037',
          'C039',
          'C041',
        ].includes(s.plan))
    const step = fast
      ? 1
      : n < 251 || ['C006A', 'C007', 'C017', 'C022', 'C033', 'C037', 'C040'].includes(s.plan)
        ? 3
        : 2
    const fresh = key || (!hold && n - source >= step && b - n >= Math.min(step, 2))
    if (fresh) {
      source = n
      if (!key) idx++
    }
    rows.push({
      n,
      plan: s.plan,
      seq: s.sequence,
      source,
      repere: images.includes(source)
        ? s.cles.find((k) => k.image === source).repere
        : 'D' + String(idx).padStart(3, '0'),
      etat: key ? 'clé' : !fresh ? 'tenue' : done ? 'dessiné' : 'à dessiner',
      done,
      a,
      b,
    })
  }
}
module.exports = { refs, rows, out, src, titres, inserts }
