import * as T from 'three'

const turn = Math.PI * 2
type Pen = CanvasRenderingContext2D

function circle(c: Pen, radius: number, colour: string) {
  c.beginPath()
  c.arc(0, 0, radius, 0, turn)
  c.strokeStyle = colour
  c.stroke()
}

function rose(c: Pen) {
  c.save()
  const gold = '#e9c68a'
  for (const r of [62, 69, 166, 183, 300, 314]) circle(c, r, '#c39d64a0')
  for (let i = 0; i < 16; i++) {
    const length = i % 2 ? 157 : i % 4 ? 267 : 390
    const width = i % 2 ? 13 : 33
    for (const side of [-1, 1]) {
      c.beginPath()
      c.moveTo(0, -28)
      c.lineTo(width * side, -76)
      c.lineTo(0, -length)
      c.closePath()
      c.fillStyle = side > 0 ? '#142e37' : i % 2 ? '#b496635c' : '#d3b0729c'
      c.fill()
      c.strokeStyle = gold
      c.stroke()
    }
    c.rotate(turn / 16)
  }
  c.restore()
}

function graduations(c: Pen) {
  c.save()
  c.fillStyle = '#edcd91'
  c.textAlign = 'center'
  for (let i = 0; i < 360; i++) {
    const major = i % 10 === 0
    const h = major ? 37 : i % 5 === 0 ? 22 : 10
    c.fillRect(-1, -968, major ? 4 : 2, h)
    if (i % 30 === 0) {
      c.font = i % 90 === 0 ? 'bold 42px Georgia' : '24px Georgia'
      c.fillText(['N', 'E', 'S', 'W'][i / 90] ?? String(i), 0, -886)
    }
    c.rotate(turn / 360)
  }
  c.restore()
}

// Engraved soundings on the miniature, independent of the influence scores.
function currents(c: Pen) {
  for (let j = 0; j < 12; j++) {
    c.save()
    c.rotate((j * turn) / 12)
    c.translate(0, -865)
    for (let k = 0; k < 8; k++) {
      c.beginPath()
      for (let t = -3; t <= 3; t += 0.024) {
        const height =
          80 + 42 * Math.sin(j * 23 + 1.6 * t) + 18 * Math.cos(3 * t + j) + 10 * Math.sin(6.6 * t)
        const y = (height + 12 * k) * Math.exp(-t * t * 0.41)
        c.lineTo(t * 108, y)
      }
      c.strokeStyle = '#c1cdbe4a'
      c.stroke()
    }
    c.restore()
  }
}
function chart(c: Pen) {
  c.save()
  c.translate(1024, 1024)
  const wash = c.createRadialGradient(0, 0, 30, 0, 0, 1024)
  wash.addColorStop(0, '#274b52')
  wash.addColorStop(0.64, '#133844')
  wash.addColorStop(0.87, '#0c2532')
  wash.addColorStop(1, '#0a1e2d')
  c.fillStyle = wash
  c.fillRect(-1024, -1024, 2048, 2048)
  c.save()
  c.beginPath()
  c.arc(0, 0, 866, 0, turn)
  c.clip()
  c.fillStyle = '#b9ded729'
  for (let i = -16; i <= 16; i++) {
    c.fillRect(i * 64, -990, 1.3, 1980)
    c.fillRect(-990, i * 64, 1980, 1.3)
  }
  currents(c)
  for (let i = 0; i < 12; i++) {
    c.rotate(turn / 12)
    c.fillRect(-1, -912, 1.5, 1824)
  }
  c.setLineDash([6, 9])
  for (const r of [412, 522, 634, 746]) circle(c, r, '#edd7a477')
  c.restore()
  c.lineWidth = 2.2
  for (const r of [315, 636, 859, 867, 976, 992, 1004]) circle(c, r, '#e1bd79c7')
  rose(c)
  graduations(c)
  c.restore()
}

function grain(c: Pen) {
  const img = c.getImageData(0, 0, 2048, 2048)
  let seed = 71
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const n = (seed / 4294967296 - 0.5) * 17
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  c.putImageData(img, 0, 0)
}

export function chartMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')!
  chart(c)
  grain(c)
  const tex = new T.CanvasTexture(canvas)
  tex.anisotropy = 8
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function haloMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [k, a] of [
    [0, 1],
    [0.12, 0.66],
    [0.29, 0.29],
    [0.6, 0.083],
    [1, 0],
  ])
    g.addColorStop(k, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}
