import * as T from 'three'
import type { CombatState, CombatEvent } from '$lib/combat/types'
import { light } from './energy'
import { clamp } from './curves'

const yellow = 0xffbb4f
const heights = { head: 1.55, torso: 1.08, arms: 1.22, legs: 0.48 }
const bright = {
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
  side: T.DoubleSide,
}
function streaks() {
  const group = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 4),
    new T.MeshBasicMaterial({ ...bright, color: yellow }),
    56,
  )
  group.frustumCulled = false
  const temp = new T.Object3D()
  const up = new T.Vector3(0, 1, 0)
  const directions = Array.from({ length: group.count }, (_, i) => {
    const y = ((i + 0.5) * 2) / group.count - 1
    const r = Math.sqrt(1 - y * y)
    return new T.Vector3(r * Math.cos(i * 2.399), y, r * Math.sin(i * 2.399))
  })
  function update(t: number, force: number) {
    const radius = (1 - (1 - t) ** 3) * force
    for (const [i, d] of directions.entries()) {
      const k = (i * 0.618) % 1
      const width = 0.0038 + 0.009 * k
      temp.quaternion.setFromUnitVectors(up, d)
      temp.position.copy(d).multiplyScalar((0.32 + 1.12 * k) * radius + 0.05)
      temp.position.y -= t * t * 0.6
      temp.scale.set(width, (0.08 + 0.49 * k) * (1 - t) * force, width)
      temp.updateMatrix()
      group.setMatrixAt(i, temp.matrix)
    }
    group.instanceMatrix.needsUpdate = true
    group.material.opacity = 0.72 * (1 - t * t)
  }
  return { group, update }
}
export function flash(map: T.Texture) {
  const root = new T.Group()
  const burst = streaks()
  const rim = new T.Mesh(
    new T.RingGeometry(0.97, 1, 76),
    new T.MeshBasicMaterial({ ...bright, color: yellow }),
  )
  const glare = light(map, yellow, 1)
  const core = light(map, 0xfffcde, 1)
  const shine = new T.PointLight(yellow, 0, 3.8)
  root.add(burst.group, rim, glare, core)
  let last: CombatEvent | undefined
  function locate(state: CombatState, e: CombatEvent, ground: number) {
    last = e
    const foe = state[e.attacker === 'player' ? 'opponent' : 'player']
    const [x, z] = foe.position
    const start = state[e.attacker].position
    const yaw = Math.atan2(start[0] - x, start[1] - z)
    const ink = e.parried
      ? 0x69f3ff
      : e.impact === 'blocked'
        ? 0xc5ddff
        : e.technique === 'hatsu'
          ? 0xff5285
          : yellow
    root.position.set(
      x + Math.sin(yaw) * 0.23,
      ground + foe.height + heights[e.zone],
      z + Math.cos(yaw) * 0.23,
    )
    shine.position.copy(root.position)
    rim.rotation.set(0, yaw, 0)
    for (const m of [burst.group.material, rim.material, glare.material, shine]) m.color.setHex(ink)
  }
  function update(state: CombatState, ground: number, calm: boolean) {
    const e = state.lastEvent
    root.visible = false
    shine.intensity = 0
    if (!e || e.impact === 'miss') return
    const t = clamp((state.clock - e.at) / 0.4)
    if (t >= 1) return
    if (e !== last) locate(state, e, ground)
    const force = (e.impact === 'blocked' ? 0.61 : e.points > 1 ? 1.26 : 0.9) * (calm ? 0.45 : 1)
    root.visible = true
    burst.update(t, force)
    rim.scale.setScalar((0.12 + Math.sqrt(t) * 0.83) * force)
    rim.material.opacity = (1 - t) ** 2
    glare.scale.setScalar(force * (1.22 - t * 0.3))
    glare.material.opacity = 0.73 * (1 - t) ** 3
    core.scale.setScalar(force * 0.71 * (1 - t))
    core.material.opacity = (1 - t) ** 2
    shine.intensity = calm ? 0 : 1.65 * force * (1 - t) ** 4
  }
  return { root, shine, update }
}

export function slash(tint: number) {
  const blade = new T.Mesh(
    new T.RingGeometry(0.84, 1, 45, 1, 0.05, 2.54),
    new T.ShaderMaterial({
      ...bright,
      uniforms: { tint: { value: new T.Color(tint) }, alpha: { value: 0 } },
      vertexShader: `varying vec2 arc;void main(){arc=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 arc;uniform float alpha;uniform vec3 tint;void main(){
    float rim=smoothstep(.84,.99,length(arc));
    gl_FragColor=vec4(mix(tint,vec3(1.),rim*rim),alpha*rim*max(0.,arc.y));
    #include <colorspace_fragment>
  }`,
    }),
  )
  return {
    blade,
    update: (reach: number, high: number, left: boolean) => {
      blade.visible = reach > 0.03
      blade.position.set(0, 1.14 + high, 0.08)
      blade.rotation.set(1.48, (left ? -1 : 1) * (0.32 - reach * 0.36), left ? 0.35 : -0.41)
      blade.material.uniforms.alpha.value = reach * 0.91
    },
  }
}
