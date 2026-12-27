import * as T from 'three'

// Tour stores the head, shoulders and torso as siblings. Resolve the chain
// once, after acting and camera choreography, from the unposed local sockets.
export function bindSpine(root: T.Object3D) {
  const solve: Array<() => void> = []
  root.traverseVisible((actor) => {
    if (!actor.userData.role) return
    const body = actor.getObjectByName('torso')
    const head = actor.getObjectByName('manga-face')?.parent
    const neck = actor.getObjectByName('Cou Kurta')
    const l = actor.getObjectByName('shoulder-left'),
      r = actor.getObjectByName('shoulder-right')
    if (
      !body ||
      !head ||
      !l ||
      !r ||
      !body.parent ||
      [head, l, r].some((n) => n.parent !== body.parent)
    )
      return
    const origin = body.position.clone()
    const waist = neck ? 0.211 : 0.155
    const pivot = origin.clone()
    pivot.y -= waist
    const mount = [l, r].map((s) => s.position.clone().sub(origin))
    const up = new T.Vector3(0, 1, 0)
    const temp = new T.Vector3()
    const base = new T.Vector3(0, 0.334, 0)
    const shirt = actor.getObjectByName('manga-neck')
    if (neck && shirt) shirt.visible = false
    const grip =
      /map|write|reins|phone|glasses|clasp|grip|ears|vial|drink|drops|restrain|basket|self|chin|eyes|rest/.test(
        actor.userData.acting?.gesture || '',
      )
    const limit = grip ? 0.045 : neck ? 0.245 : 0.16
    solve.push(() => {
      const e = body.rotation
      // Rotation used to happen at chest height, pushing the waist backwards.
      e.x = limit * Math.tanh(e.x / limit)
      e.z = limit * Math.tanh(e.z / limit)
      e.y = 0.38 * Math.tanh(e.y / 0.38)
      const q = body.quaternion
      body.position.copy(pivot).add(temp.set(0, waist, 0).applyQuaternion(q))
      l.position.copy(mount[0]).applyQuaternion(q).add(body.position)
      r.position.copy(mount[1]).applyQuaternion(q).add(body.position)
      if (!neck) {
        head.position.add(
          temp
            .set(0, 0.35 + waist, 0)
            .applyQuaternion(q)
            .sub(new T.Vector3(0, 0.35 + waist, 0)),
        )
        if (shirt && shirt.parent === body.parent)
          shirt.position.copy(body.position).add(temp.set(0, 0.36, 0).applyQuaternion(q))
        return
      }
      // Independently animated gaze, with the skull pivot just below the ears.
      head.position.copy(body.position).add(temp.set(0, 0.404, 0).applyQuaternion(q))
      head.position.add(temp.set(0, 0.148, 0).applyQuaternion(head.quaternion))
      const top = body.worldToLocal(head.localToWorld(temp.set(0, -0.103, -0.015)))
      neck.position.lerpVectors(base, top, 0.5)
      neck.scale.y = base.distanceTo(top) + 0.02
      neck.quaternion.setFromUnitVectors(up, top.sub(base).normalize())
    })
  })
  return () => {
    for (const update of solve) update()
  }
}
