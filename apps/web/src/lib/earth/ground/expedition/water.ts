import { waterLight } from '../atmosphere'
import * as T from 'three'
import { type SetPiece, hash, tree, wood, cream, iron, tau } from '../exam/kit'

// Use a common water level for the distant lake, the island beaches and the marsh.
export function water(p: SetPiece, y: number, marsh = false) {
  const mat = new T.ShaderMaterial({
    uniforms: {
      earthTime: { value: 0 },
      light: { value: 1 },
      tint: { value: new T.Color(marsh ? 0x647447 : 0x14798c) },
    },
    vertexShader: `
 varying vec3 pos;
 void main(){
   pos=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
    fragmentShader: `
 uniform float light,earthTime;
 ${waterLight}
 uniform vec3 tint;
 varying vec3 pos;
 float hash(vec2 p){return fract(sin(dot(p,vec2(17.37,49.12)))*43247.32);}
 float noise(vec2 v){
   vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 void main(){
   float time=earthTime;
   vec2 uv=pos.xz*vec2(.55,2.1);
   float d=distance(pos,cameraPosition);
   float w=noise(uv+time*.42)*.5+noise(uv*2.7-time*.65)*.3+noise(uv*.15+time*.1)*.2;
   vec3 col=pow(tint,vec3(.4545))*(.73+.54*w);
   col+=vec3(.52,.63,.66)*smoothstep(.72,.85,w)*(1.-smoothstep(15.,120.,d));
   col=waterLight(col,pos,time,.062);
   col=mix(col,vec3(.76,.88,.94),smoothstep(25.,700.,d));
   gl_FragColor=vec4(col*light,1.);
 }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(3800, 3800), mat)
  plane.rotation.x = -Math.PI / 2
  plane.position.y = y
  p.root.add(plane)
}
export function ridge(p: SetPiece, r: number) {
  for (let i = 0; i < 55; i++) {
    const a = i * 2.4,
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      h = r * (0.08 + hash(i, 8) * 0.21)
    p.add('leaf', [x, -4, z], {
      size: [r * 0.24, h, r * 0.18],
      color: i % 2 ? 0x436969 : 0x586776,
      rotation: [0, a, 0],
    })
  }
}
export function lake(p: SetPiece) {
  water(p, -0.4)
  p.mist = 640
  ridge(p, 346)
  p.floor = () => 83
  p.limit = (x, z) => Math.abs(x) < 34 && z > -71 && z < -29
  p.box([0, 39, -55], [80, 88, 52], 0x75875b)
  for (let i = -35; i <= 35; i++) p.box([i, 83, -31], [0.973, 0.054, 4], wood)
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const x = s * (4 + i * 4)
      p.add('pole', [x, 83.5, -29], { size: [0.088, 1.2, 0.088], color: iron })
      p.beam([x, 84.1, -29], [x + s * 4, 84.1, -29], { radius: 0.072, color: wood })
    }
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * (51 + hash(i, 7) * 123),
      z = 82 + Math.cos(a) * 97,
      r = 7 + hash(i, 3) * 27
    p.add('leaf', [x, -1, z], { size: [r * 1.1, 3, r * 0.88], color: 0xd4c395 })
    for (let j = 0; j < 12; j++) {
      const b = j * 2.4
      p.add('leaf', [x + Math.cos(b) * r * 0.52, 0, z + Math.sin(b) * r * 0.36], {
        size: [r * 0.51, 3 + hash(i, j) * r * 0.61, r * 0.42],
        color: j % 2 ? 0x417652 : 0x638b4d,
        rotation: [0, b, 0],
      })
    }
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++)
      tree(p, [s * (11 + i * 3), 83, -33 - hash(i, s) * 26], 8 + hash(i, 4) * 10)
}
function beacon(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, -1, z], { size: [1.35, 1.3, 1.35], color: 0xc45632 })
  for (let j = 0; j < 4; j++)
    p.add('pole', [x, j * 0.86, z], { size: [0.39, 0.86, 0.39], color: j % 2 ? cream : 0xc74232 })
  p.add('round', [x, 3.37, z], { size: [0.54, 0.59, 0.54], color: 0xffce65 })
}
export function boundary(p: SetPiece) {
  water(p, -2)
  p.mist = 340
  p.limit = (x, z) => Math.abs(x) < 9.7 && z < 9.5 && z > -26
  p.box([0, -1.68, -9], [20, 3.36, 38], 0x4c5860)
  for (let i = -9; i <= 9; i++) {
    p.box([i, 0.01, -9], [0.973, 0.025, 38], i % 2 ? 0x976444 : 0x93603d)
    p.add('pole', [i, 0.58, 9.9], { size: [0.045, 1.16, 0.045], color: cream })
  }
  for (const y of [0.5, 1.14]) p.beam([-10, y, 9.9], [10, y, 9.9], { radius: 0.055, color: cream })
  for (const s of [-1, 1]) {
    for (let j = 0; j < 19; j++)
      p.add('pole', [s * 9.92, 0.58, 9 - j * 2], { size: [0.061, 1.16, 0.061], color: cream })
    p.beam([s * 9.92, 1.14, 10], [s * 9.92, 1.14, -28], { radius: 0.068, color: cream })
    p.add('pole', [s * 6, 1, 6], { size: [1.1, 2, 1.1], color: iron })
    p.block([s * 6, 6], [1.3, 1.3])
    p.add('pole', [s * 6, 2, 6], { size: [1.26, 0.19, 1.26], color: cream })
    for (let j = 0; j < 5; j++) beacon(p, s * (9 + j * 16), 33 + j * 2)
  }
  p.box([0, 4.4, -20], [18, 8.8, 13], cream)
  p.block([0, -20], [9.3, 6.8])
  for (let j = -4; j <= 4; j++) p.box([j * 1.94, 6.4, -13.44], [1.81, 2.37, 0.17], iron)
  for (let j = 0; j < 25; j++) {
    const x = hash(j, 8) * 120 - 60,
      y = 6 + hash(j, 4) * 24,
      z = 60 + hash(j, 3) * 50
    for (const s of [-1, 1])
      p.beam([x, y, z], [x + s * 2.4, y + 1, z + 0.8], { radius: 0.31, color: 0x35384b, tip: 0 })
  }
}
export function relay(p: SetPiece) {
  water(p, -0.37)
  p.mist = 355
  ridge(p, 192)
  shore(p)
  p.add('pole', [0, -2, 7], { size: [28, 4, 27], color: 0xd3be8c })
  p.limit = (x, z) => Math.hypot(x, z - 7) < 24 || (Math.abs(x) < 2.7 && z > -39 && z < 0)
  for (let j = 0; j < 50; j++) p.box([0, 0.021, -39 + j * 0.54], [5.7, 0.06, 0.52], wood)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      p.add('pole', [s * 2.83, -0.4, -38 + j * 4], { size: [0.18, 2.28, 0.18], color: wood })
    p.box([s * 10, 1.97, 9], [9, 4, 10], 0x8c9877)
    p.block([s * 10, 9], [4.77, 5.32])
    p.box([s * 10, 1.5, 3.86], [5, 3, 0.32], iron)
    for (const k of [-1, 1])
      p.add('box', [s * 10 + k * 2.39, 4.94, 9], {
        size: [5.62, 0.26, 11],
        color: 0x365a57,
        rotation: [0, 0, -k * 0.4],
      })
    for (let i = 0; i < 6; i++) {
      const x = s * (4 + i * 1.84),
        z = -5 + hash(i, s) * 3
      p.box([x, 0.88, z], [1.7, 1.76, 1.9], 0xaa7744)
      p.block([x, z], [1.06, 1.16])
      for (const k of [-1, 1]) p.box([x + k * 0.47, 0.88, z], [0.094, 1.83, 1.98], iron)
    }
  }
  antenna(p)
}
function antenna(p: SetPiece) {
  for (let j = 0; j < 3; j++)
    p.beam([3 * Math.cos((j * tau) / 3), 0, 17 + 3 * Math.sin((j * tau) / 3)], [0, 16, 17], {
      radius: 0.14,
      color: iron,
    })
  for (let j = 0; j < 12; j++)
    p.add('pole', [0, 12 + j * 0.74, 17], {
      size: [0.17, 0.74, 0.17],
      color: j % 2 ? cream : 0xba3b38,
    })
  p.add('round', [0, 21, 17], { size: [0.39, 0.44, 0.39], color: 0xff6249 })
  p.block([0, 17], [3.2, 3.2])
}
export function landing(p: SetPiece) {
  water(p, -0.12)
  p.mist = 288
  p.box([0, -0.52, 46], [180, 1.04, 111], 0xe8c993)
  p.limit = (x, z) => z > -9 && z < 37 && Math.abs(x) < 23
  for (const s of [-1, 1]) {
    for (let i = 0; i < 32; i++) {
      const z = hash(i, 8) * 80 - 24,
        x = s * (34 + hash(i, 7) * 21)
      p.add('leaf', [x, 1, z], {
        size: [10, 8 + hash(i, s) * 28, 11],
        color: i % 2 ? 0x63736e : 0x787462,
        rotation: [0, i, 0],
      })
    }
    for (let i = 0; i < 46; i++)
      tree(p, [s * (12 + hash(i, 6) * 16), 0, 13 + hash(i, s) * 35], 5 + hash(i, 8) * 9)
  }
  for (let j = 0; j < 15; j++) {
    const a = (j * Math.PI) / 14
    p.add('round', [19 * Math.cos(a), 22 * Math.sin(a), 32], {
      size: [6, 5.71, 7],
      color: j % 2 ? 0x6a7265 : 0x817e69,
      rotation: [0, a, 0],
    })
  }
  for (const s of [-1, 1]) p.block([s * 18, 32], [7.3, 7.4])
  for (let j = 0; j < 60; j++)
    p.add('leaf', [hash(j, 8) * 69 - 35, -0.087, -10 - hash(j, 3) * 4], {
      size: [2.43, 0.09, 0.19],
      color: 0xeefffa,
    })
  ridge(p, 124)
}

function shore(p: SetPiece) {
  for (let j = 0; j < 57; j++) {
    const a = (j * tau) / 57,
      x = Math.sin(a) * 26,
      z = 7 + Math.cos(a) * 25
    if (z < 0 && Math.abs(x) < 4) continue
    p.add('leaf', [x, -0.4, z], {
      size: [2.43, 1 + hash(j, 3) * 2.56, 2],
      color: 0x626765,
      rotation: [0, a, 0],
    })
    if (z > 0 && j % 3 === 0) tree(p, [x * 0.8, 0, z * 0.8], 7 + hash(j, 8) * 6)
  }
}
