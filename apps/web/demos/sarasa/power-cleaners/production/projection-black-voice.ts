import * as T from 'three'

const { smoothstep } = T.MathUtils

export function dissolvePhone(scene: T.Scene, phone: T.Group) {
  const box = new T.Box3()
  const origin = new T.Vector3()
  const offset = new T.Vector3()
  const neutral = new T.Color(0x9cad9d)
  const pale = new T.Color(0xcfe3dd)
  const pieces: { mesh: T.Mesh; material: T.MeshBasicMaterial; from: number; color: T.Color }[] = []
  phone.traverse((node) => {
    if (!(node instanceof T.Mesh) || !(node.material instanceof T.MeshBasicMaterial)) return
    const material = node.material.clone()
    node.material = material
    box.setFromObject(node)
    const point = phone.worldToLocal(box.getCenter(new T.Vector3()))
    // The effect travels upward from the keys to the antenna.
    pieces.push({
      mesh: node,
      material,
      from: T.MathUtils.mapLinear(point.y, -0.1, 0.13, 5.74, 6.07),
      color: material.color.clone(),
    })
  })
  const fragments = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.004, 0),
    new T.MeshBasicMaterial({ color: neutral, transparent: true, opacity: 0.9, depthWrite: false }),
    41,
  )
  fragments.frustumCulled = false
  fragments.visible = false
  scene.add(fragments)
  const grain = new T.Object3D()
  return (time: number) => {
    const vanish = smoothstep(time, 5.74, 6.3)
    for (const { mesh, material, from, color } of pieces) {
      const breakUp = smoothstep(time, from, from + 0.2)
      const glint = smoothstep(time, from - 0.16, from) * (1 - breakUp)
      const transparent = breakUp > 0
      if (material.transparent !== transparent) {
        material.transparent = transparent
        material.depthWrite = !transparent
        material.needsUpdate = true
      }
      material.opacity = 1 - breakUp
      material.color.copy(color).lerp(pale, 0.27 * glint)
      mesh.visible = breakUp < 0.998
    }
    fragments.visible = time >= 5.74 && time < 6.49
    if (!fragments.visible) return
    fragments.material.opacity = 0.88 * (1 - 0.56 * vanish)
    phone.getWorldPosition(origin)
    for (let i = 0; i < fragments.count; i++) {
      const row = ((i * 13) % 41) / 40
      const start = 5.74 + row * 0.34
      const move = smoothstep(time, start, start + 0.36)
      const age = Math.max(0, time - start)
      const twist = i * 2.399 + age * 6.1
      offset.set(
        0.031 * Math.sin(i * 3.15),
        -0.088 + row * 0.19,
        0.013 + 0.008 * Math.cos(i * 1.86),
      )
      phone.localToWorld(offset)
      grain.position.copy(offset).lerp(origin, 0.24 * move)
      grain.position.add(
        new T.Vector3(0.038 * Math.cos(twist) * move, 0.125 * move, 0.048 * Math.sin(twist) * move),
      )
      grain.rotation.set(i, twist, age * 8)
      grain.scale.setScalar(
        Math.max(0.001, smoothstep(age, 0, 0.052) * (1 - move) * (0.5 + 0.75 * row)),
      )
      grain.updateMatrix()
      fragments.setMatrixAt(i, grain.matrix)
    }
    fragments.instanceMatrix.needsUpdate = true
  }
}
