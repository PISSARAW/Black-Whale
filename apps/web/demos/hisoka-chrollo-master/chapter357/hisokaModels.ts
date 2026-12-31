import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GUM_PROSTHESIS_COLOUR } from '@black-whale/clash/gumProsthesisAppearance'
import type { makeFilmFigure } from '../filmCast'
import { HISOKA_LEFT, HISOKA_RIGHT } from './hisokaBlocking'
import { damagePresentation } from './hisokaDamage'
import { appearanceAt, repairAt, textureAt } from './powerTiming'
import type { Actor357 } from './types'

type HisokaFigure = ReturnType<typeof makeFilmFigure>

const ease = (t: number, first: number, last: number) => T.MathUtils.smoothstep(t, first, last)
type Appearance = ReturnType<typeof appearanceAt>

const vertexHeader = `attribute float aGumDistance;
  varying float vGumDistance;
  varying vec3 vGumNormal;`

const fragmentHeader = `varying float vGumDistance;
  varying vec3 vGumNormal;
  uniform float uGumGrowth;
  uniform float uTextureSurprise;
  uniform vec3 uGumColour;
  uniform bool uGumInk;`

const prostheticSurface = `
  if (vGumDistance > uGumGrowth) discard;
  if (!uGumInk && uTextureSurprise < 1.0) {
    float advance = uTextureSurprise * 1.09 - .068;
    float cover = smoothstep(-.055, .016, advance - vGumDistance);
    float angle = max(0.0, dot(normalize(vGumNormal), normalize(vec3(-.32, .64, .69))));
    vec3 rubber = uGumColour * mix(.72, 1.02, angle);
    float tip = 1.0 - smoothstep(.002, .048, uGumGrowth - vGumDistance);
    float edge = exp(-abs(advance - vGumDistance) * 54.0) * smoothstep(.012, .14, uTextureSurprise);
    rubber += vec3(.23, .105, .183) * max(edge, tip * (1.0 - step(.999, uGumGrowth)));
    outgoingLight = mix(rubber, outgoingLight, cover);
  }`

type GumUniforms = ReturnType<typeof gumUniforms>
function gumUniforms() {
  return {
    uGumGrowth: { value: 1 },
    uTextureSurprise: { value: 1 },
    uGumColour: { value: new T.Color(GUM_PROSTHESIS_COLOUR) },
  }
}

function gumMaterial(original: T.Material, uniforms: GumUniforms) {
  const material = original.clone()
  const ink = original.side === T.BackSide
  material.customProgramCacheKey = () => 'hisoka357-prosthetic-surface'
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uGumInk: { value: ink } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${vertexHeader}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vGumDistance = aGumDistance;
        vGumNormal = normalMatrix * normal;`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${fragmentHeader}`)
      .replace('#include <opaque_fragment>', `${prostheticSurface}\n#include <opaque_fragment>`)
  }
  return material
}

function skinMeshes(root: T.Object3D) {
  const meshes: T.Mesh[] = []
  root.traverse((node) => {
    if ((node as T.Mesh).isMesh) meshes.push(node as T.Mesh)
  })
  return meshes
}

function finger(length: number, width: number, x: number) {
  const edge = -0.03 - length
  const profiles = [
    [0, 0],
    [0.67, 0.055],
    [0.88, 0.14],
    [1, 0.4],
    [0.92, 0.55],
    [0.99, 0.73],
    [1.04, 1.03],
    [0, 1.05],
  ]
  const sections = profiles.map(
    ([radius, ratio]) => new T.Vector2(radius * width, edge + ratio * length),
  )
  const geometry = new T.LatheGeometry(sections, 12).scale(1, 1, 1.21)
  const vertices = geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const curl = ease(-vertices.getY(i), 0.025, 0.085) * 0.009
    vertices.setXYZ(i, vertices.getX(i) + x, vertices.getY(i), vertices.getZ(i) + curl)
  }
  geometry.computeVertexNormals()
  return geometry.toNonIndexed()
}

/** Use a continuous shell along each finger so the forming gum has no floating joints. */
function prostheticHand() {
  const palm = new T.Shape()
  palm.moveTo(-0.031, -0.032)
  palm.quadraticCurveTo(-0.044, -0.012, -0.038, 0.036)
  palm.quadraticCurveTo(-0.026, 0.059, 0, 0.062)
  palm.quadraticCurveTo(0.026, 0.059, 0.038, 0.036)
  palm.quadraticCurveTo(0.044, -0.012, 0.031, -0.032)
  palm.closePath()
  const fleshy = new T.ExtrudeGeometry(palm, {
    depth: 0.038,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    curveSegments: 5,
  }).translate(0, 0, -0.019)
  const wrist = new T.SphereGeometry(1, 12, 8)
    .scale(0.028, 0.029, 0.021)
    .translate(0, 0.052, 0)
    .toNonIndexed()
  const lengths = [0.047, 0.059, 0.055, 0.041]
  const widths = [0.0085, 0.0095, 0.009, 0.0078]
  return mergeGeometries([
    fleshy,
    wrist,
    ...lengths.map((length, i) => finger(length, widths[i], (i - 1.5) * 0.019)),
  ])
}

