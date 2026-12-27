import {
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Scene,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  SphereGeometry,
  ShaderMaterial,
  BackSide,
} from 'three'
import { hash, noise } from '../nature/field'
import { smooth } from '../urban/approach'
import type { City } from '../urban/city'
import { grove as wildTrees, openAir } from './exterior'
import type { GroundKind } from '../terrain'
import { planting } from './planting'

function palette(city: City, kind: GroundKind) {
  const { maritime: coastal, seed } = city.s
  const arid = kind === 'desert' || [60, 61, 62, 102].includes(seed)
  const low = new Color(arid ? '#845442' : coastal ? '#245756' : '#294a3a')
  const high = new Color(arid ? '#edbd80' : kind === 'marsh' ? '#759260' : '#9caa78')
  const relief =
    kind === 'marsh'
      ? 68
      : arid
        ? 188
        : [28, 36, 122].includes(seed)
          ? 660
          : 260 + hash(seed, 12) * 175
  return { low, high, relief, coastal, seed }
}
function foothills(city: City, kind: GroundKind) {
  const { low, high, relief, coastal, seed } = palette(city, kind)
  const shift = hash(seed, 23) * 90
  const snow = new Color('#e1e9ed'),
    bank = new Color('#c6bc90')
  const river = kind !== 'desert' && kind !== 'deck'
  const mesh = new PlaneGeometry(4000, 4000, 180, 180)
  mesh.rotateX(-Math.PI / 2)
  mesh.translate(200, 0, 200)
  const pos = mesh.getAttribute('position')
  const colors: number[] = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i)
    const edge = Math.max(Math.abs(x - 200), Math.abs(z - 200))
    const rise = smooth(252, 832, edge)
    const shore = coastal ? x - 80 - rise * 230 * (noise(z / 185, 14) - 0.5) : Infinity
    const channel = river
      ? Math.abs(z - 840 - 120 * Math.sin(x / 280 + shift) - 37 * Math.sin(x / 97)) - 24
      : Infinity
    const water = Math.min(shore, channel)
    const wet = water < 0
    const h =
      noise(x / 340 + shift, z / 340) * 0.58 +
      noise(x / 95, z / 95 + shift) * 0.32 +
      noise(x / 47 + shift, z / 47) * 0.1
    const ridge = 1 - Math.abs(2 * noise(x / 230, z / 230 + shift) - 1)
    const y = rise * (h * 0.62 + ridge ** 3 * 0.38) * relief * smooth(0, 170, water) - 1.1
    pos.setY(i, wet ? -1.5 : y)
    const c = wet
      ? new Color('#14536a').lerp(new Color('#358d98'), h * 0.6)
      : low
          .clone()
          .lerp(high, h)
          .lerp(bank, 1 - smooth(0, 32, water))
          .lerp(snow, smooth(320, 460, y))
    colors.push(c.r, c.g, c.b)
  }
  mesh.setAttribute('color', new Float32BufferAttribute(colors, 3))
  mesh.computeVertexNormals()
  return new Mesh(mesh, new MeshLambertMaterial({ vertexColors: true, flatShading: true }))
}
function trees(city: City, kind: GroundKind) {
  const points = openAir(kind) ? wildTrees(city, kind) : planting(city)
  const leaves = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    new MeshLambertMaterial({ flatShading: true }),
    points.length,
  )
  const matrix = new Matrix4()
  const shade = new Color(kind === 'marsh' ? '#254139' : city.s.maritime ? '#195249' : '#234732')
  const sun = new Color(kind === 'marsh' ? '#98a65e' : city.s.maritime ? '#83b859' : '#9ab554')
  let count = 0
  for (const { x, z, seed } of points) {
    const r = city.s.village || openAir(kind) ? 2 + seed * 2.7 : 1 + seed
    matrix.makeScale(r, (kind === 'woods' ? 1.75 : 1.15) * r, r)
    matrix.setPosition(x, 2.1 + r, z)
    leaves.setMatrixAt(count, matrix)
    leaves.setColorAt(count++, shade.clone().lerp(sun, seed * 0.8))
  }
  leaves.count = count
  leaves.castShadow = true
  return leaves
}
function atmosphere() {
  const mat = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: { night: { value: 0 }, rain: { value: 0 } },
    vertexShader: `varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;uniform float night;uniform float rain;
      void main(){
        vec3 d=normalize(dir);
        float sun=max(dot(d,normalize(vec3(.48,.57,-.66))),0.);
        vec3 sky=mix(vec3(.76,.85,.87),vec3(.09,.36,.64),pow(max(d.y,0.),.55));
        sky+=vec3(1.,.79,.52)*(.35*pow(sun,18.)+pow(sun,480.));
        sky=mix(sky,vec3(.43,.51,.56),rain*.85);
        gl_FragColor=vec4(mix(sky,vec3(.012,.029,.08),night),1.);
      }`,
  })
  return new Mesh(new SphereGeometry(3500, 24, 16), mat)
}
export function landscape(scene: Scene, city: City & { kind?: GroundKind }) {
  const kind = city.kind ?? 'town'
  const land = foothills(city, kind),
    grove = trees(city, kind),
    sky = atmosphere()
  land.visible = kind !== 'deck' && city.s.seed !== 77
  scene.add(land, grove, sky)
  return {
    light(night: number, rain: number) {
      sky.material.uniforms.night!.value = Number(night)
      sky.material.uniforms.rain!.value = Number(rain)
    },
    dispose() {
      grove.dispose()
      for (const mesh of [land, grove, sky]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
  }
}
