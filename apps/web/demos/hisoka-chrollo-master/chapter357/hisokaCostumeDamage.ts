import * as T from 'three'
import {
  bruising,
  fill,
  grain,
  meshes,
  overlay,
  type Built,
  type Paint,
  type Point,
} from './hisokaDamage'

export function textureWipe(material: T.MeshBasicMaterial) {
  const progress = { value: 0 }
  material.customProgramCacheKey = () => 'hisoka-texture-surprise'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTextureWipe = progress
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vTextureWipe;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvTextureWipe = uv;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vTextureWipe; uniform float uTextureWipe;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
       float mark = (1.0 - vTextureWipe.y) * .81 + vTextureWipe.x * .19;
       float front = uTextureWipe * 1.18 - .09 - mark;
       float edge = exp(-abs(front) * 66.0) * smoothstep(.04, .20, uTextureWipe);
       diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .57, .68), edge * .72);
       diffuseColor.a *= 1.0 - smoothstep(-.046, .026, front);`,
      )
  }
  return progress
}

function tear(seed: number, spread: number): Paint {
  return (ctx) => {
    bruising(ctx, [0.49, 0.52], 0.47)
    const points: Point[] = Array.from({ length: 67 }, (_, i) => {
      const a = (i * Math.PI * 2) / 67
      const noise = Math.sin(i * 2.13 + seed) * 0.018 + Math.cos(i * 3.37 - seed) * 0.013
      const r = 0.27 + Math.sin(a * 3 + seed) * 0.065 + Math.cos(a * 5 + seed) * 0.034 + noise
      return [0.49 + r * Math.cos(a) * spread, 0.52 + r * Math.sin(a)]
    })
    fill(ctx, points, '#ac9d91')
    ctx.save()
    ctx.translate(0.023, 0.02)
    ctx.scale(0.945, 0.941)
    fill(ctx, points, '#322730')
    ctx.restore()
    for (let i = 0; i < 31; i++) {
      const [x, y] = points[(i * 19 + seed * 7) % points.length]
      const length = 0.014 + (i % 6) * 0.004
      ctx.strokeStyle = i % 3 ? '#77707983' : '#bba899b6'
      ctx.lineWidth = 0.002 + (i % 4) * 0.0007
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + length * Math.sin(i * 4), y + length * Math.cos(i * 8))
      ctx.stroke()
    }
    grain(ctx)
  }
}

export function jaw(ctx: CanvasRenderingContext2D) {
  fill(
    ctx,
    [
      [0.025, 0.59],
      [0.13, 0.37],
      [0.23, 0.25],
      [0.54, 0.19],
      [0.72, 0.23],
      [0.94, 0.38],
      [0.985, 0.6],
      [0.84, 0.73],
      [0.69, 0.83],
      [0.3, 0.77],
      [0.1, 0.68],
    ],
    '#4a2531',
  )
  fill(
    ctx,
    [
      [0.14, 0.52],
      [0.25, 0.39],
      [0.57, 0.33],
      [0.74, 0.38],
      [0.89, 0.5],
      [0.78, 0.64],
      [0.56, 0.72],
      [0.31, 0.69],
      [0.19, 0.62],
    ],
    '#221a25',
  )
  for (let i = 0; i < 7; i++) {
    const x = 0.19 + 0.091 * i
    const y = 0.401 + 0.035 * Math.cos((i + 1) * 0.82)
    ctx.fillStyle = i % 3 === 0 ? '#ab9990' : '#d4b9a9'
    ctx.beginPath()
    ctx.roundRect(x, y, 0.078, 0.204 - (i % 2) * 0.041, 0.025)
    ctx.fill()
  }
}

export function costumeDamage(rig: Built['rig']) {
  const cloth = meshes(rig.torso, (mesh) => !mesh.name.includes('neck'))
  const waistcoat = overlay(rig.torso, {
    name: 'ragged-waistcoat',
    bounds: [-0.005, 0.194, 0.52, 0.38],
    targets: cloth,
    paint: tear(2, 1.17),
  })
  const side = overlay(rig.torso, {
    name: 'scorched-side-panel',
    bounds: [0.129, -0.13, 0.174, 0.236],
    targets: cloth,
    paint: tear(3, 0.8),
  })
  const trousers = rig.legs.map((leg, i) => {
    const thigh = leg.children[0]
    return overlay(leg, {
      name: `torn-trouser-${i}`,
      bounds: [0, -0.347, 0.186, 0.173],
      targets: meshes(thigh),
      paint: tear(5 + i, 1.03),
    })
  })
  const sleeves = rig.arms.map((arm, i) => {
    return overlay(arm, {
      name: `scorched-sleeve-${i}`,
      bounds: [0.006, -0.125, 0.133, 0.207],
      targets: meshes(arm.children[0]),
      paint: tear(9 + i, 0.88),
    })
  })
  return [waistcoat, side, ...trousers, ...sleeves]
}
