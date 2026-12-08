import * as T from 'three'
import { actor, receiveLight, stage } from './stage'

const ease = T.MathUtils.smoothstep

const portraits = [
  { id: 'prince-benjamin', color: 0xcbb190, turn: 0.21 },
  { id: 'prince-camilla', color: 0xe9c69e, turn: 0.12 },
  { id: 'prince-zhanglei', color: 0xd9a869, turn: -0.08 },
  { id: 'prince-tserriednich', color: 0xd75c59, turn: -0.12 },
  { id: 'prince-halkenburg', color: 0x8db8c3, turn: -0.17 },
]

function shaft(color: number) {
  const mesh = new T.Mesh(
    new T.CylinderGeometry(0.034, 0.43, 2.25, 30, 1, true),
    new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(color) }, strength: { value: 0 } },
      vertexShader: `
        varying vec2 beamUV;
        void main() {
          beamUV = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec2 beamUV;
        uniform vec3 tint;
        uniform float strength;
        void main() {
          float falloff = smoothstep(0.0, 0.38, beamUV.y) * pow(beamUV.y, 1.35);
          gl_FragColor = vec4(tint, falloff * strength);
        }`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  return mesh
}

export function princes() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x09090d)
  const fronts = new T.DirectionalLight(0xcab4ad, 0.68)
  fronts.position.set(0, 1.65, 3.1)
  scene.add(fronts, new T.HemisphereLight(0xb9a7a4, 0x211c23, 0.55))
  const cast = portraits.map(({ id, color, turn }, i) => {
    const x = (i - 2) * 0.79
    const model = actor(scene, { id, position: [x, 0, 0], heading: turn })
    receiveLight(model.root)
    const head = model.head.getWorldPosition(new T.Vector3())
    const light = new T.SpotLight(color, 18, 8, 0.27, 0.62, 1.4)
    light.position.set(x - 0.14, 3.15, 0.59)
    light.target.position.set(x, head.y - 0.11, 0.0)
    const beam = shaft(color)
    beam.position.set(x - 0.04, 2.12, -0.3)
    beam.rotation.z = -(i - 2) * 0.028
    scene.add(light, light.target, beam)
    return { model, light, beam }
  })
  return stage(
    scene,
    {
      camera: [-0.16, 1.3, 3.32],
      target: [0, 1.66, 0],
      lens: 29,
      move: [0.24, 0.045, -0.11],
    },
    (t) => {
      cast.forEach(({ model, light, beam }, index) => {
        model.update(t)
        const cue = ease(t, index * 0.17 - 0.12, index * 0.17 + 0.26)
        model.head.rotation.x += (0.08 - index * 0.015) * cue
        model.head.rotation.y += (index - 2) * 0.055 * cue
        light.intensity = 3.2 + 19.5 * cue
        beam.material.uniforms.strength.value = 0.065 + 0.18 * cue
      })
    },
  )
}
