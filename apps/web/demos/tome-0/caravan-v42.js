import { mount } from '/mounts.ts'
import { loaded } from '/returnCast.ts'

// The boys share the front saddle. The pack bird keeps the same side of the trail.
export function caravan(...[T, world, cam, record, save]) {
  const k = record.ref,
    v = (...args) => new T.Vector3(...args)
  const birds = world.children.filter(
    (o) => ['bat', 'selle'].includes(o.userData.role) && o.visible,
  )
  const saddle = birds.find((o) => o.userData.role === 'selle')
  const road = ['P38.01', 'P38.03-A', 'P53.05', 'P53.06'].includes(k)
  const riding =
    /^P(25|26|27|28|54|55)\./.test(k) &&
    !['P26.06', 'P27.05', 'P27.05-A', 'P27.06', 'P54.07', 'P55.08', 'P55.08-A'].includes(k)
  if (k === 'P61.02' && saddle) {
    const boy = world.children.find((o) => o.userData.role === 'kurapika' && o.visible)
    return (u) => {
      const origin = saddle.position.clone(),
        dest = v(0.24 + 0.27 * Math.sin(4 * u), 0, -1.38 + 8.9 * u)
      const rot = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), -0.4)
      for (const o of [saddle, boy]) {
        save(o)
        o.position.sub(origin).applyQuaternion(rot).add(dest)
        o.quaternion.premultiply(rot)
      }
      cam.position.copy(dest).add(v(-5.4 - 1.6 * u, 1.94 + 1.6 * u, 1.7 - 5 * u))
      cam.lookAt(dest.clone().add(v(0, 1.48, -0.67)))
      cam.near = cam.position.distanceTo(dest) - 2.5
      cam.fov = 41
      cam.updateProjectionMatrix()
    }
  }
  if (!road && !riding) return
  const returning = /^P5/.test(k)
  let follower
  if (riding) {
    follower = returning ? loaded(world, 0, 0, 0.46) : mount(world, true, 0, 0, 0.46)
    follower.userData.panel = true
    if (!saddle) {
      const base = mount(world, false, 0, 0, 0.46)
      base.userData.panel = true
      // The close cameras sit just inside the neck line. Exclude only the
      // foreground neck from that lens, keeping the saddle and its shadow.
      if (['P25.02', 'P25.03', 'P26.03', 'P26.04-A', 'P27.01', 'P27.07', 'P55.05'].includes(k))
        base.getObjectByName('Cou')?.traverse((m) => m.layers.set(1))
      birds.push(base)
    }
    birds.push(follower)
  }
  const extra = k === 'P53.05' && birds.length === 3 ? birds.splice(1, 1)[0] : null
  if (k === 'P38.03-A') {
    const second = loaded(world, 0, 0, 0.05)
    second.userData.panel = true
    birds.push(second)
  }
  if (birds.length !== 2) throw Error('Montures ' + k + ' ' + birds.length)
  const rest = birds.map((o) =>
    [
      'Bassin',
      'Cou',
      'Paquetage',
      'Cuisse G',
      'Cuisse D',
      'Jarret G',
      'Jarret D',
      'Pied G',
      'Pied D',
      'Aile G',
      'Aile D',
    ]
      .map((n) => o.getObjectByName(n))
      .map((j) => j && [j, j.position.clone(), j.rotation.clone()]),
  )
  const running = ['P25.04', 'P26.01', 'P26.02', 'P28.04', 'P55.11'].includes(k)
  return (u) => {
    if (extra) extra.visible = false
    const sec = (u * record.n) / 24
    const moving = !k.startsWith('P25.0') || k === 'P25.04'
    if (riding) {
      const side = returning ? -1.74 : 1.74,
        trail =
          (['P26.07', 'P54.01', 'P55.06', 'P55.07'].includes(k) ? -2.67 : -1.63) -
          0.12 * Math.sin(sec * 1.04)
      follower.position
        .copy(birds[0].position)
        .add(v(side, 0, trail).applyAxisAngle(v(0, 1, 0), 0.46))
    }
    if (k === 'P38.03-A') {
      const z = 2.81 * (u - 0.5)
      cam.position.set(-0.65, 1.73, 6.18 + z)
      cam.lookAt(v(0, 1.42, z))
      cam.near = 0.1
      cam.fov = 36
      cam.updateProjectionMatrix()
      birds[0].position.set(-1.22, 0, -1.7 + 2.81 * (u - 0.5))
      birds[1].position.set(1.24, 0, -2.16 + 2.81 * (u - 0.5))
    }
    if (k === 'P53.05') {
      birds.forEach((o, i) => {
        o.position.set(i ? 1.26 : -1.26, 0, 2.52 + (i ? 0.34 : 0) - 3.63 * (u - 0.5))
        o.rotation.set(0, Math.PI, 0)
      })
    }
    for (const [i, o] of birds.entries()) {
      if (o === saddle) continue
      const phase = sec * 2 * Math.PI * (running ? 1.44 : 0.89) + i * 2.15 + 0.34 * Math.sin(sec)
      for (const saved of rest[i]) {
        if (!saved) continue
        const [j, p, q] = saved
        j.position.copy(p)
        j.rotation.copy(q)
        const f = phase + (j.name.endsWith(' G') ? Math.PI : 0),
          lift = Math.max(0, Math.sin(f))
        if (j.name === 'Cou')
          j.rotation.x += (moving ? 0.064 : 0.024) * Math.sin(moving ? f : sec * 1.4)
        if (!moving) continue
        if (j.name === 'Bassin') j.position.y += (running ? 0.039 : 0.014) * Math.sin(2 * f)
        if (j.name === 'Paquetage') j.rotation.z += 0.022 * Math.sin(f + 0.3)
        if (j.name.startsWith('Cuisse')) j.rotation.x += -0.37 * Math.cos(f) + 0.26 * lift
        if (j.name.startsWith('Jarret')) j.rotation.x -= 0.62 * lift
        if (j.name.startsWith('Pied')) j.rotation.x += 0.37 * Math.cos(f) + 0.36 * lift
        if (j.name.startsWith('Aile')) j.rotation.z += 0.054 * Math.sin(f)
      }
    }
    if (['P25.01', 'P25.04', 'P26.01', 'P26.02', 'P28.04', 'P55.11'].includes(k)) {
      const mid = birds[0].position.clone().lerp(birds[1].position, 0.4)
      mid.y = 1.48
      const view =
        k === 'P55.11'
          ? v(-2.44 - u, 2 + 1.6 * u, -4.8 - 3.1 * u)
          : k === 'P26.01'
            ? v(2.1, 8.4, -3.3)
            : k === 'P26.02'
              ? v(1.1, 1.9, 6.45)
              : k === 'P28.04'
                ? v(2.4, 1.56, 6.35)
                : v(-5.96, 1.25, 1.45)
      cam.position.copy(mid).add(view)
      cam.lookAt(mid)
      cam.near = 0.08
      cam.fov = k === 'P26.01' ? 52 : 43
      cam.updateProjectionMatrix()
    }
    if (!riding || !moving) return
    // Move the entire group and the tracking camera together. The ground and
    // trees remain fixed in world coordinates, so foreground parallax is real.
    const lead = birds[0],
      origin = lead.position.clone()
    const length = Math.min(13.6, (record.n / 24) * (running ? 1.86 : 1.04))
    const z = k === 'P25.04' ? -1 + length * 0.64 * u * u : (u - 0.5) * length
    const night = !!world.getObjectByName('Chemin forestier · nuit')
    const center = night ? 1.27 * Math.sin(0.23 * z) : 0.25 + 0.32 * Math.sin(0.63 * z)
    const yaw = night ? 0.265 * Math.cos(0.23 * z) : 0.155 * Math.cos(0.63 * z)
    const dest = v(center + (returning ? 0.74 : -0.74), 0, z)
    const rot = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), yaw - 0.46)
    const move = (p) => p.sub(origin).applyQuaternion(rot).add(dest)
    for (const o of world.children) {
      if (
        !o.visible ||
        (!birds.includes(o) &&
          !['kurapika', 'pairo'].includes(o.userData.role) &&
          !['Itinéraire', 'Miroir de poche'].includes(o.name))
      )
        continue
      save(o)
      move(o.position)
      o.quaternion.premultiply(rot)
    }
    move(cam.position)
    cam.quaternion.premultiply(rot)
    const distance = cam.position.distanceTo(dest.clone().add(v(0, 1.62, 0)))
    if (distance > 3.1) cam.near = Math.max(cam.near, distance - 2.85)
    if (k === 'P54.04') cam.near = distance - 1.45
    if (!saddle && k !== 'P26.05') {
      const head = world.children
        .find((o) => o.visible && ['kurapika', 'pairo'].includes(o.userData.role))
        ?.getObjectByName('manga-face')
      if (head && k !== 'P26.04-A')
        cam.near = Math.max(cam.near, cam.position.distanceTo(head.getWorldPosition(v())) - 0.48)
    }
    cam.updateProjectionMatrix()
  }
}
