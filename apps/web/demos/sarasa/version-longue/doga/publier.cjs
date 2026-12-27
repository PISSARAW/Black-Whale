const { rows, refs, out, src, titres, inserts } = require('./exposition.cjs'),
  fs = require('fs'),
  z = require('zlib'),
  assert = require('assert')
const images = {},
  cuts = refs.map((s) => ({ ...s, titre: titres[s.plan], pret: inserts.includes(s.plan) }))
assert.equal(rows.length, 2103)
for (const r of rows) {
  assert.equal(r.n, rows.indexOf(r))
  if (!r.done || r.n !== r.source) continue
  const file =
    r.etat === 'clé'
      ? z.gzipSync(fs.readFileSync(src + '/dessins/' + r.n + '.svg'))
      : fs.readFileSync(out + '/dessins/' + r.n + '.gz')
  images[r.n] = file.toString('base64')
}
const data = { fps: 24, cuts, rows }
fs.writeFileSync(out + '/Exposition.json', JSON.stringify(data))
fs.writeFileSync(
  out + '/Doga.html',
  fs
    .readFileSync('lecteur.html', 'utf8')
    .replace('/*DONNEES*/', () => JSON.stringify({ ...data, frames: images })),
)
console.log(Object.keys(images).length, rows.filter((r) => r.done).length)
