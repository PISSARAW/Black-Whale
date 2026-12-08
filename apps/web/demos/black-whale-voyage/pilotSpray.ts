import * as THREE from 'three'

const count = 166
const material = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { pulse: { value: 0 } },
  vertexShader: `
    attribute float glimmer;
    varying float alpha;
    void main() {
      vec4 view = modelViewMatrix * vec4(position, 1.);
      gl_Position = projectionMatrix * view;
      gl_PointSize = clamp((8. + 10.*glimmer)/(-view.z), 1., 4.25);
      alpha = glimmer;
    }`,
  fragmentShader: `
    uniform float pulse;
    varying float alpha;
    void main() {
      float radius = length(gl_PointCoord - .5);
      float soft = 1.-smoothstep(.13,.5,radius);
      gl_FragColor = vec4(vec3(.81,.90,.93),soft*alpha*pulse);
    }`,
})

export function pilotSpray() {
  const positions = new Float32Array(count * 3)
  const glimmer = Float32Array.from({ length: count }, (_, n) => 0.32 + 0.65 * ((n * 0.618034) % 1))
  const geometry = new THREE.BufferGeometry()
  const points = new THREE.BufferAttribute(positions, 3)
  geometry.setAttribute('position', points)
  geometry.setAttribute('glimmer', new THREE.BufferAttribute(glimmer, 1))
  const mesh = new THREE.Points(geometry, material)
  mesh.frustumCulled = false
  mesh.visible = false
  const direction = new THREE.Vector3()
  const ray = new THREE.Vector3()

  function scatter(camera: THREE.Camera, local: number, breakTime: number) {
    const age = local - breakTime
    material.uniforms.pulse!.value =
      THREE.MathUtils.smoothstep(age, -0.27, 0.025) *
      (1 - THREE.MathUtils.smoothstep(age, 0.32, 1.04))
    for (let i = 0; i < count; i++) {
      const t = Math.max(0, age + 0.29 - 0.15 * ((i * 0.131067) % 1))
      const x = 0.46 + 0.6 * ((i * 0.754878) % 1) - t * (0.16 + 0.42 * ((i * 0.87363) % 1))
      const y = -0.83 + t * (0.41 + 1.01 * ((i * 0.56984) % 1)) - 0.64 * t * t
      direction.set(x, y, 0.9).unproject(camera).sub(camera.position).normalize()
      ray.copy(camera.position).addScaledVector(direction, 5 + ((i * 3.13) % 12))
      points.setXYZ(i, ray.x, ray.y, ray.z)
    }
    points.needsUpdate = true
  }
  function splash(at: THREE.Vector3, age: number) {
    mesh.visible = age >= 0 && age < 0.9
    if (!mesh.visible) return
    material.uniforms.pulse!.value =
      THREE.MathUtils.smoothstep(age, 0, 0.12) * (1 - THREE.MathUtils.smoothstep(age, 0.32, 0.9))
    for (let i = 0; i < count; i++) {
      const direction = i * 2.399963
      const spread = 0.3 + age * (2 + 5 * glimmer[i])
      points.setXYZ(
        i,
        at.x + Math.cos(direction) * spread,
        0.45 + age * (2.6 + 4.1 * ((i * 0.741) % 1)) - 6.7 * age * age,
        at.z + Math.sin(direction) * spread,
      )
    }
    points.needsUpdate = true
  }
  function crest(center: THREE.Vector3, age: number) {
    mesh.visible = age > -0.25 && age < 1.65
    if (!mesh.visible) return
    material.uniforms.pulse!.value =
      THREE.MathUtils.smoothstep(age, -0.25, 0.1) * (1 - THREE.MathUtils.smoothstep(age, 0.5, 1.65))
    for (let i = 0; i < count; i++) {
      const delay = ((i * 0.56984) % 1) * 0.51
      const t = Math.max(0, age + 0.25 - delay)
      const across = (i * 0.75488) % 1
      points.setXYZ(
        i,
        center.x + across * across * 4 - t * (2 + 5.6 * glimmer[i]),
        center.y + t * (3.4 + 8.3 * across) - 5.7 * t * t,
        center.z + ((i % 19) - 9) * 0.76 + t * (across - 0.29) * 8.1,
      )
    }
    points.needsUpdate = true
  }
  return { mesh, scatter, splash, crest }
}
