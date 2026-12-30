import { paint } from '../../community/scene/art'
import { colors, initial, signature, type Exhibitor, type Work } from './catalog'
import type { Locale } from '$lib/i18n/config'
type Ink = CanvasRenderingContext2D
const tau = Math.PI * 2
function seed(key: number) {
  let state = (key % 2147483646) + 1
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}
function circle(c: Ink, [x, y]: [number, number], r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
}
function stars(c: Ink, random: () => number) {
  for (let i = 0; i < 165; i++) {
    const x = random() * 800,
      y = random() * 500
    const r = random() ** 5 * 3 + 0.4
    c.globalAlpha = 0.35 + random() * 0.6
    c.fillRect(x - r, y - 0.8, r * 2, 1.6)
    c.fillRect(x - 0.8, y - r, 1.6, r * 2)
  }
  c.globalAlpha = 1
}
function mountains(c: Ink, random: () => number, ink: string) {
  for (let j = 0; j < 4; j++) {
    c.fillStyle = ink
    c.globalAlpha = 0.22 + j * 0.19
    c.beginPath()
    c.moveTo(0, 840)
    let h = 0
    for (let x = 0; x <= 820; x += 5) {
      h = h * 0.91 + (random() - 0.5) * 25
      const y = 520 + j * 43 - 135 * Math.abs(Math.cos(x / 194 + j * 1.83)) + h
      c.lineTo(x, y)
    }
    c.lineTo(800, 840)
    c.fill()
  }
  c.globalAlpha = 1
}
function tide(c: Ink, random: () => number, palette: string[]) {
  const [dark, mid, light] = palette
  c.fillStyle = mid
  c.fillRect(0, 652, 800, 208)
  for (let i = 0; i < 600; i++) {
    const y = random() * 200
    c.fillStyle = i % 4 ? dark : light
    c.globalAlpha = 0.15 + random() * 0.32
    c.fillRect(random() * 800, 652 + y, random() * 100, 1 + random() * 3)
  }
  c.globalAlpha = 1
  c.fillStyle = light
  for (let k = 0; k < 34; k++) {
    const w = 30 + random() * 128
    c.fillRect(400 - w / 2 + random() * 35 - 17, 654 + k * 5, w, random() * 3 + 1)
  }
  c.fillStyle = dark
  c.beginPath()
  c.moveTo(0, 770)
  c.quadraticCurveTo(170, 710, 440, 815)
  c.quadraticCurveTo(635, 732, 800, 730)
  c.lineTo(800, 1060)
  c.lineTo(0, 1060)
  c.fill()
}
function rays(c: Ink, tint: string) {
  c.save()
  c.translate(400, 370)
  c.strokeStyle = tint
  for (const radius of [197, 204, 240, 243, 272, 335]) {
    c.lineWidth = radius === 204 ? 3 : 1.1
    circle(c, [0, 0], radius)
    c.stroke()
  }
  for (let i = 0; i < 120; i++) {
    c.rotate(tau / 120)
    c.beginPath()
    c.moveTo(0, 207)
    c.lineTo(0, i % 5 ? 234 : 333)
    c.stroke()
  }
  c.restore()
}
function lettering(c: Ink, text: string, [y, size]: [number, number]) {
  c.font = '500 ' + size + 'px Georgia, serif'
  c.textAlign = 'center'
  c.fillText(text, 400, y, 704)
}
function caption(person: Exhibitor | undefined, locale: Locale) {
  if (!person) return 'B L A C K   W H A L E   •   0 1'
  if (person.caption) return person.caption
  const noun =
    locale === 'fr'
      ? person.count === 1
        ? 'THÉORIE'
        : 'THÉORIES'
      : person.count === 1
        ? 'THEORY'
        : 'THEORIES'
  return person.platform.toUpperCase() + '   /   ' + person.count + ' ' + noun
}
function seascape(c: Ink, key: number, palette: string[]) {
  const [dark, , gold] = palette
  c.save()
  if (key % 2) {
    c.translate(800, 0)
    c.scale(-1, 1)
  }
  c.fillStyle = dark
  c.strokeStyle = gold
  c.lineWidth = 3
  const silhouette = (path: string) => c.fill(new Path2D(path))
  if (key % 3 === 0) {
    silhouette(
      'M0 706 L94 663 148 690 183 666 311 738 389 818 H0Z M94 695 L116 443 H164 L186 710 Z M102 444 V429 H178 V444 Z M110 415 V366 L140 332 170 366 V415 Z',
    )
    c.fillStyle = gold
    c.fillRect(117, 372, 45, 34)
    silhouette('M165 374 L780 117 780 165 165 393 Z')
  } else if (key % 3 === 1) {
    silhouette(
      'M95 664 H322 L264 699 H135 Z M193 654 V438 L98 654 Z M210 655 V477 Q280 553 308 655 Z',
    )
    c.stroke(new Path2D('M202 657 V433 L237 452 202 456'))
  } else {
    for (let i = 0; i < 16; i++) {
      const x = i * 27 - 36,
        y = 755 + Math.cos(i * 0.46) * 35,
        h = 94 + Math.cos(i * 0.133) * 79
      for (let j = 0; j < 4; j++) {
        const t = y - h + j * h * 0.23
        c.beginPath()
        c.moveTo(x, t)
        c.lineTo(x - 25 - j * 4, t + h * 0.49)
        c.lineTo(x + 25 + j * 4, t + h * 0.49)
        c.fill()
      }
    }
  }
  c.strokeStyle = gold
  c.lineWidth = 5
  for (let i = 0; i < 3; i++) {
    const x = 526 + 53 * i,
      y = 512 + Math.cos(i * 1.6) * 46
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + 19, y - 2, x + 27, y + 17)
    c.quadraticCurveTo(x + 39, y - 4, x + 57, y - 4)
    c.stroke()
  }
  c.restore()
}
export function print(person: Exhibitor | undefined, locale: Locale, ordinal: number) {
  const slug = person?.slug ?? 'black-whale-' + ordinal
  const palette = colors(slug)
  const [dark, mid, light] = palette
  const random = seed(signature(slug))
  return paint(800, 1060, (c) => {
    const sky = c.createLinearGradient(0, 80, 0, 758)
    sky.addColorStop(0, dark)
    sky.addColorStop(0.63, mid)
    sky.addColorStop(1, light)
    c.fillStyle = sky
    c.fillRect(0, 0, 800, 1060)
    c.fillStyle = light
    stars(c, random)
    rays(c, light + '95')
    circle(c, [400, 370], 184)
    c.fill()
    mountains(c, random, dark)
    tide(c, random, palette)
    seascape(c, signature(slug) >>> 8, palette)
    c.fillStyle = dark
    lettering(c, person ? initial(person.author) : '✦', [447, 237])
    c.fillStyle = light
    lettering(c, person?.author ?? 'Black Whale', [905, 78])
    c.font = '500 26px system-ui'
    c.fillText(caption(person, locale), 400, 981, 690)
    c.strokeStyle = light
    c.lineWidth = 2
    c.strokeRect(17, 17, 766, 1026)
    for (const x of [19, 781])
      for (const y of [19, 1041]) {
        circle(c, [x, y], 10)
        c.fill()
      }
  })
}

