export function buildCave({ world, T, printPage, chapter, dinoHunter, inside }) {
  const group = (p = world) => {
    const a = new T.Group()
    p.add(a)
    return a
  }
  function box(...[p, c, x, y, z, w, h, d]) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c }))
    p.add(m)
    m.position.set(x, y, z)
    m.castShadow = true
    return m
  }
  function ball(...[p, c, x, y, z, r]) {
    const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshStandardMaterial({ color: c }))
    p.add(m)
    m.position.set(x, y, z)
    return m
  }
  function page(...[p, x, w, h, title, lines]) {
    const c = document.createElement('canvas')
    c.width = 768
    c.height = 960
    const g = c.getContext('2d')
    g.fillStyle = '#ffefcc'
    g.fillRect(0, 0, 768, 960)
    g.strokeStyle = '#b59462'
    g.lineWidth = 5
    g.strokeRect(29, 29, 710, 902)
    g.fillStyle = '#963925'
    g.font = 'bold 56px Georgia'
    g.fillText(title, 66, 136)
    g.fillStyle = '#203c47'
    g.font = 'italic 43px Georgia'
    lines.forEach((a, i) => g.fillText(a, 66, 247 + 86 * i, 636))
    if (p === spread) printPage(g, chapter + (x > 0 ? 1 : 0))
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const m = box(p, 0xffffff, x, 0.023, 0, w, 0.004, h)
    m.material.map = map
  }
  const cup = group(),
    fruit = group(),
    novel = group(),
    spread = group(),
    note = group(),
    dict = group(),
    band = group()
  ball(cup, 0x337e82, 0, 0, 0, 0.076)
  box(cup, 0x387675, 0, 0.071, 0, 0.059, 0.055, 0.059)
  ball(fruit, 0xc44a34, 0, 0, 0, 0.057)
  box(fruit, 0x58372a, 0, 0.055, 0, 0.008, 0.038, 0.007)
  box(band, 0xffefd6, 0, 0, 0, 0.154, 0.132, 0.16)
  novel.add(dinoHunter())
  box(spread, 0x97452d, 0, 0, 0, 0.47, 0.038, 0.307)
  page(spread, -0.116, 0.224, 0.299, 'DINO HUNTER', ['La nuit tomba.', 'Le chasseur s’arrêta.'])
  page(spread, 0.116, 0.224, 0.299, 'Le col', ['Derrière lui, des pas !', 'Il fit encore un pas.'])
  box(dict, 0x265f62, 0, 0, 0, 0.24, 0.04, 0.29)
  page(dict, 0, 0.22, 0.266, 'Dictionary', [
    'water      ·      eau',
    'book        ·      livre',
    'friend      ·      ami',
    'road        ·      route',
    'forest      ·      forêt',
    'wind       ·      vent',
    'hunter    ·      chasseur',
  ])
  page(note, 0, 0.33, 0.41, 'Dear friends,', [
    'My leg’s better.',
    'It’s time I got back',
    'on the road. Keep the book.',
    'Soon you’ll be able to',
    'read it without me.',
    'Thanks for everything.',
    '             Sheila',
  ])
  const lamp = group(),
    light = new T.PointLight(0xffbb60, 0, 5)
  if (inside) {
    box(world, 0x974735, 0, 0.002, -1.56, 3.54, 0.02, 2.38)
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        box(
          world,
          i % 2 ? 0x303a43 : 0xd9a356,
          0,
          0.014,
          -1.56 + d * (0.94 + 0.08 * i),
          3.54,
          0.004,
          0.046,
        )
      for (let j = 0; j < 26; j++)
        box(world, 0xedd7b0, d * 1.81, 0.01, -2.67 + 0.09 * j, 0.12, 0.016, 0.028)
    }
    lamp.position.set(1.34, 0.014, -2.19)
    for (const h of [0.047, 0.443]) box(lamp, 0x35312c, 0, h, 0, 0.24, 0.08, 0.24)
    for (const x of [-0.09, 0.09])
      for (const z of [-0.09, 0.09]) box(lamp, 0x553933, x, 0.244, z, 0.022, 0.38, 0.022)
    box(lamp, 0xffe6a3, 0, 0.239, 0, 0.164, 0.338, 0.164).material.emissive.setHex(0xf69333)
    light.position.set(-0.26, 0.68, 0.15)
    lamp.add(light)
    for (let j = 0; j < 5; j++)
      ball(
        world,
        j % 2 ? 0xbf5130 : 0xea9d45,
        -1.34 + 0.13 * (j % 3),
        0.08,
        -2.1 - 0.14 * Math.floor(j / 3),
        0.07,
      )
  }
  return { value: { lamp, light, fruit, cup, novel, spread, note, dict, band } }
}
