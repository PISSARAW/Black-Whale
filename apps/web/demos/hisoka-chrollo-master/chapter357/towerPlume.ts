import * as T from 'three'

const width = 768
const height = 432
const ease = T.MathUtils.smoothstep

function smokePuff() {
  const mask = document.createElement('canvas')
  mask.width = mask.height = 144
  const brush = mask.getContext('2d')!
  for (let i = 0; i < 18; i++) {
    const seed = i * 2.399963
    const radius = 23 + ((i * 11) % 24)
    const distance = (i * 17) % 32
    const x = 72 + Math.cos(seed) * distance
    const y = 72 + Math.sin(seed) * distance * 0.83
    const haze = brush.createRadialGradient(x, y, 0, x, y, radius)
    haze.addColorStop(0, 'rgba(127,122,127,.23)')
    haze.addColorStop(0.52, 'rgba(114,112,121,.15)')
    haze.addColorStop(1, 'rgba(84,86,99,0)')
    brush.fillStyle = haze
    brush.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  return mask
}

function drift(progress: number, index: number) {
  const age = (index * 0.054 + progress * 0.18) % 1
  const curl = Math.sin(index * 3.17 + age * 7.9)
  const sway = Math.cos(index * 2.87 + age * 4.4)
  const mouth = 0.479 + 0.012 * progress
  return {
    x: width * (mouth + 0.167 * age ** 1.14 + 0.027 * curl * age),
    y: height * (0.397 - 0.327 * age + 0.027 * sway * age),
    radius: width * (0.015 + 0.092 * age ** 0.83),
    opacity:
      ease(age, 0, 0.115) * (1 - ease(age, 0.74, 1)) * (0.32 + 0.14 * Math.sin(index * 2.1) ** 2),
    angle: index * 0.69 + age,
  }
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  puff: HTMLCanvasElement,
  point: ReturnType<typeof drift>,
) {
  const { x, y, radius, opacity, angle } = point
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.globalAlpha = opacity
  ctx.drawImage(puff, -radius, -radius * 0.71, radius * 2, radius * 1.42)
  ctx.restore()
}

export function makeTowerPlume() {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const puff = smokePuff()
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
    }),
  )
  mesh.position.z = 0.04
  return {
    mesh,
    draw(fraction: number) {
      ctx.clearRect(0, 0, width, height)
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0.046 * height, width, 0.878 * height)
      ctx.clip()
      for (let i = 0; i < 24; i++) drawCloud(ctx, puff, drift(fraction, i))
      ctx.restore()
      map.needsUpdate = true
    },
    dispose() {
      map.dispose()
      mesh.geometry.dispose()
      mesh.material.dispose()
    },
  }
}
