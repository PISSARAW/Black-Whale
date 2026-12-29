// A moonlit sea, painted from a deterministic noise field at the size of the stage.
const { floor, abs, sqrt, min, max, exp, PI, pow } = Math
function seed(h: number) {
  return () => (h = (Math.imul(1664525, h) + 1013904223) >>> 0) / 4294967296
}
const ran = seed(751),
  table = Float32Array.from({ length: 65536 }, () => ran())
const clamp = (a: number) => (a < 0 ? 0 : a > 1 ? 1 : a)
const ease = (a: number) => a * a * (3 - 2 * a)
function noise(x: number, y: number) {
  const a = floor(x),
    b = floor(y),
    s = ease(x - a),
    t = ease(y - b),
    i = (b * 256 + a) & 65535
  const A = table[i],
    B = table[(i + 1) & 65535],
    C = table[(i + 256) & 65535],
    D = table[(i + 257) & 65535]
  return (A + s * (B - A)) * (1 - t) + (C + s * (D - C)) * t
}
function ridges(x: number, y: number) {
  let a = 0.52,
    r = 0
  for (let i = 0; i < 7; i++) {
    r += a * noise(x, y)
    const nx = x * 1.669 - y * 1.245
    y = x * 1.245 + y * 1.669 + 6.78
    x = nx + 13.7
    a *= 0.515
  }
  return r
}

