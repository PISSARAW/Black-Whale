export function buildForestSet({
  r,
  sun,
  scene,
  cache,
  study,
  w,
  elder,
  phone,
  drops,
  T,
  decor,
  travel,
  mount,
  loaded,
  actor,
  end,
  PI,
  castGroup,
  cos,
  sin,
  road,
  Reflector,
}) {
  const t = r.start / 24,
    office = r.restore !== 'force' && t >= 121 && t < 148
  const e = { sun, scene, office }
  cache.set(r, e)
  if (office) {
    study(w)
    const d = elder(w, 0, -1.98, 0.08)
    phone(d)
    e.flasks = [drops(w, 0, 0, 0), drops(w, 0, 0, 0)]
    for (const [i, f] of e.flasks.entries()) {
      const band = new T.Mesh(
        new T.CylinderGeometry(0.061, 0.061, 0.014, 24),
        new T.MeshLambertMaterial({ color: i ? 0x276682 : 0xaa4823 }),
      )
      band.position.y = 0.075
      f.add(band)
    }
  } else {
    decor(T, w, travel(r, t), t >= 169)
    e.birds = [mount(w, false, 0, 0, 0), loaded(w, 0, 0, 0), loaded(w, 0, 0, 0)]
    for (const o of e.birds)
      o.traverse((c) => {
        if (c.name === 'Rêne') c.visible = false
      })
    if (t >= 169) {
      actor(w, 4, -2, end + 6, PI)
      actor(w, 5, 2, end + 6, PI)
      castGroup(w, 0, [
        [4, -3, end + 8, 2.7],
        [5, 3, end + 7, -2.83],
        [6, -1, end + 9, 3],
      ])
    }
    const pts = []
    for (let i = 0; i < 960; i++)
      pts.push(
        26 * cos(i * 67),
        7 + 24 * Math.abs(sin(i * 11)),
        road(travel(r, t)) + 26 * sin(i * 67),
      )
    e.stars = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)),
      new T.PointsMaterial({ color: 0xfff4ce, size: 0.087, fog: false }),
    )
    w.add(e.stars)
    const mirror = (e.mirror = new T.Group())
    w.add(mirror)
    const rim = new T.Mesh(
      new T.TorusGeometry(0.117, 0.012, 10, 48),
      new T.MeshLambertMaterial({ color: 0xffcc75 }),
    )
    mirror.add(rim)
    const back = new T.Mesh(
      new T.CylinderGeometry(0.119, 0.119, 0.015, 48),
      new T.MeshLambertMaterial({ color: 0x985230 }),
    )
    back.rotation.x = PI / 2
    back.position.z = -0.011
    mirror.add(back)
    const handle = new T.Mesh(new T.CylinderGeometry(0.015, 0.021, 0.146, 16), rim.material)
    handle.position.y = -0.18
    mirror.add(handle)
    const glass = new Reflector(new T.CircleGeometry(0.114, 48), {
      textureWidth: 512,
      textureHeight: 512,
      color: 0xfffafa,
      clipBias: 0.001,
    })
    glass.position.z = 0.002
    mirror.add(glass)
  }
  actor(w, 0, 0, 0)
  actor(w, 1, 1, 0)
  scene.fog = new T.Fog(0xc9d9cf, 12, 54)
}
