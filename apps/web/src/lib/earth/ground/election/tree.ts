import * as T from 'three'
import type { ViewStop } from '../originals'
import { type SetPiece, hash, tree, tau, wood, cream, iron } from '../exam/kit'
const summit = 1784
const bark = 0x5b483b
export const treeStops: ViewStop[] = [
  { label: ['Panorama', 'Panorama'], x: 0, z: -1793, yaw: 0, look: -0.245 },
  { label: ['Tree base', 'Pied de l’arbre'], x: 0, z: -188, yaw: 0, look: -0.42 },
  { label: ['500 m platform', 'Palier à 500 m'], x: 0, z: -86.6, yaw: 2.37, look: 0.23 },
  { label: ['Summit · 1,784 m', 'Sommet · 1 784 m'], x: 0, z: -12, yaw: 0, look: -0.09 },
]
function trunk(p: SetPiece) {
  const g = new T.CylinderGeometry(11, 60, summit, 128, 100, true)
  const pos = g.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) + summit / 2,
      a = Math.atan2(pos.getX(i), pos.getZ(i)),
      t = y / summit
    const flute =
      Math.sin(a * 19 + t * 7) * 0.055 +
      Math.sin(a * 37 + t * 11) * 0.047 +
      Math.sin(a * 9 - t * 8) * 0.04
    const r = 1 + flute + 0.63 * Math.exp(-y / 55)
    pos.setXYZ(i, pos.getX(i) * r, y, pos.getZ(i) * r)
    colors.push(...new T.Color(bark).multiplyScalar(1 + flute * 3.9 + 0.2 * hash(i, 8)).toArray())
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  p.root.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })))
  for (let i = 0; i < 29; i++) {
    const a = (i * tau) / 29,
      r = 118 + hash(i, 0) * 45
    if (Math.cos(a) < -0.965) continue
    p.beam([Math.sin(a) * 48, 89, Math.cos(a) * 48], [Math.sin(a) * r, -6, Math.cos(a) * r], {
      radius: 18,
      color: 0x64503b,
      tip: 0,
    })
  }
}
function branches(p: SetPiece, y: number, r: number) {
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4 + y,
      l = r * (0.55 + hash(y, j) * 0.45),
      x = Math.sin(a) * l,
      z = Math.cos(a) * l,
      h = y + r * (0.29 + hash(j, y) * 0.22)
    p.beam([0, y, 0], [x * 0.45, y + r * 0.24, z * 0.45], { radius: r * 0.055, color: bark })
    p.beam([x * 0.45, y + r * 0.24, z * 0.45], [x, h, z], {
      radius: r * 0.054,
      color: bark,
      tip: 0,
    })
    for (let k = 0; k < 11; k++) {
      const b = k * 2.4,
        d = r * 0.26 * hash(j, k)
      p.add('leaf', [x + Math.sin(b) * d, h + hash(k, j) * r * 0.092, z + Math.cos(b) * d], {
        size: [r * 0.24, r * (0.09 + hash(j, k) * 0.09), r * 0.23],
        color: [0x295747, 0x437956, 0x719649, 0x5a8952][k % 4]!,
        rotation: [0, b, 0],
      })
    }
  }
}
function cloudLayer(p: SetPiece, altitude: number) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { light: { value: 1 } },
    vertexShader: `
    varying vec3 world;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    varying vec3 world;
    uniform float light;
    float rand(vec2 v){return fract(sin(dot(v,vec2(17.37,49.12)))*43247.32);}
    float noise(vec2 v){
      vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
      return mix(mix(rand(i),rand(i+vec2(1.,0.)),f.x),mix(rand(i+vec2(0.,1.)),rand(i+1.),f.x),f.y);
    }
    void main(){
      vec2 q=world.xz/vec2(420.,260.)+world.y*.03;
      float n=.5*noise(q)+.26*noise(q*2.7)+.16*noise(q*5.7)+.08*noise(q*13.);
      float opacity=smoothstep(.43,.68,n)*smoothstep(220.,580.,length(world.xz));
      vec3 cloud=mix(vec3(.68,.81,.9),vec3(1.,.99,.96),smoothstep(.42,.75,n));
      gl_FragColor=vec4(cloud*light,opacity*.86*(1.-smoothstep(2800.,5800.,distance(cameraPosition,world))));
    }`,
  })
  const layer = new T.Mesh(new T.PlaneGeometry(10500, 10500), mat)
  layer.rotation.x = -Math.PI / 2
  layer.position.y = altitude
  p.root.add(layer)
}
function landscape(p: SetPiece) {
  p.base(0x578966, 0, 10500)
  p.mist = 5200
  for (let i = 0; i < 870; i++) {
    const a = i * 2.4,
      r = 225 + hash(i, 6) * 1760
    p.add('leaf', [r * Math.sin(a), 0, r * Math.cos(a)], {
      size: [75, 20 + hash(i, 4) * 62, 67],
      color: i % 2 ? 0x40755a : 0x61955d,
    })
  }
  for (let i = 0; i < 190; i++) {
    const a = i * 2.4,
      r = 490 + hash(i, 7) * 3510,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r
    if (Math.abs(x) < 430 && z < 0) continue
    p.add('leaf', [x, -85, z], {
      size: [430, 150 + hash(i, 4) * 400, 420],
      color: i % 2 ? 0x48796e : 0x52847a,
      rotation: [0, a, 0],
    })
  }
  cloudLayer(p, 740)
  cloudLayer(p, 1110)
  overlook(p)
}
function overlook(p: SetPiece) {
  p.box([0, 285, -1838], [180, 50, 100], 0x526653)
  p.add('round', [0, -18, -1845], { size: [485, 326, 376], color: 0x46745a })
  for (let j = 0; j < 90; j++) {
    const a = j * 2.4,
      r = 170 + hash(j, 5) * 190
    p.add('leaf', [r * Math.sin(a), 134, -1845 + r * Math.cos(a)], {
      size: [96, 50 + hash(j, 4) * 92, 86],
      color: j % 2 ? 0x48744c : 0x598750,
    })
  }
  for (let i = 0; i < 70; i++) {
    const x = (i % 2 ? 1 : -1) * (29 + hash(i, 7) * 59)
    tree(p, [x, 310, -1790 - hash(i, 3) * 93], 10 + hash(i, 2) * 20)
  }
}
function lift(p: SetPiece) {
  p.box([0, 5, -96], [13, 10, 12], 0x384843)
  for (const s of [-1, 1]) p.box([s * 2.32, 3.8, -102.1], [4.5, 7.6, 0.38], 0xa6c1bd)
  p.block([0, -100], [7, 2.7])
  p.box([0, 250, -68], [12, 500, 10], 0x595c5e)
  for (let i = -2; i <= 2; i++) p.box([i * 2.37, 250, -73.23], [1.68, 500, 0.6], 0x8db2bf)
  for (let j = -12; j <= 12; j++)
    p.box([j * 2, 500.01, -68], [1.97, 0.048, 43], j % 2 ? 0x976441 : 0xa2724b)
  p.box([0, 499, -68], [52, 2, 43], wood)
  for (let i = -8; i <= 8; i++)
    p.add('pole', [i * 3, 500.6, -89], { size: [0.12, 1.2, 0.12], color: iron })
  p.box([0, 501.2, -89], [51, 0.13, 0.14], iron)
  for (const s of [-1, 1]) {
    p.box([s * 25, 500.65, -68], [0.14, 1.3, 42], iron)
    for (let j = 0; j < 9; j++)
      tree(p, [s * (18 + hash(s, j) * 12), 0, -108 - j * 13], 9 + hash(j, s) * 11)
    p.box([s * 9, 3.8, -106], [1.1, 7.6, 1.1], wood)
    p.block([s * 9, -106], [0.8, 0.8])
  }
  p.box([0, 7.94, -106], [21, 1.17, 2], bark)
  p.sign([0, 7.97, -107.06], 'WORLD TREE   •   1 784 m', {
    width: 18,
    bg: '#224439',
    fg: '#fff1c8',
  })
  p.box([0, 0.025, -159], [14, 0.06, 159], 0xd0b98b)
}
function nest(p: SetPiece) {
  p.add('pole', [0, summit - 0.64, 0], { size: [19, 1.28, 19], color: 0x967547 })
  for (let i = 0; i < 120; i++) {
    const a = i * 2.4,
      b = a + 0.46,
      r = 17.1 + hash(i, 8) * 1.6,
      y = summit + hash(i, 6) * 1.86
    p.beam([Math.sin(a) * r, y, Math.cos(a) * r], [Math.sin(b) * r, y + 0.5, Math.cos(b) * r], {
      radius: 0.36,
      color: i % 2 ? bark : wood,
    })
  }
  for (let i = 0; i < 100; i++) {
    const a = i * 2.4,
      b = a + 0.67,
      r = 6 + hash(i, 8),
      y = summit + hash(i, 1) * 2.1
    p.beam(
      [Math.sin(a) * r, y, 4 + Math.cos(a) * r],
      [Math.sin(b) * r, y + 0.42, 4 + Math.cos(b) * r],
      { radius: 0.31, color: i % 2 ? 0x80603c : 0x543b2e },
    )
  }
  for (let i = -1; i <= 1; i++)
    p.add('leaf', [i * 3.19, summit + 2.75, 4 + Math.abs(i) * 1.4], {
      size: [1.87, 2.91, 1.9],
      color: i === 0 ? cream : 0xc9cf9c,
      rotation: [0.17, 0, -i * 0.23],
    })
}
function walkable(x: number, z: number) {
  if (z < -1000) return Math.abs(x) < 76 && z > -1884 && z < -1792
  if (z < -95) return Math.abs(x) < 72 && z > -224 && z < -99
  if (z < -40) return Math.abs(x) < 24 && z > -88 && z < -57
  return onNest(x, z)
}
function onNest(x: number, z: number) {
  return Math.hypot(x, z) < 16 && Math.hypot(x, z - 4) > 7.64
}
export function worldTree(p: SetPiece) {
  landscape(p)
  trunk(p)
  lift(p)
  nest(p)
  branches(p, 176, 291)
  branches(p, 644, 227)
  branches(p, 1035, 176)
  branches(p, 1364, 124)
  branches(p, 1608, 79)
  p.floor = (_, z) => (z < -1000 ? 310 : z < -95 ? 0 : z < -40 ? 500 : summit)
  p.limit = walkable
}
