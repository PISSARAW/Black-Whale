import * as T from 'three'
import { SetPiece, hash, iron, cream, tree } from '../exam/kit'
import type { XYZ } from '../whale/shapes'
export const gilt = 0xc39a52,
  ink = 0x202c3b,
  jade = 0x265d59,
  claret = 0x8a2938
// Repeated windows are shaded in world units so the distant skyline
// and close façades can share one instanced draw call.
export class District extends SetPiece {
  blocks: { at: XYZ; size: XYZ; color: number }[] = []
  night = { value: 0 }
  high(at: XYZ, size: XYZ, color: number) {
    this.blocks.push({ at, size, color })
  }
  skyline() {
    if (!this.blocks.length) return
    const mat = new T.ShaderMaterial({
      uniforms: { night: this.night },
      vertexShader: `
 varying vec3 pos,face,tint;
 void main(){
 vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
 pos=world.xyz;face=normal;tint=instanceColor;
 gl_Position=projectionMatrix*viewMatrix*world;
 }`,
      fragmentShader: `
 varying vec3 pos,face,tint;
 uniform float night;
 float rand(vec2 p){return fract(sin(dot(p,vec2(23.61,78.233)))*43758.54);}
 void main(){
 float u=abs(face.x)>.5?pos.z:pos.x;
 vec2 grid=vec2(u/2.1,pos.y/3.15);
 vec2 f=fract(grid);
 float seed=rand(floor(grid)+floor(pos.xz*.025));
 float window=step(.16,f.x)*step(f.x,.84)*step(.18,f.y)*step(f.y,.86)*(1.-abs(face.y));
 vec3 base=pow(tint,vec3(.4545))*(.84+.16*face.x-.08*face.z);
 vec3 pane=mix(vec3(.12,.22,.33),vec3(.56,.74,.83),.2+seed*.29+.4*smoothstep(5.,80.,pos.y));
 vec3 view=normalize(cameraPosition-pos);
 vec3 ray=reflect(-view,face);
 float horizon=.10+.19*rand(vec2(floor(atan(ray.x,ray.z)*15.),3.));
 float sky=smoothstep(horizon-.025,horizon+.025,ray.y);
 float shade=1.-.32*(1.-smoothstep(.17,.32,f.y));
 float fresnel=pow(1.-clamp(abs(dot(view,face)),0.,1.),3.);
 float detail=1.-smoothstep(.035,.28,max(fwidth(grid.x),fwidth(grid.y)));
 float mullion=1.-smoothstep(.009,.028,abs(f.x-.5));
 float blind=step(.73,seed)*step(.69-seed*.18,f.y);
 vec3 reflection=mix(vec3(.13,.185,.23),vec3(.67,.84,.96),sky);
 pane=mix(pane,reflection,.32+.43*fresnel);
 pane=mix(pane,vec3(.66,.62,.53),.5*blind);
 pane*=1.-.48*mullion*detail;
 float ledge=smoothstep(.84,.89,f.y)*(1.-smoothstep(.89,.94,f.y));
 base*=1.+detail*(ledge*.18-.15*step(.96,f.y));
 base*=.78+.22*smoothstep(0.,19.,pos.y);
 vec3 day=mix(base,pane*mix(1.,shade,detail),window);
 vec3 light=mix(vec3(.99,.78,.45),vec3(.58,.88,1.),step(.82,seed));
 vec3 dark=mix(base*.2,light*(.63+.32*seed),window*step(.61,seed));
 vec3 c=mix(day,dark,night);
 float d=distance(pos,cameraPosition);
 gl_FragColor=vec4(mix(c,mix(vec3(.75,.85,.92),vec3(.08,.14,.23),night),smoothstep(20.,245.,d)*.87),1.);
 }`,
    })
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), mat, this.blocks.length)
    const tmp = new T.Object3D()
    this.blocks.forEach(({ at, size, color }, i) => {
      tmp.position.set(...at)
      tmp.scale.set(...size)
      tmp.updateMatrix()
      mesh.setMatrixAt(i, tmp.matrix)
      mesh.setColorAt(i, new T.Color(color))
    })
    this.root.add(mesh)
  }
}
export function horizon(p: District) {
  p.mist = 245
  for (let j = 0; j < 68; j++) {
    const a = j * 2.4,
      r = 78 + hash(j, 8) * 79,
      h = 22 + hash(j, 6) ** 2 * 93
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    p.high(
      [x, h / 2 - 2, z],
      [12 + hash(j, 4) * 10, h + 4, 16],
      [0x587488, 0x75889b, 0x8e807e, 0x4c6676][j % 4]!,
    )
    if (j % 3 === 0) p.high([x, h + 4, z], [11, 8, 11], 0x52677c)
    if (j % 3 === 1) {
      for (let k = 0; k < 4; k++) {
        const w = 11 - k * 2
        p.high([x, h + 2 + k * 4, z], [w, 4, w], 0xb8a684)
        p.box([x, h + 4 + k * 4, z], [w + 0.4, 0.3, w + 0.4], gilt)
      }
    }
    if (j % 3 === 2) {
      p.add('pole', [x, h + 1, z], [5, 2, 5], ink)
      p.add('round', [x, h + 2, z], [4.8, 5.3, 4.8], jade)
    }
    if (j % 5 === 0) p.beam([x, h, z], [x, h + 17, z], 0.22, iron)
  }
}
function cab(p: District, x: number, z: number) {
  p.box([x, 0.69, z], [2.08, 0.82, 4.78], 0xedaa30)
  p.box([x, 1.31, z], [1.81, 0.72, 2.52], ink)
  p.box([x, 1.73, z], [1.93, 0.16, 2.65], 0xf6b640)
  p.box([x, 1.91, z], [0.76, 0.25, 0.36], cream)
  for (const i of [-1, 1]) {
    p.box([x + i * 0.73, 0.73, z - 2.4], [0.45, 0.25, 0.09], cream)
    for (const k of [-1, 1])
      p.add('pole', [x + i, 0.43, z + k * 1.5], [0.42, 0.19, 0.42], ink, [0, 0, Math.PI / 2])
  }
  p.block(x, z, 1.35, 2.65)
}
function avenue(p: District) {
  p.base(0xb7b2aa, 0, 210)
  p.box([0, 0.007, 0], [15, 0.014, 157], 0x49515b)
  for (const i of [-1, 1]) {
    for (let j = -10; j <= 10; j++) p.box([i * 0.16, 0.024, j * 6], [0.093, 0.017, 3.8], 0xffda73)
    for (let j = -3; j <= 3; j++) {
      const z = j * 16
      const x = i * 9.36
      p.add('pole', [x, 3.7, z], [0.096, 7.4, 0.096], ink)
      p.beam([x, 7.33, z], [x - i * 2.41, 7.86, z], 0.085, ink)
      p.box([x - i * 2.53, 7.8, z], [1.04, 0.21, 0.46], cream)
      p.block(x, z, 0.3, 0.3)
      tree(p, [i * 10, 0, z + 5.4], 5.4)
    }
  }
  for (const z of [-32, -5, 25])
    for (let i = -6; i <= 6; i++) p.box([i * 1.12, 0.041, z], [0.64, 0.024, 3.5], 0xefe9d8)
  for (const [x, z] of [
    [4, -21],
    [-5, 9],
    [5, 18],
    [-4, 39],
  ] as const)
    cab(p, x, z)
}
function motoba(p: District) {
  for (let j = 0; j < 4; j++) {
    const w = 30 - j * 4
    p.high([0, 24 + j * 6, 56], [w, 48, 20 - j * 2], 0xb29b86)
    p.box([0, 48 + j * 6, 56], [w + 1, 0.78, 21 - j * 2], cream)
  }
  p.add('round', [0, 65.8, 56], [7.6, 6.1, 7.6], 0x47726b)
  p.add('pole', [0, 74, 56], [0.19, 7, 0.19], gilt)
  p.block(0, 56, 15.3, 10.4)
  p.box([0, 3.68, 45.68], [24, 7.4, 0.75], ink)
  p.box([0, 6.7, 43], [19, 0.68, 5.7], gilt)
  p.sign([0, 7.74, 40.13], 'MOTOBA', 11, '#172a36', '#ffde93')
  for (const i of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = i * (5 + j * 3)
      p.add('pole', [x, 3.24, 42], [0.4, 6.48, 0.4], cream)
      p.block(x, 42, 0.65, 0.65)
    }
  for (let i = -3; i <= 3; i++) p.box([i * 1.13, 2.36, 45.21], [1.02, 4.69, 0.2], 0x4a747e)
}
export function downtown(p: District) {
  horizon(p)
  avenue(p)
  motoba(p)
  p.limit = (x, z) => Math.abs(x) < 44 && z > -70 && z < 61
  for (const i of [-1, 1])
    for (let j = -2; j < 4; j++) {
      const z = j * 15,
        h = 17 + hash(i, j) * 47,
        x = i * 21
      p.high([x, h / 2, z], [15, h, 14.4], j % 2 ? 0x997d6b : 0x8396a0)
      p.block(x, z, 7.8, 7.44)
      p.box([i * 13.4, 2.15, z], [0.39, 4.3, 14], ink)
      p.box([i * 12.69, 4.5, z], [1.94, 0.37, 14.2], j % 2 ? claret : jade)
      for (let k = -2; k <= 2; k++) p.box([i * 13.14, 2.22, z + k * 2.68], [0.17, 4.31, 0.25], gilt)
    }
  p.box([0, 6.7, -8], [11, 1.48, 0.34], jade)
  p.sign([0, 6.7, -8.19], 'CONTINENTAL AVE', 9.4, '#164e47', '#fff4d8')
  for (const s of [-1, 1]) p.beam([s * 9.32, 7.63, -8], [s * 4.2, 7.4, -8], 0.12, iron)
}
export function overlook(p: District) {
  downtown(p)
  p.floor = (_, z) => Math.min(17, Math.max(0, (-35 - z) * 0.6))
  p.limit = (x, z) => Math.abs(x) < (z < -35 ? 7.8 : 44) && z > -70 && z < 61
  for (let j = 0; j < 72; j++) {
    const z = -70.5 + j * 0.5,
      y = p.floor(0, z)
    p.box([0, y / 2, z], [16, y + 0.04, 0.52], 0x777e84)
    for (const s of [-1, 1]) {
      p.box([s * 7.9, y + 0.3, z], [0.34, 0.66, 0.54], cream)
      if (j % 4 === 0) {
        p.box([s * 7.9, y + 0.72, z], [0.24, 1.44, 0.24], ink)
        p.beam([s * 7.9, y + 1.4, z], [s * 7.9, p.floor(0, z + 2) + 1.4, z + 2], 0.1, ink)
      }
    }
  }
}
