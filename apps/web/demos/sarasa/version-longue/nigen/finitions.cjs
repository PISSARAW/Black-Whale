const fs = require('node:fs'),
  path = require('node:path')
const out = path.resolve(__dirname, '../../../../../../output/sarasa/Nigen/dessins'),
  src = path.resolve(out, '../../Shusei/dessins')
function raccord(n, s) {
  const wheel = {
    1525: [211, 165, 61, 68, 106, 115],
    1534: [207, 186, 74, 79, 122, 128],
    1541: [205, 201, 77, 79, 126, 129],
  }[n]
  const parts = []
  if (wheel) {
    const [x, y, a, b, r, t] = wheel
    parts.push(
      `<g id="roue" transform="translate(${x} ${y})" fill="none" stroke="#1b3444" stroke-linecap="round"><path stroke-width="1.25" d="M${-0.42 * r} ${-0.907 * t} A${r} ${t} 0 1 0 ${0.64 * r} ${-0.768 * t}"/>${[0, 4].map((t) => `<path stroke-width="${t ? 0.7 : 1.35}" d="M${0.255 * (a + t)} ${-0.967 * (b + t)} A${a + t} ${b + t} 0 1 0 ${0.56 * (a + t)} ${-0.8285 * (b + t)}"/>`).join('')}<path d="M-5 -2L-2 -5H3L6 -1L4 4L-2 5Z" fill="#d2dee2" stroke-width="1.2"/><circle r="2" fill="#14283a"/><path d="M -14 5 Q-11 19 5 15" stroke-width="1.3"/></g>`,
    )
  }
  if (n === 1337)
    parts.push(
      '<path d="M98 191l1 5m7-5v5m8-5l-1 5M96 204q4-6 10-3m311-14 3 4m3-5 2 4m-12-3 3 5" stroke="#14283a" stroke-width="1.1" fill="none"/>',
    )
  if (s.includes('<g id="jeu">') && s.includes('<clipPath')) {
    const data = JSON.parse(fs.readFileSync(src + '/' + n + '.json'))
    for (const role of ['K', 'P', 'S']) {
      if (!s.includes('id="e' + n + role + '0"')) continue
      const f = data[role].parts,
        [x, y] = f['face-eye-left'],
        [u, v] = f['face-eye-right'],
        d = Math.hypot(u - x, v - y)
      if (d < 70) continue
      const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI
      let line = role === 'P' ? 'M-6 20 Q-7 32 -11 35 L-2 39 M1 39L6 37' : 'M-3 27 L-5 31 L0 33'
      if (role === 'P')
        line +=
          ' M-76 -39 Q-57 -44 -30 -35L-25 -31Q-55 -38 -76 -39Z M23 -31 Q49 -44 74 -37Q52 -39 23 -31Z'
      parts.push(
        `<g transform="scale(.325) translate(${(x + u) / 2} ${(y + v) / 2}) rotate(${angle}) scale(${d / 100})"><path d="${line}" stroke="#273d4c" stroke-width="1.8" stroke-linecap="round" fill="${role === 'P' ? '#273d4c' : 'none'}"/><path d="M-71 21l8 3 M64 24l7-3" stroke="#849ba6" fill="none" stroke-width="1.35"/></g>`,
      )
    }
  }
  if (!parts.length) return s
  return s
    .replace(/<g id="finitions"[\s\S]*<\/svg>$/, '</svg>')
    .replace(
      '</svg>',
      `<g id="finitions" transform="scale(3.076923077)">${parts.join('')}</g></svg>`,
    )
}
for (const file of fs.readdirSync(out).filter((f) => f.endsWith('.svg'))) {
  const p = out + '/' + file,
    s = fs.readFileSync(p, 'utf8'),
    result = raccord(parseInt(file), s)
  if (s !== result) fs.writeFileSync(p, result)
}
