import type * as Three from 'three'

const STEPS = 24
const COLOURS = [0xc6deff, 0xd5edfb, 0x9acfff, 0x66e8ad, 0xe7eeff]

interface ChainAuraFrame {
  hand: Three.Vector3
  tip: Three.Vector3
  sag: number
  stage: number
  age: number
  seconds: number
  emperor: boolean
  calm: boolean
}

export class ChainAuraView {
  private readonly ribbon: Three.Mesh<Three.BufferGeometry, Three.ShaderMaterial>
  private readonly halo: Three.Mesh<Three.PlaneGeometry, Three.ShaderMaterial>
  private readonly right: Three.Vector3
  private readonly front: Three.Vector3
  private readonly colour: Three.Color
  private readonly gold: Three.Color

  constructor(THREE: typeof Three, scene: Three.Scene) {
    this.right = new THREE.Vector3()
    this.front = new THREE.Vector3()
    this.colour = new THREE.Color()
    this.gold = new THREE.Color(0xffda73)
    const geometry = new THREE.BufferGeometry()
    const vertices = new THREE.BufferAttribute(new Float32Array((STEPS + 1) * 6), 3)
    const uv: number[] = []
    const indices: number[] = []
    for (let i = 0; i <= STEPS; i++) {
      uv.push(i / STEPS, 0, i / STEPS, 1)
      if (i < STEPS) {
        const j = i * 2
        indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2)
      }
    }
    geometry.setAttribute('position', vertices.setUsage(THREE.DynamicDrawUsage))
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    geometry.setIndex(indices)
    const material = (radial: boolean) =>
      new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          tint: { value: new THREE.Color() },
          strength: { value: 0 },
        },
        vertexShader: `
        varying vec2 point;
        void main() {
          point = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
        fragmentShader: `
        varying vec2 point;
        uniform float time;
        uniform vec3 tint;
        uniform float strength;
        void main() {
          vec2 uv = point * 2.0 - 1.0;
          float travel = point.x * 17.0 - time * 6.3;
          float wobble = sin(travel) * .10 + sin(travel * 2.37 + .9) * .045;
          float angle = atan(uv.y, uv.x);
          float billow = sin(angle * 5.0 + time * 2.8) * .075
                       + sin(angle * 8.0 - time * 4.7) * .033;
          float distanceToCore = ${radial ? 'length(uv * vec2(.91, 1.05)) + billow' : 'abs(uv.y + wobble)'};
          float fade = 1.0 - smoothstep(.10, .97, distanceToCore);
          float rim = exp(-62.0 * pow(distanceToCore - .70, 2.0));
          float edgeFade = 1.0 - smoothstep(.86, 1.02, distanceToCore);
          float envelope = ${radial ? '1.0' : 'smoothstep(0.0, .13, point.x) * (1.0 - smoothstep(.89, 1.0, point.x))'};
          float opacity = fade * ${radial ? '.22' : '.20'} + rim * ${radial ? '.23' : '.07'};
          gl_FragColor = vec4(tint, opacity * edgeFade * strength * envelope);
        }`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })
    this.ribbon = new THREE.Mesh(geometry, material(false))
    this.ribbon.frustumCulled = false
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material(true))
    this.halo.frustumCulled = false
    scene.add(this.ribbon, this.halo)
    this.hide()
  }

  update(camera: Three.Camera, frame: ChainAuraFrame) {
    const { hand, tip, stage, age } = frame
    const active = Number.isFinite(age)
    this.updateMaterials(frame, active)
    this.updateRibbon(camera, { hand, tip, sag: frame.sag, active })
    this.halo.position.copy(hand).add(tip)
    this.halo.quaternion.copy(camera.quaternion)
    this.halo.scale.setScalar(stage === 3 && active ? 0.63 : active ? 0.4 : 0.27)
  }

  private updateMaterials({ stage, age, seconds, emperor, calm }: ChainAuraFrame, active: boolean) {
    const strength = active ? Math.min(1, Math.max(0, 1.3 - age * 0.8)) : stage === 3 ? 0.25 : 0.12
    this.colour.setHex(COLOURS[stage] ?? COLOURS[0])
    if (emperor && stage !== 3) this.colour.lerp(this.gold, stage === 4 ? 0.12 : 0.25)
    for (const mesh of [this.ribbon, this.halo]) {
      mesh.visible = true
      mesh.material.uniforms.time.value = calm ? 0 : seconds
      mesh.material.uniforms.tint.value.copy(this.colour)
      mesh.material.uniforms.strength.value = strength
    }
  }

  private updateRibbon(
    camera: Three.Camera,
    { hand, tip, sag, active }: Pick<ChainAuraFrame, 'hand' | 'tip' | 'sag'> & { active: boolean },
  ) {
    this.right.copy(tip).normalize().cross(this.front.copy(camera.position).sub(hand)).normalize()
    if (this.right.lengthSq() < 0.1) this.right.set(1, 0, 0).applyQuaternion(camera.quaternion)
    const points = this.ribbon.geometry.attributes.position
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS
      const x = hand.x + tip.x * t
      const y = hand.y + tip.y * t - Math.sin(Math.PI * t) * sag
      const z = hand.z + tip.z * t
      const width = (active ? 0.065 : 0.032) * (0.3 + 0.7 * Math.sin(Math.PI * t))
      points.setXYZ(
        i * 2,
        x - this.right.x * width,
        y - this.right.y * width,
        z - this.right.z * width,
      )
      points.setXYZ(
        i * 2 + 1,
        x + this.right.x * width,
        y + this.right.y * width,
        z + this.right.z * width,
      )
    }
    points.needsUpdate = true
  }

  hide() {
    this.ribbon.visible = this.halo.visible = false
  }

  dispose() {
    for (const mesh of [this.ribbon, this.halo]) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
}
