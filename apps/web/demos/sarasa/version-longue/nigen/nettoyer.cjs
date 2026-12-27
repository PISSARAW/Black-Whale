const fs = require('node:fs'),
  path = require('node:path'),
  { PNG } = require('pngjs'),
  { Potrace } = require('potrace'),
  Bitmap = require('potrace/lib/types/Bitmap')
const out = path.resolve(__dirname, '../../../../../../output/sarasa/Nigen/dessins'),
  src = path.resolve(out, '../../Shusei')
fs.mkdirSync(out, { recursive: true })
const wanted = process.argv.slice(2).map(Number)
function trace(...[map, color, noise, width]) {
  const p = new Potrace({ threshold: 128, turdSize: noise, alphaMax: 1.04, optTolerance: 0.42 })
  p._luminanceData = map
  p._imageLoaded = true
  return p
    .getPathTag(color)
    .replace(' stroke="none"', '')
    .replace(/(\d+)\.(\d)\d+/g, '$1.$2')
    .replace('<path ', `<path stroke="${color}" stroke-linejoin="round" stroke-width="${width}" `)
}
function clean(n, source) {
  const {
    data: d,
    width: w,
    height: h,
  } = PNG.sync.read(fs.readFileSync(src + '/dessins/' + n + '.png'))
  const bg = new Bitmap(w, h),
    tone = new Bitmap(w, h),
    ink = new Bitmap(w, h)
  for (let i = 0, j = 0; i < d.length; i += 4, j++) {
    const r = d[i],
      g = d[i + 1],
      b = d[i + 2],
      back = n >= 298 && g - r >= 10 && b - r >= 24
    bg.data[j] = back ? 0 : 255
    tone.data[j] = !back && r < 199 ? 0 : 255
    ink.data[j] = !back && r < 110 ? 0 : 255
  }
  const face = source
    .slice(source.indexOf('<g id="corrections"'), -6)
    .replace('id="corrections"', 'id="jeu"')
    .replaceAll('#faf8f2', '#fff')
    .replaceAll('#f9f7f1', '#fff')
    .replaceAll('#172c3c', '#152534')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><rect id="papier" width="1600" height="900" fill="white"/><g id="decor">${n >= 298 ? trace(bg, '#b4c6cf', 9, 0.12) : ''}</g><g id="valeurs">${trace(tone, '#d0dce1', 14, 0.12)}</g><g id="trait">${trace(ink, '#14283a', n < 251 ? 7 : 3, n < 251 ? 0.32 : 0.72)}</g>${face}</svg>`
}
function hands(n, s) {
  let group = 0
  return s
    .replace('<rect width="800"', '<rect id="papier" width="800"')
    .replaceAll('#faf8f2', '#ffffff')
    .replaceAll('#223343', '#14283a')
    .replaceAll('#bac5c7', '#9baeb9')
    .replaceAll('#e1e7e8', '#f2f6f7')
    .replaceAll('#c5d0d4', '#d6e4e9')
    .replaceAll('stroke-width="2.6"', 'stroke-width="2.25"')
    .replace(
      /<g transform=/g,
      () =>
        '<g id="' +
        ['prise', 'paume-gauche', 'paume-droite', 'pouce-gauche', 'pouce-droit'][group++] +
        '" transform=',
    )
    .replace('<path d="M229 134', '<g id="cassette"><path d="M229 134')
    .replace('<g id="pouce-gauche"', '</g><g id="pouce-gauche"')
    .replace(
      /<circle cx="(\d+)" cy="196" r="16"[^>]+\/>/g,
      (_, x) =>
        `<g transform="translate(${x} 196)" stroke-width="1.25"><circle r="15.5"/>${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${i * 60})" d="M-3 -15 L-2 -10 H2 L3 -15" fill="#c0d0d6"/>`).join('')}</g>`,
    )
    .replace(
      '<rect x="267"',
      `<g id="vis" fill="#eef2f4" stroke-width="1.2">${[
        [233, 135],
        [558, 135],
        [233, 306],
        [558, 306],
        [400, 236],
      ]
        .map(
          ([x, y]) =>
            `<g transform="translate(${x} ${y})"><circle r="4"/><path d="M-2 2L2 -2"/></g>`,
        )
        .join('')}</g><rect x="267"`,
    )
    .replace('M209 211', 'M107 265 Q127 270 138 283 M113 272 Q121 275 125 282 M209 211')
    .replaceAll('M266 207', 'M207 232 Q214 224 224 223 M249 233 Q255 228 266 231 M266 207')
}
for (const shot of JSON.parse(fs.readFileSync(src + '/Reperes.json'))) {
  for (const { image: n } of shot.cles) {
    if (wanted.length && !wanted.includes(n)) continue
    const s = fs.readFileSync(src + '/dessins/' + n + '.svg', 'utf8')
    const result = s.includes('<image') ? clean(n, s) : hands(n, s)
    fs.writeFileSync(out + '/' + n + '.svg', result)
  }
}
