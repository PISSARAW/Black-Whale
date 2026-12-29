export type Point = { x: number; y: number }
export type Camera = Point & { scale: number }
export type Size = { w: number; h: number }
export function projection(yaw: number, relief: boolean) {
  const rad = (yaw * Math.PI) / 180
  const c = Math.cos(rad),
    s = Math.sin(rad)
  const tilt = relief ? 0.71 : 1
  const a = c,
    b = s * tilt,
    d = c * tilt
  const rise = relief ? 4.1 / tilt : 0
  return {
    matrix: 'matrix(' + [a, b, -s, d, 0, 0].join(' ') + ')',
    point: ({ x, y }: Point) => ({ x: a * x - s * y, y: b * x + d * y }),
    lift: { x: -s * rise, y: -c * rise },
  }
}
export function fit(points: Point[], size: Size) {
  if (!points.length) return { x: 0, y: 0, scale: 1 }
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y)
  const x = Math.min(...xs),
    y = Math.min(...ys)
  const width = Math.max(...xs) - x,
    height = Math.max(...ys) - y
  const narrow = size.w < 610
  return {
    x: x + width / 2,
    y: y + height / 2,
    scale: Math.max(
      0.18,
      Math.min(
        narrow ? 3.5 : 5.7,
        (size.w - (narrow ? 110 : 220)) / Math.max(width, narrow ? 65 : 120),
        (size.h - (narrow ? 166 : 186)) / Math.max(height, narrow ? 48 : 85),
      ),
    ),
  }
}

export function zoomAt(view: Camera, offset: Point, factor: number) {
  const scale = Math.min(16, Math.max(0.18, view.scale * factor))
  const change = 1 / view.scale - 1 / scale
  return { x: view.x + offset.x * change, y: view.y + offset.y * change, scale }
}

// Extrude the actual cut wall segments. Door openings stay clear at any bearing.
export function faces(walls: string, lift: Point) {
  let light = '',
    shade = ''
  const line = /M([\d.-]+),([\d.-]+)L([\d.-]+),([\d.-]+)/g
  for (const [path, x, y, X, Y] of walls.matchAll(line)) {
    const dx = Number(X) - Number(x),
      dy = Number(Y) - Number(y)
    const shape =
      path +
      'l' +
      lift.x.toFixed(2) +
      ',' +
      lift.y.toFixed(2) +
      'l' +
      (-dx).toFixed(2) +
      ',' +
      (-dy).toFixed(2) +
      'Z'
    if (Math.abs(dx * lift.y - dy * lift.x) > Math.abs(dx * lift.x + dy * lift.y)) light += shape
    else shade += shape
  }
  return { light, shade }
}

export function routePath(vertices: Point[]) {
  return vertices.length ? 'M' + vertices.map((p) => p.x + ',' + p.y).join('L') : ''
}
