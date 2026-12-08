import * as THREE from 'three'
import { ease } from './cast'
import { v } from './escapeCamera'
import { crack, face, fingers, latch } from './emptyDoorScore.json'
import type { ReunionTunnel } from './reunionTunnel'

function ink(root: THREE.Object3D) {
  const uniforms = {
    inkAmbient: { value: new THREE.Color(0xc2c6e0) },
    inkCentre: { value: v() },
    inkAperture: { value: 0 },
    inkSize: { value: 0.15 },
  }
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshBasicMaterial)) return
    const material = node.material.clone()
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        'varying vec3 inkWorld;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\ninkWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        )
      shader.fragmentShader =
        `
        varying vec3 inkWorld;
        uniform vec3 inkAmbient;
        uniform vec3 inkCentre;
        uniform float inkAperture;
        uniform float inkSize;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 reach = (inkWorld - inkCentre) * vec3(1.0, 1.42, .81);
        float grain = .95 + .05 * sin(inkWorld.x * 20.0 + inkWorld.z * 18.0);
        float amber = (1.0 - smoothstep(inkSize * .41, inkSize, length(reach))) * inkAperture;
        outgoingLight *= inkAmbient + vec3(1.0, .53, .23) * amber * grain;
        #include <opaque_fragment>
      `,
        )
    }
    node.material = material
  })
  return uniforms
}

function floorSpill(scene: THREE.Scene) {
  const uniforms = { open: { value: 0.65 }, energy: { value: 0 } }
  const film = new THREE.PlaneGeometry(1.56, 3.55, 52, 8).rotateX(-Math.PI / 2)
  const vertices = film.attributes.position!
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    vertices.setY(i, 0.671 - 0.639 * Math.sqrt(1 - (x / 0.937) ** 2))
  }
  const board = new THREE.Mesh(
    film,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
      varying vec3 spillWorld;
      void main() {
        spillWorld = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
      fragmentShader: `
      uniform float open;
      uniform float energy;
      varying vec3 spillWorld;
      void main() {
        vec3 source = vec3(-.38, .46, -.78);
        float travel = -source.z / (spillWorld.z - source.z);
        vec2 slit = mix(source.xy, spillWorld.xy, travel);
        float grain = .96 + .04 * cos(spillWorld.z * 82.0 + spillWorld.x * 96.0);
        float left = smoothstep(-.326, -.306, slit.x);
        float right = 1.0 - smoothstep(open - .006, open + .012, slit.x);
        float bevel = 1.0 - smoothstep(.12, .51, slit.y);
        float light = left * right * bevel * exp(-1.32 * spillWorld.z) * energy;
        gl_FragColor = vec4(.87, .50, .24, light * grain);
      }
    `,
    }),
  )
  board.position.z = 1.775
  scene.add(board)
  return uniforms
}

export function emptyDoorLight(stage: ReunionTunnel) {
  const { twins, entry, light } = stage
  const kacho = ink(twins.kacho.root)
  const fugetsu = ink(twins.fugetsu.root)
  const spill = floorSpill(stage.scene)
  entry.dark.material.color.set(0x10101b)
  light.color.set(0xffbb73)
  light.position.set(-0.24, 0.34, -0.36)
  const cold = new THREE.Color(0xa9b5d1)
  const charcoal = new THREE.Color(0x20222c)
  const lamplit = new THREE.Color(0xcac6c3)
  const glass = v()
  return (t: number, hand: THREE.Vector3) => {
    const seals = ease(latch - 1.14, latch, t)
    const catches = ease(crack + 0.15, fingers + 0.1, t)
    const stepsThrough = ease(face - 0.12, face + 0.59, t)
    const rises = ease(face - 0.045, face + 0.58, t)
    const contact = ease(15.72, 17.42, t)
    const untilShut = 1 - seals
    const edge = entry.leaf.localToWorld(glass.set(-0.773, 0, 0.023))
    spill.open.value = THREE.MathUtils.clamp(edge.x + 0.021, -0.31, 0.32)
    spill.energy.value = 0.65 * untilShut + catches * (1.13 - 0.51 * contact)
    light.intensity = 2.9 * untilShut + 0.21 * catches + 1.18 * stepsThrough

    kacho.inkAmbient.value.copy(cold).lerp(charcoal, seals).lerp(lamplit, stepsThrough)
    kacho.inkCentre.value.copy(hand).add(v(0.038, -0.014, 0.013))
    kacho.inkCentre.value.lerp(twins.kacho.head.getWorldPosition(v()).add(v(0, 0.04, 0.083)), rises)
    kacho.inkSize.value = 0.112 + 0.17 * rises
    kacho.inkAperture.value =
      (1.24 * untilShut + 1.71 * catches) * (1 - 0.8 * rises - 0.11 * contact)

    fugetsu.inkAmbient.value.copy(cold)
    fugetsu.inkCentre.value.set(-0.04, 0.47, 0.49)
    fugetsu.inkSize.value = 1.16
    fugetsu.inkAperture.value = 0.29 * untilShut + 0.07 * catches + 0.43 * contact
  }
}
