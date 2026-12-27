export function buildVillage({ world, T, PI, t, sin, cos }) {
  const group = (p = world) => {
    const a = new T.Group()
    p.add(a)
    return a
  }
  function mesh(...[p, g, c, x, y, z]) {
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: 0.89 }),
    )
    m.position.set(x, y, z)
    p.add(m)
    m.castShadow = true
    return m
  }
  function oval(...[p, c, x, y, z, w, h, d]) {
    const m = mesh(p, new T.SphereGeometry(1, 10, 7), c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function twig(...[p, c, x, y, z, r, h, angle]) {
    const m = mesh(p, new T.CylinderGeometry(r * 0.83, r, h, 9), c, x, y, z)
    m.rotation.z = angle
    return m
  }
  const leaves = [0xd34822, 0xffbc22].map((c, _i) => {
    const leaf = group(),
      q = new T.Shape()
    q.moveTo(-0.15, 0)
    q.quadraticCurveTo(-0.04, 0.135, 0.17, 0)
    q.quadraticCurveTo(-0.04, -0.135, -0.15, 0)
    mesh(leaf, new T.ShapeGeometry(q), c, 0, 0, 0).rotation.x = -PI / 2
    twig(leaf, 0xffdd97, -0.02, 0.002, 0, 0.0029, 0.35, PI / 2)
    for (const d of [-1, 1])
      for (let j = 0; j < 4; j++)
        twig(leaf, 0xffda86, -0.091 + j * 0.052, 0.003, 0, 0.0016, 0.061, PI / 2).rotation.set(
          d * 0.88,
          0,
          PI / 2,
          'YXZ',
        )
    const wave = mesh(world, new T.RingGeometry(0.98, 1, 50), 0xb3e7d8, 0, 0, 0)
    wave.rotation.x = -PI / 2
    wave.material.transparent = true
    wave.material.depthWrite = false
    wave.castShadow = false
    return { leaf, wave }
  })
  const window = group(),
    shutters = []
  const bird = group(),
    wings = [],
    rabbit = group(),
    ears = [],
    logs = group()
  if (t < 80) {
    window.position.set(1.43, 1.47, -3.05)
    window.rotation.y = PI / 4 + 0.11
    for (const d of [-1, 1]) {
      const hinge = group(window)
      hinge.position.x = d * 0.41
      shutters.push(hinge)
      for (let i = 0; i < 4; i++)
        mesh(
          hinge,
          new T.BoxGeometry(0.098, 1.17, 0.052),
          i % 2 ? 0x31645d : 0x366e68,
          -d * (i + 0.5) * 0.101,
          0,
          0.079,
        )
      for (const h of [-0.38, 0.38])
        mesh(hinge, new T.BoxGeometry(0.402, 0.053, 0.036), 0xdda350, -d * 0.205, h, 0.12)
    }
    oval(bird, 0x346170, 0, 0, 0, 0.092, 0.1, 0.17)
    oval(bird, 0xd78b40, 0, -0.02, 0.083, 0.08, 0.08, 0.11)
    oval(bird, 0x264452, 0, 0.093, 0.106, 0.086, 0.084, 0.085)
    oval(bird, 0xffb937, 0, 0.084, 0.205, 0.03, 0.021, 0.051)
    for (const d of [-1, 1]) {
      oval(bird, 0x19191b, d * 0.073, 0.11, 0.14, 0.012, 0.014, 0.013)
      const w = group(bird)
      oval(w, 0x345567, 0.148 * d, 0, -0.016, 0.156, 0.024, 0.094)
      wings.push(w)
      oval(rabbit, 0x241d1c, d * 0.076, 0.215, 0.217, 0.015, 0.017, 0.014)
      ears.push(oval(rabbit, 0xbd8962, d * 0.04, 0.325, 0.125, 0.032, 0.129, 0.036))
    }
    oval(rabbit, 0x955f40, 0, 0.128, 0, 0.134, 0.127, 0.21)
    oval(rabbit, 0xc99465, 0, 0.2, 0.16, 0.098, 0.101, 0.1)
    oval(rabbit, 0xfff0cf, 0, 0.151, -0.194, 0.058, 0.06, 0.062)
    for (let j = 0; j < 3; j++) {
      twig(
        logs,
        0x754432,
        0,
        j === 2 ? 0.117 : 0,
        j === 2 ? 0 : (j ? 1 : -1) * 0.067,
        0.07,
        0.87,
        PI / 2,
      )
      for (const d of [-1, 1])
        twig(
          logs,
          0xd2a36a,
          0.436 * d,
          j === 2 ? 0.117 : 0,
          j === 2 ? 0 : (j ? 1 : -1) * 0.067,
          0.06,
          0.009,
          PI / 2,
        )
    }
    twig(world, 0x553826, -2.61, 3.98, 3.5, 0.055, 3.89, 1.42)
    for (let i = 0; i < 12; i++)
      oval(
        world,
        0x7d913f,
        -2.4 + i * 0.13,
        4.05 + 0.14 * sin(i),
        3.48 + 0.12 * cos(i),
        0.155,
        0.036,
        0.079,
      )
  } else if (t < 115) {
    for (let i = 0; i < 15; i++)
      oval(
        world,
        0x684528,
        -2.33 + i * 0.16,
        0.008,
        -0.25 + 0.075 * sin(i * 0.59),
        0.19,
        0.042 + 0.076 * sin(i * 0.22),
        0.117,
      )
  }
  const pts = new T.BufferGeometry(),
    a = []
  for (let i = 0; i < 240; i++) a.push(7 * sin(i * 379), 2.65 + 2.55 * cos(7 * i), 7 * cos(i * 91))
  pts.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  const dust = new T.Points(
    pts,
    new T.PointsMaterial({ color: 0xffe6a3, size: 0.014, transparent: true, opacity: 0.58 }),
  )
  world.add(dust)
  return { value: { window, shutters, bird, wings, rabbit, ears, leaves, logs, dust } }
}
