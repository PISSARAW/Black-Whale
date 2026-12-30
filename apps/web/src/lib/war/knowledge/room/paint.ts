import * as T from 'three'

type Brush = CanvasRenderingContext2D
export function texture(draw: (ctx: Brush) => void, aspect = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = Math.round(1024 / aspect)
  const ctx = canvas.getContext('2d')!
  draw(ctx)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function line(ctx: Brush, points: number[][], fill: string) {
  ctx.beginPath()
  points.forEach(([x, y]) => ctx.lineTo(x, y))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}
export function panel(ink: string) {
  return texture((ctx) => {
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 5; i++) {
      const x = i * 204.8
      ctx.fillStyle = '#594837'
      ctx.fillRect(x, 0, 3, 1024)
      ctx.fillStyle = '#b59561'
      ctx.fillRect(x + 4, 0, 10, 1024)
      ctx.strokeStyle = '#c19e68'
      ctx.lineWidth = 3
      ctx.strokeRect(x + 24, 22, 166, 978)
      for (let j = 0; j < 7; j++) {
        const y = 86 + j * 141
        const u = x + 107
        line(
          ctx,
          [
            [u, y - 43],
            [u + 18, y - 14],
            [u, y + 16],
            [u - 18, y - 14],
          ],
          '#fbe5a7',
        )
        for (const dir of [-1, 1]) {
          line(
            ctx,
            [
              [u, y + 28],
              [u + dir * 37, y + 12],
              [u + dir * 69, y - 17],
              [u + dir * 62, y + 16],
              [u + dir * 31, y + 23],
            ],
            '#d6ad68',
          )
        }
      }
    }
  })
}
export function parquet(stone: boolean) {
  const h = stone ? 128 : 32
  const w = stone ? 128 : 256
  return texture((ctx) => {
    let seed = 812
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    ctx.fillStyle = stone ? '#302e2e' : '#433022'
    ctx.fillRect(0, 0, 1024, 512)
    for (let y = 0; y < 512; y += h) {
      for (let x = stone ? 0 : -((y / 32) % 3) * 85; x < 1024; x += w) {
        ctx.fillStyle = stone
          ? 'hsl(200 11% ' + (36 + rnd() * 5) + '%)'
          : 'hsl(' + (26 + rnd() * 4) + ' 40% ' + (40 + rnd() * 9) + '%)'
        ctx.fillRect(x + 1, y + 1, w - 2, h - 2)
        if (!stone)
          for (let k = 0; k < 38; k++) {
            ctx.fillStyle = rnd() > 0.48 ? '#3a150e1c' : '#f3d9b011'
            ctx.fillRect(x + rnd() * w * 0.38, y + rnd() * h, rnd() * w * 0.62, 1.15)
          }
      }
    }
  }, 2)
}
function fringe(ctx: Brush, gold: string) {
  ctx.strokeStyle = '#deb982'
  ctx.lineWidth = 1.6
  for (let i = 0; i < 48; i++) {
    for (const y of [26, 486]) {
      const x = 42 + i * 20
      line(
        ctx,
        [
          [x - 9, y],
          [x, y - 6],
          [x + 9, y],
          [x, y + 6],
        ],
        gold,
      )
    }
    if (i >= 23) continue
    for (const x of [26, 998]) {
      const y = 36 + i * 20
      line(
        ctx,
        [
          [x - 6, y],
          [x, y - 9],
          [x + 6, y],
          [x, y + 9],
        ],
        gold,
      )
    }
  }
}
function medallions(ctx: Brush, edge: string, inner: string) {
  for (const x of [152, 872, 512]) {
    ctx.save()
    ctx.translate(x, 256)
    if (x !== 512) ctx.scale(0.46, 0.46)
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8)
      line(
        ctx,
        [
          [0, 24],
          [19, 104],
          [0, 177],
          [-19, 104],
        ],
        i % 2 ? edge : '#ccaf78',
      )
      line(
        ctx,
        [
          [0, 36],
          [11, 105],
          [0, 155],
          [-11, 105],
        ],
        inner,
      )
      ctx.stroke()
    }
    for (const r of [98, 88, 44, 32]) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  }
}
export function carpet(red: boolean) {
  return texture((ctx) => {
    const edge = red ? '#642c2c' : '#183f43'
    const inner = red ? '#994633' : '#31635e'
    ctx.fillStyle = edge
    ctx.fillRect(0, 0, 1024, 512)
    ctx.fillStyle = inner
    ctx.fillRect(46, 46, 932, 420)
    const gold = '#d2aa70'
    for (const n of [6, 12, 39, 45, 58, 66]) {
      ctx.strokeStyle = n === 58 ? edge : gold
      ctx.lineWidth = n === 6 ? 4 : 2
      ctx.strokeRect(n, n, 1024 - 2 * n, 512 - 2 * n)
    }
    fringe(ctx, gold)
    medallions(ctx, edge, inner)
    for (const x of [66, 958])
      for (const y of [66, 446]) {
        const sx = x === 66 ? 1 : -1,
          sy = y === 66 ? 1 : -1
        line(
          ctx,
          [
            [x, y],
            [x + sx * 126, y],
            [x + sx * 61, y + sy * 18],
            [x + sx * 45, y + sy * 45],
            [x + sx * 18, y + sy * 61],
            [x, y + sy * 126],
          ],
          edge,
        )
      }
  }, 2)
}
export function note(kind: 'papers' | 'letters' | 'cards') {
  const cards = kind === 'cards'
  return texture((ctx) => {
    ctx.fillStyle = cards ? '#fff5cd' : '#f4e3c3'
    ctx.fillRect(0, 0, 1024, 650)
    ctx.lineWidth = 12
    ctx.strokeStyle = '#a88256'
    ctx.strokeRect(20, 20, 984, 610)
    if (cards) {
      ctx.font = 'bold 420px serif'
      ctx.fillStyle = '#921c23'
      ctx.fillText('♦', 370, 460)
      return
    }
    if (kind === 'papers') {
      ctx.fillStyle = '#835446'
      ctx.fillRect(84, 83, 370, 45)
      ctx.fillStyle = '#9b8772'
      for (let i = 0; i < 7; i++) ctx.fillRect(84, 190 + i * 55, i === 6 ? 504 : 848, 18)
      return
    }
    ctx.strokeStyle = '#73503d'
    ctx.beginPath()
    ctx.moveTo(20, 32)
    ctx.lineTo(512, 382)
    ctx.lineTo(1000, 32)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(512, 376, 79, 0, Math.PI * 2)
    ctx.fillStyle = '#b4301c'
    ctx.fill()
  }, 1.57)
}
export function contact() {
  return texture((ctx) => {
    const shade = ctx.createRadialGradient(512, 512, 0, 512, 512, 512)
    shade.addColorStop(0, 'rgba(22,9,5,.9)')
    shade.addColorStop(0.52, 'rgba(22,9,5,.46)')
    shade.addColorStop(1, 'rgba(22,9,5,0)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 1024, 1024)
  })
}
