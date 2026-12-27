import { waterLight } from '../atmosphere'
import * as T from 'three'
import { hash, mix, noise } from '../../nature/field'
import { smooth } from '../../urban/approach'

// Local metres. The walk between the fishing village, house and marsh is condensed.
export const trail = (z: number) =>
  z < -32 ? 0 : 13 * smooth(-32, 14, z) + 1.4 * Math.sin((z + 32) * 0.17)
export const pond = (x: number, z: number) =>
  Math.hypot((x - 14) * 0.82, z - 26) + noise(x * 0.22, z * 0.22) * 1.5
export const coast = (x: number, z: number) =>
  Math.max(
    Math.min(1 - Math.hypot(x / 92, (z - 16) / 76), 1 - Math.hypot(x / 117, (z - 23) / 94)),
    0.21 - Math.hypot((x + 52) / 79, (z + 64) / 67),
    0.15 - Math.hypot((x + 50) / 95, (z + 46) / 145),
  )
export function elevation(x: number, z: number) {
  const edge = coast(x, z)
  const bluff = 16 * (1 - smooth(0, 35, Math.hypot(x + 53, z + 66)))
  const relief = smooth(27, 65, Math.abs(x)) + smooth(38, 80, z)
  const peaks =
    36 * Math.exp(-((x + 24) ** 2 + (z - 61) ** 2) / 850) +
    21 * Math.exp(-((x - 52) ** 2 + (z - 37) ** 2) / 590)
  const h =
    0.85 +
    3.3 * smooth(-48, -29, z) +
    4 * smooth(-15, 8, z) +
    relief * (3 + noise(x * 0.065, z * 0.065) * 6) +
    peaks * smooth(0, 1, relief) +
    bluff
  return mix(-3, h, smooth(-0.04, 0.074, edge)) - 2.8 * (1 - smooth(9.8, 12.4, pond(x, z)))
}
// The headland joins the village behind the fish market.
export const capePath: [number, number][] = [
  [-44, -65],
  [-50, -58],
  [-50, -43],
  [-42, -34],
  [-31, -32],
  [-10, -31],
]
function capeDistance(x: number, z: number) {
  if (x > -7 || z > -27) return Infinity
  let nearest = Infinity
  for (let i = 1; i < capePath.length; i++) {
    const [a, b] = capePath[i - 1]!,
      [c, d] = capePath[i]!,
      dx = c - a,
      dz = d - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    nearest = Math.min(nearest, Math.hypot(x - a - t * dx, z - b - t * dz))
  }
  return nearest
}
export function approach(x: number, z: number) {
  return Math.min(
    capeDistance(x, z),
    Math.abs(x - trail(z)) + Math.max(0, z - 15),
    Math.hypot(x + Math.min(10, Math.max(0, -x)), z + 36 - Math.min(10, Math.max(0, -x)) * 0.5),
    Math.hypot(x + 10, Math.max(z + 25, 0, -32 - z)),
  )
}
export function surface() {
  const g = new T.PlaneGeometry(240, 240, 300, 300).rotateX(-Math.PI / 2).translate(0, 0, 10)
  const pos = g.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      h = elevation(x, z)
    pos.setY(i, h)
    const n = noise(x * 0.19, z * 0.19),
      grass = new T.Color(0x54894b).lerp(new T.Color(0xb7ce60), n)
    const path = approach(x, z)
    const c =
      h < 0.54
        ? new T.Color(0xf4da9e)
        : pond(x, z) < 12.2
          ? new T.Color(0x797448)
          : coast(x, z) < 0.06 && h > 2
            ? new T.Color(0x918a78)
            : grass.lerp(new T.Color(0xedd19a), 1 - smooth(1.05, 1.9, path + n * 0.6))
    c.multiplyScalar(0.91 + 0.15 * hash(i, 8))
    colors.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true }))
}
export function water(lake: boolean) {
  const g = new T.PlaneGeometry(lake ? 29 : 3000, lake ? 24 : 3000).rotateX(-Math.PI / 2)
  const m = new T.ShaderMaterial({
    uniforms: { earthTime: { value: 0 }, lake: { value: lake }, light: { value: 1 } },
    vertexShader: `
 varying vec3 p;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
 `,
    fragmentShader: `
 varying vec3 p;
 uniform bool lake;
 uniform float light,earthTime;
 ${waterLight}
 void main(){
 vec2 q=p.xz+vec2(.12,-.17)*earthTime*(lake?.26:1.);
 float d=distance(cameraPosition,p);
 float waves=sin(q.y*13.+sin(q.x*4.+q.y)*1.4)+sin(q.x*1.6+q.y*18.)+sin(q.y*29.-q.x*.65);
 float v=.5+.13*sin(q.x*.38+q.y*.77+sin(q.y*.7))+.13*sin(q.y*2.+q.x*.5+sin(q.x*.71+q.y*.4));
 vec3 c=lake?mix(vec3(.09,.32,.28),vec3(.39,.66,.53),v):mix(vec3(.035,.38,.62),vec3(.13,.74,.77),v);
 c=mix(c,vec3(.85,.96,1.),smoothstep(2.36,2.89,waves)*(1.-smoothstep(13.,83.,d)));
 c=waterLight(c,p,earthTime,lake?.025:.087);
 c=mix(c,vec3(.23,.52,.76),smoothstep(55.,220.,d));
 gl_FragColor=vec4(mix(c,vec3(.85,.95,1.),smoothstep(170.,720.,d))*light,1.);
 }`,
  })
  const mesh = new T.Mesh(g, m)
  if (lake) mesh.position.set(14, 7.53, 26)
  return mesh
}
