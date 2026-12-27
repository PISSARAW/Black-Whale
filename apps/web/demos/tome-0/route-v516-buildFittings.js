export function buildFittings({ T, w, PI }) {
  const bars = []
  for (let i = 0; i < 24; i++) {
    const m = new T.Mesh(
      new T.CylinderGeometry(0.013, 0.013, 1, 6),
      new T.MeshStandardMaterial({ color: 0x502719 }),
    )
    m.userData.rein = true
    w.add(m)
    bars.push(m)
  }
  const card = new T.Group()
  w.add(card)
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 460
  const g = c.getContext('2d')
  g.fillStyle = '#ffedc5'
  g.fillRect(0, 0, 640, 460)
  g.lineWidth = 7
  g.strokeStyle = '#ad7743'
  g.strokeRect(16, 16, 608, 428)
  g.fillStyle = '#694831'
  g.font = 'bold 34px Georgia'
  g.fillText('LUKSO', 48, 97)
  g.fillText('NANCHA', 404, 399)
  for (let i = 0; i < 44; i++) {
    const x = 37 + ((i * 137) % 539),
      y = 127 + ((i * 57) % 216)
    if (Math.abs(x - y * 1.35) < 78) continue
    g.fillStyle = '#778158'
    g.beginPath()
    g.moveTo(x, y - 21)
    g.lineTo(x - 13, y)
    g.lineTo(x + 13, y)
    g.fill()
  }
  g.beginPath()
  g.moveTo(132, 28)
  g.bezierCurveTo(57, 288, 579, 112, 541, 356)
  g.lineWidth = 18
  g.strokeStyle = '#438699'
  g.stroke()
  g.setLineDash([12, 9])
  g.lineWidth = 6
  g.strokeStyle = '#a73f28'
  g.beginPath()
  g.moveTo(90, 112)
  g.bezierCurveTo(132, 312, 418, 174, 486, 355)
  g.stroke()
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const paper = new T.Mesh(
    new T.PlaneGeometry(0.42, 0.302),
    new T.MeshLambertMaterial({ map, side: T.DoubleSide }),
  )
  paper.rotation.x = -PI / 2
  card.add(paper)
  const rock = new T.Mesh(
    new T.DodecahedronGeometry(0.098),
    new T.MeshLambertMaterial({ color: 0x91826a }),
  )
  w.add(rock)
  const bag = new T.Group()
  w.add(bag)
  for (const [w, h, d, y, col] of [
    [0.33, 0.27, 0.15, 0, 0x95623c],
    [0.36, 0.1, 0.18, 0.091, 0xc3894b],
    [0.046, 0.072, 0.022, 0.03, 0xffc951],
  ]) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: col }))
    m.position.set(0, y, d < 0.05 ? 0.098 : 0)
    bag.add(m)
  }
  const leaves = [0xcb481f, 0xebad22].map((color) => {
    const a = new T.Mesh(new T.SphereGeometry(0.16, 12, 6), new T.MeshLambertMaterial({ color }))
    a.scale.set(0.46, 0.058, 1)
    w.add(a)
    return a
  })
  return { value: { rock, card, bars, leaves, bag } }
}