export type SkyOptions = {
  width: number
  height: number
  pixelRatio: number
  preset: 'cat' | 'object' | 'construct' | 'beast'
  full: boolean
}
export function paint(canvas: HTMLCanvasElement | OffscreenCanvas, options: SkyOptions) {
  const { width: w, height: h, pixelRatio, full, preset } = options
  const focus = w <= 655 || full ? 0.5 : 0.705
  const d = min(1.7, 1490 / w, 1060 / h, pixelRatio)
  const W = (canvas.width = Math.ceil(w * d)),
    H = (canvas.height = Math.ceil(h * d))
  const c = canvas.getContext('2d', { alpha: false }) as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
  const f = c.createImageData(W, H),
    pix = f.data,
    rnd = seed(84)
  const mobile = w <= 655
  const { cy, rad, mx, cen } = moonPosition(W, H, mobile)
  function moonPosition(width: number, height: number, small: boolean) {
    const cen = focus * width
    const { altitude, radius } = {
      object: { altitude: 0.6, radius: 0.095 },
      construct: { altitude: 0.3, radius: 0.112 },
      beast: { altitude: small ? 0.417 : 0.342, radius: small ? 0.208 : 0.23 },
      cat: { altitude: small ? 0.417 : 0.342, radius: small ? 0.208 : 0.23 },
    }[preset]
    return {
      cen,
      cy: altitude * height,
      rad: min(height * radius, width * 0.335),
      mx: cen + (preset === 'construct' ? min(width * 0.185, height * 0.265) : 0),
    }
  }
  const dusk = preset === 'object',
    fish = preset === 'construct',
    waning = preset === 'beast'
  const decay = { construct: 0.64, object: 0.43, beast: 1.95, cat: 1.6 }[preset]
  const base = 0.605,
    ey = H * base,
    scale = H * 0.25,
    spread = rad / scale
  const norm = 1 / scale
  const stars: number[][] = []
  function scatterStars() {
    for (let k = 0; k < 2000; k++) {
      const x = rnd() * W,
        y = rnd() * ey
      if (Math.hypot(x - mx, y - cy) > rad * 1.05)
        stars.push([x, y, 0.15 + pow(rnd(), 6) * 0.92, rnd() * 0.85])
    }
  }
  scatterStars()
  // Keep the scanline and colour registers local to this paint call. Avoid allocating per pixel.
  let R = 0,
    G = 0,
    B = 0,
    y = 0,
    vy = 0,
    haze = 0,
    depth = 0,
    stretch = 0
  function sky(i: number, x: number, dx: number) {
    const lunarX = (i - mx) * norm
    const mr = sqrt(lunarX * lunarX + vy * vy) / spread
    const glow = exp(-max(0, mr - 1) * decay),
      aura = exp(-max(0, mr - 1) * 5.8)
    const upper = clamp(y * 1.63)
    const cirrus = ridges(1.1 * x + 10, vy * 1.45 - 7.7)
    const cloud = ridges(x * 1.72 + 22 + cirrus * 0.65, vy * 4.15 + 1.05 * cirrus + 4.4)
    const crest = clamp((cloud - 0.49) * 7.5 + 0.22)
    const mist = exp(-abs(vy - 0.32) * 1.14)
    const wisp = clamp((cirrus - 0.42) * 2.8)
    R = 3 + upper * 13 + haze * 20 + glow * 54 + aura * 52 + wisp * 8
    G = 7 + upper * 29 + haze * 28 + glow * 73 + aura * 51 + wisp * 12
    B = 15 + upper * 45 + haze * 33 + glow * 89 + aura * 39 + wisp * 20
    if (mr <= 1) {
      const m = lunarX / spread,
        n = vy / spread
      const w = 2.1 * ridges(m * 3.1 - 9, n * 3.1 + 11)
      const detail = ridges(m * 5.36 + 1.2 * w + 1.4, n * 5.36 + w + 7.82)
      const pits = noise(m * 84, n * 84) * 0.5 + noise(m * 193, n * 193) * 0.5
      const highland = clamp((0.55 - detail) * 8.5) * clamp((0.88 - w + 0.46) * 2.85)
      const edgeLight = exp((mr - 1) * 30)
      const t = 227 + detail * 26 + 12 * edgeLight - 26 * highland + 10 * (pits - 0.5) + 3 * (m - n)
      R = t + 5
      G = t + 2
      B = t - 6 + highland * 11
      if (waning || fish) {
        const shade = clamp(
          7 * (sqrt((m - 0.35) * (m - 0.35) + (n + 0.185) * (n + 0.185)) - (fish ? 0.91 : 0.58)),
        )
        const lum = waning ? 0.24 + 0.26 * shade : 0.12 + 0.88 * shade
        R = R * lum
        G = G * lum + 10 * (1 - lum)
        B = B * lum + 37 * (1 - lum)
      }
    }
    const bank = clamp((y - 0.102) * 2.05) * (0.45 + 0.55 * clamp((dx - 0.02) * 1.32))
    const amt = clamp((cloud - 0.385) * 4.55) * bank * (mr < 1 ? 0.71 : 1)
    const bright = clamp((1 - crest) * 0.87 + 0.081 + noise(x * 32, vy * 50) * 0.068)
    const silver = (36 + 105 * glow + 25 * mist) * bright
    R = R * (1 - amt) + amt * (11 + silver * 0.82)
    G = G * (1 - amt) + amt * (21 + silver * 0.96)
    B = B * (1 - amt) + amt * (34 + silver)
    const low = clamp((y - 0.4) * 5.4)
    if (low > 0) {
      const shore = ridges(x * 1.58 + 3.1, vy * 7.7 - 18.2)
      const density = ease(clamp((shore + low * 0.28 - 0.633) * 6.7))
      const embers = clamp(0.65 - shore) * glow * 122
      const shade = 17 + 52 * glow * (0.86 - density * 0.63) + embers
      R += (shade - R) * density
      G += (shade + 13 - G) * density
      B += (shade + 24 - B) * density
      const line =
        0.57 + noise(0.9 * x, 17.58) * 0.027 + 0.011 * noise(4 * x, 3) + 0.005 * noise(17 * x, 1)
      const silhouette = ease(clamp((y - line) * 380))
      R += (14 + 12 * glow - R) * silhouette
      G += (27 + 18 * glow - G) * silhouette
      B += (41 + 22 * glow - B) * silhouette
    }
  }
  function sea(x: number, dx: number) {
    const v = depth,
      dxn = x / (0.2 + v)
    const z = 4.2 * stretch + 17,
      x1 = dxn * 1.7
    const a = noise(x1 + 11, z * 0.73)
    const b = noise(x1 * 2.7 + a * 2.6, z * 2.11 + a)
    const fine = noise(x1 * 6.28 - b * 4.1, z * 5.25 + 3 * a)
    const foam = noise(x1 * 12.98 + fine * 2, z * 13 + 2 * b)
    const water = 0.47 * a + 0.29 * b + 0.16 * fine + 0.08 * foam
    const lightWidth = 0.32 + v * 0.54 + water * 0.32
    const beam = exp((-x * x) / (lightWidth * lightWidth)),
      spill = exp(-dx * 0.88)
    const slope = clamp((water - 0.45 + 0.055 * b) * 3.1)
    const gleam = clamp((b * 0.53 + fine * 0.34 + foam * 0.13 - 0.61 + beam * 0.087) * 7.7)
    const sh = gleam * gleam * (190 * beam + 35 * spill + 11) + beam * slope * slope * 65
    const l = clamp(0.94 - v * 0.84)
    R = 4 + l * (7 + 11 * slope + spill * 12 + sh * 0.96)
    G = 9 + l * (13 + 25 * slope + spill * 21 + sh)
    B = 16 + l * (24 + 34 * slope + spill * 32 + sh * 1.03)
  }
  for (let j = 0, k = 0; j < H; j++) {
    y = j / H
    vy = (j - cy) * norm
    const air = j < ey
    depth = (y - base) / (1 - base)
    haze = exp(-abs(y - base) * 11)
    stretch = 1 / (0.045 + max(0, depth))
    for (let i = 0; i < W; i++, k += 4) {
      const u = i / W,
        x = (i - cen) * norm,
        dx = abs(x)
      const grain = (rnd() + rnd() - 1) * 4.7
      const edge = full || mobile ? 1 : ease(clamp((u - 0.04) / 0.54))
      if (air) sky(i, x, dx)
      else sea(x, dx)
      const shade =
        (0.237 + 0.763 * edge) *
        (1 - 0.28 * ease(clamp((0.23 - y) / 0.23))) *
        (1 - 0.53 * ease(clamp((y - 0.755) / 0.245)))
      const vignette = 0.91 + 0.09 * clamp(1.7 - dx * 0.4)
      const dim = shade * vignette
      if (dusk) {
        const sun = exp(-abs(y - base) * 5.85)
        const warmth = clamp((1.05 - dx * 0.13) * sun)
        const refl = air ? 1 : 0.47
        R += refl * warmth * (71 + G * 0.86)
        G += refl * warmth * (16 + 0.32 * G)
        B *= 1 - 0.28 * warmth
      }
      pix[k] = R * dim + grain
      pix[k + 1] = G * dim + grain
      pix[k + 2] = B * dim + grain
      pix[k + 3] = 255
    }
  }
  c.putImageData(f, 0, 0)

  function highlights() {
    for (const [x, y, size, lum] of stars) {
      const a =
        lum *
        clamp((0.57 - y / H) * 2.63) *
        clamp((Math.hypot(x - mx, y - cy) / rad - 1) * 0.86) *
        (0.32 + 0.68 * size)
      c.fillStyle = 'rgba(228,239,250,' + a + ')'
      c.beginPath()
      c.arc(x, y, size * d * 0.68, 0, PI * 2)
      c.fill()
    }
    // Littoral lights on the horizon.
    for (let i = 0; i < 43; i++) {
      const x = W * (0.824 + rnd() * 0.171),
        y = ey - H * (0.002 + rnd() * 0.003)
      c.fillStyle = 'rgba(255,226,177,' + rnd() * 0.57 + ')'
      c.fillRect(x, y, d * rnd() * 1.7, d * 0.64)
    }
  }
  highlights()
}