function marble(c: Ink) {
  const random = seed(673)
  for (let iy = 0; iy < 28; iy++)
    for (let ix = 0; ix < 20; ix++) {
      const x = ix * 100,
        y = iy * 100
      c.fillStyle = (ix + iy) % 2 ? '#60636b' : '#343e50'
      c.fillRect(x, y, 100, 100)
      c.strokeStyle = '#e7d0ac72'
      c.lineWidth = 1.2
      c.strokeRect(x, y, 100, 100)
    }
  c.strokeStyle = '#d2ccc421'
  c.lineWidth = 0.85
  for (let j = 0; j < 1200; j++) {
    let x = random() * 2100,
      y = random() * 2800
    c.beginPath()
    c.moveTo(x, y)
    for (let i = 0; i < 18; i++) {
      x += random() * 14 - 13
      y += random() * 17 - 4
      c.lineTo(x, y)
    }
    c.stroke()
  }
}
function runner(c: Ink) {
  const velvet = c.createLinearGradient(665, 0, 1335, 0)
  velvet.addColorStop(0, '#581931')
  velvet.addColorStop(0.18, '#8e2840')
  velvet.addColorStop(0.5, '#ad3b49')
  velvet.addColorStop(0.82, '#8e2840')
  velvet.addColorStop(1, '#581931')
  c.fillStyle = velvet
  c.fillRect(670, 0, 660, 2800)
  c.fillStyle = '#edc48b'
  for (const x of [676, 685, 724, 729, 744, 1254, 1269, 1274, 1310, 1321]) c.fillRect(x, 0, 3, 2800)
  for (let y = 0; y < 2800; y += 38)
    for (const x of [706, 1294]) {
      c.save()
      c.translate(x, y)
      c.rotate(Math.PI / 4)
      c.strokeStyle = '#e2b075'
      c.lineWidth = 2
      c.strokeRect(-10, -10, 20, 20)
      c.fillRect(-3, -3, 6, 6)
      c.restore()
    }
  for (let y = 240; y < 2800; y += 460) {
    c.save()
    c.translate(1000, y)
    c.strokeStyle = '#ffe2a242'
    c.lineWidth = 2
    for (let i = 0; i < 16; i++) {
      c.rotate(tau / 16)
      c.beginPath()
      c.moveTo(-26, 85)
      c.lineTo(0, i % 4 ? 153 : 195)
      c.lineTo(26, 85)
      c.stroke()
    }
    for (const r of [78, 84, 164, 168, 216]) {
      circle(c, [0, 0], r)
      c.stroke()
    }
    c.restore()
  }
}
export function stone() {
  return paint(2000, 2800, (c) => {
    marble(c)
    runner(c)
    const random = seed(24)
    for (let i = 0; i < 80000; i++) {
      c.fillStyle = i % 2 ? '#ffdab114' : '#1509261f'
      c.fillRect(random() * 2000, random() * 2800, 1.8, 1.5)
    }
    for (const x of [0, 2000])
      for (const y of [360, 960, 1620, 2280]) {
        const g = c.createRadialGradient(x, y, 0, x, y, 850)
        g.addColorStop(0, '#ffb355aa')
        g.addColorStop(0.56, '#ffa94e20')
        g.addColorStop(1, '#ffc46000')
        c.fillStyle = g
        c.fillRect(x - 850, y - 850, 1700, 1700)
      }
  })
}

