import {
  BufferGeometry,
  Camera,
  Float32BufferAttribute,
  Mesh,
  Scene,
  ShaderMaterial,
  type WebGLRenderer,
} from 'three'
import { sample, type Anchor } from '../nature/region'
import { radius, span, vertical } from '../projection-scale'
import { regionalZoom, smooth } from '../urban/approach'
import type { Eye } from './render'
import type { Layers } from '../nature/landscape'

// The same elevation and biome samples used by the globe, with finer
// tessellation at the landing point. East is right and north is up.
export function patch(anchor: Anchor, layers: Layers, steps: number) {
  const [x, y] = anchor.at
  const positions = [],
    colors = [],
    indices = []
  const local = regionalZoom(anchor)
  const scale = local ? 0.008 : 0.065
  const coord = (i: number) => {
    const t = (i * 2) / steps - 1
    return scale * t * (0.14 + 0.86 * t * t)
  }
  for (let row = 0; row <= steps; row++) {
    for (let col = 0; col <= steps; col++) {
      const u = coord(col),
        v = coord(row)
      const point = sample(layers, x + u, y - v)
      positions.push(u, v, point.height * (1 - point.water))
      colors.push(point.r, point.g, point.b)
      if (!row || !col) continue
      const i = row * (steps + 1) + col
      indices.push(i - steps - 2, i - steps - 1, i, i - steps - 2, i, i - 1)
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('tint', new Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  return geo
}
function surface(anchor: Anchor, layers: Layers) {
  const geo = patch(anchor, layers, innerWidth < 700 ? 80 : 128)
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      scale: { value: [1, 1] },
      progress: { value: 0 },
      dark: { value: 0 },
      cloudLayer: { value: 1 },
    },
    vertexShader: `
    attribute vec3 tint;
    varying vec3 albedo;
    varying vec3 ground;
    varying vec2 atlasUV;
    uniform vec2 scale;
    uniform float progress;
    void main(){
      vec2 xy=position.xy*scale;
      float rise=position.z*.045*sin(progress*3.14159);
      atlasUV=position.xy;
      ground=vec3(xy,rise);
      albedo=tint;
      gl_Position=vec4(xy.x,xy.y+rise,0.,1.);
    }`,
    fragmentShader: `
    varying vec3 albedo;
    varying vec3 ground;
    varying vec2 atlasUV;
    uniform float progress,dark,cloudLayer;
    float vapor(vec2 p){
      vec2 f=fract(p);
      f=f*f*(3.-2.*f);
      vec2 a=floor(p);
      vec4 v=fract(sin(dot(a,vec2(13.71,37.31))+vec4(0.,13.71,37.31,51.02))*1249.17);
      return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
    }
    void main(){
      vec3 n=normalize(cross(dFdx(ground),dFdy(ground)));
      float light=.78+.38*max(0.,dot(n,normalize(vec3(-.6,.6,.65))));
      // Vary the handoff along topographic features, fixed in atlas space.
      float ridge=clamp(ground.z*16.,0.,1.);
      float coast=clamp((albedo.b-albedo.r)*2.,0.,1.);
      vec2 uv=atlasUV*310.;
      float clouds=.52*vapor(uv)+.32*vapor(uv*3.1)+.16*vapor(uv*9.7);
      float delay=.06*ridge+.09*coast+.13*clouds;
      // Obscure the atlas coastline before exposing the local geometry.
      float clearAir=smoothstep(.59+delay*.34,.68+delay*.34,progress);
      float a=1.-mix(clearAir,smoothstep(.59+delay,.81+delay*.66,progress),cloudLayer);
      float veil=smoothstep(.35,.68,progress)*cloudLayer;
      vec3 haze=mix(vec3(.48,.60,.69),vec3(.94,.97,.99),clouds);
      vec3 rgb=mix(albedo*light,haze,veil);
      gl_FragColor=vec4(rgb*(1.-.66*dark),a);
    }`,
  })
  const mesh = new Mesh(geo, material)
  mesh.frustumCulled = false
  const scene = new Scene(),
    camera = new Camera()
  scene.add(mesh)
  return { scene, camera, material, geo }
}
export function approachTerrain(anchor?: Anchor) {
  let map: ReturnType<typeof surface> | undefined
  return {
    paint(renderer: WebGLRenderer, v: Eye) {
      const level = v.level ?? 100,
        layers = anchor?.region.layers
      if (!anchor || !layers || level < 20 || level >= 31) return
      map ??= surface(anchor, layers)
      const { width, height } = renderer.domElement
      const zoom = regionalZoom(anchor) ? 36 + (level - 20) / 1.25 : level
      const r = radius({ width, height }, { zoom, x: 0, y: 0, flat: false })
      const u = map.material.uniforms
      u.scale!.value = terrainScale(anchor, r, { width, height })
      u.progress!.value = smooth(22, 31, level)
      u.dark!.value = v.darkness ?? 0
      u.cloudLayer!.value = Number(anchor.region.clouds !== false)
      const clear = renderer.autoClear
      renderer.autoClear = false
      try {
        renderer.render(map.scene, map.camera)
      } finally {
        renderer.autoClear = clear
      }
    },
    dispose() {
      map?.geo.dispose()
      map?.material.dispose()
    },
  }
}

function terrainScale(
  anchor: Anchor,
  r: number,
  { width, height }: { width: number; height: number },
) {
  const horizontal = anchor.region.flat ? 2 : span * Math.cos((0.5 - anchor.at[1]) * vertical)
  return [(2 * r * horizontal) / width, (2 * r * (anchor.region.flat ? 1.2 : vertical)) / height]
}