/** Distances live in the original joint's bind pose, across all its articulated surfaces. */
function limbSamples(joint: T.Object3D) {
  joint.updateWorldMatrix(true, true)
  const inverse = joint.matrixWorld.clone().invert()
  const point = new T.Vector3()
  return skinMeshes(joint).map((mesh) => {
    const relative = new T.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld)
    const vertices = mesh.geometry.getAttribute('position')
    const distances = new Float32Array(vertices.count)
    let first = Infinity
    let last = -Infinity
    for (let i = 0; i < vertices.count; i++) {
      const distance = -point.fromBufferAttribute(vertices, i).applyMatrix4(relative).y
      distances[i] = distance
      first = Math.min(first, distance)
      last = Math.max(last, distance)
    }
    return { mesh, distances, first, last }
  })
}

function attachProsthesis(joint: T.Object3D) {
  const uniforms = gumUniforms()
  const samples = limbSamples(joint)
  const first = Math.min(...samples.map((sample) => sample.first))
  const last = Math.max(...samples.map((sample) => sample.last))
  for (const { mesh, distances } of samples) {
    const geometry = mesh.geometry.clone()
    geometry.setAttribute(
      'aGumDistance',
      new T.BufferAttribute(
        distances.map((value) => (value - first) / (last - first)),
        1,
      ),
    )
    mesh.geometry = geometry
    const materials = mesh.material
    mesh.material = Array.isArray(materials)
      ? materials.map((material) => gumMaterial(material, uniforms))
      : gumMaterial(materials, uniforms)
  }
  return uniforms
}

function cutSurface() {
  const geometry = new T.SphereGeometry(1, 23, 12)
  const vertices = geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    const y = vertices.getY(i)
    const z = vertices.getZ(i)
    const variation =
      1 + 0.115 * Math.sin(Math.atan2(x, z) * 7 + 0.6) + 0.042 * Math.cos(z * 24 + x * 11)
    vertices.setXYZ(i, x * variation, y + 0.3 * x * z, z * variation)
  }
  geometry.computeVertexNormals()
  return geometry
}

const stumpGeometry = cutSurface()
const sealedSkin = new T.MeshBasicMaterial({ color: 0x592f3b })
const gumSeal = new T.MeshBasicMaterial({ color: GUM_PROSTHESIS_COLOUR })
const underCuff = new T.MeshBasicMaterial({ color: 0x4b343a })

function stump(joint: T.Object3D, shape: { scale: [number, number, number]; y: number }) {
  const fixture = new T.Group()
  const inset = new T.Mesh(stumpGeometry, underCuff)
  inset.scale.set(shape.scale[0] * 1.05, shape.scale[1] * 0.78, shape.scale[2] * 1.04)
  inset.position.y = shape.y + 0.012
  const seal = new T.Mesh(stumpGeometry, sealedSkin)
  seal.scale.set(...shape.scale)
  seal.position.y = shape.y
  fixture.add(inset, seal)
  joint.parent!.add(fixture)
  return { fixture, seal }
}

function limb(joint: T.Object3D, closure: { scale: [number, number, number]; y: number }) {
  const transition = attachProsthesis(joint)
  const { fixture: cap, seal } = stump(joint, closure)
  joint.userData.gumSupportId = '357-hisoka-rubber-support'
  return {
    frame(state: Appearance) {
      joint.visible = state.growth > 0.012
      cap.visible = state.growth < 0.12
      cap.position.copy(joint.position)
      cap.quaternion.copy(joint.quaternion)
      cap.scale.copy(joint.scale)
      seal.material = state.sealed > 0.5 ? gumSeal : sealedSkin
      transition.uGumGrowth.value = state.growth
      transition.uTextureSurprise.value = state.finish
    },
  }
}

/** Keep the original hands, knee, foot and appearance as the animated rig contract. */
export function makeHisokaInjuries(built: HisokaFigure) {
  const left = built.joints.hands[HISOKA_LEFT] as T.Mesh
  const skin = left.isMesh ? prostheticHand() : null
  if (skin) left.geometry = skin
  const hand = limb(left, { scale: [0.029, 0.013, 0.029], y: 0.026 })
  const leg = limb(built.joints.knees[HISOKA_RIGHT], { scale: [0.069, 0.019, 0.061], y: 0.016 })
  const paintDamage = damagePresentation(built)
  return {
    frame(cue: Actor357, t: number, scorched = true) {
      if (cue.repair) {
        const state = repairAt(cue.repair, t)
        hand.frame(state.hand)
        leg.frame(state.foot)
        paintDamage(
          state.face,
          {
            face: state.face.finish,
            neck: state.face.finish,
            hand: state.hand.finish,
            foot: state.foot.finish,
          },
          scorched,
        )
        return
      }
      const state = appearanceAt(cue, t)
      const texture = textureAt(cue, t)
      hand.frame({ ...state, finish: texture.hand })
      leg.frame({ ...state, finish: texture.foot })
      paintDamage(state, texture)
    },
  }
}