function lines(c: Ink, text: string) {
  const rows: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const candidate = line ? line + ' ' + word : word
    if (line && c.measureText(candidate).width > 665) {
      rows.push(line)
      line = word
    } else line = candidate
  }
  return [...rows, line]
}

export function projection(person: Exhibitor, work: Work, locale: Locale) {
  const [dark, mid, light] = colors(person.slug)
  const random = seed(signature(work.edition))
  return paint(800, 1060, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 1030)
    sky.addColorStop(0, dark)
    sky.addColorStop(0.8, mid)
    sky.addColorStop(1, dark)
    c.fillStyle = sky
    c.fillRect(0, 0, 800, 1060)
    c.fillStyle = light
    stars(c, random)
    c.save()
    c.translate(0, 240)
    mountains(c, random, dark)
    c.restore()
    c.fillStyle = dark + 'dd'
    c.fillRect(30, 218, 740, 490)
    c.strokeStyle = light
    c.lineWidth = 2
    c.strokeRect(17, 17, 766, 1026)
    c.strokeRect(30, 218, 740, 490)
    c.fillStyle = light
    lettering(c, person.author, [152, 55])
    c.font = '500 27px system-ui'
    c.fillText(work.topic[locale].toUpperCase(), 400, 294, 665)
    c.font = '58px Georgia'
    const rows = lines(c, work.title[locale])
    const spacing = Math.min(68, 310 / rows.length)
    rows.forEach((text, i) =>
      lettering(c, text, [491 + (i - (rows.length - 1) / 2) * spacing, spacing * 0.85]),
    )
    c.fillText('✦', 400, 805)
    lettering(
      c,
      person.platform + '   •   ' + (work.chapterLabel ?? 'Ch. ' + work.changed),
      [965, 35],
    )
  })
}
