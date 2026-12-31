import { facadeLight, facadeUniforms, officeDepth } from '../neighborhood/facade'
import { kerbs } from '../street/fixtures'
import { blocks, roof } from './blocks'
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
 varying vec3 pos,face,tint; varying vec2 parcel;
 void main(){
 vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
 parcel=instanceMatrix[3].xz;
 pos=world.xyz;face=normal;tint=instanceColor;
 gl_Position=projectionMatrix*viewMatrix*world;
 }`,
      fragmentShader: `
 varying vec3 pos,face,tint; varying vec2 parcel;
 uniform float night;
 ${facadeUniforms}
 float rand(vec2 p){return fract(sin(dot(p,vec2(23.61,78.233)))*43758.54);}
 void main(){
 float u=abs(face.x)>.5?pos.z:pos.x;
 float style=rand(floor(parcel*11.));
 float bay=mix(1.48,2.95,style);
 vec2 grid=vec2((u-dot(parcel,abs(face.zx)))/bay,pos.y/3.15);
 vec2 f=fract(grid);
 float seed=rand(floor(grid)+floor(pos.xz*.025));
 float reveal=mix(.055,.24,style);
 float sill=mix(.08,.31,style);
 float window=step(reveal,f.x)*step(f.x,1.-reveal)*step(sill,f.y)*step(f.y,.86)*(1.-abs(face.y));
 float pier=step(.67,style)*step(.79,fract(grid.x/4.));
 window*=1.-pier;
 vec3 base=pow(tint,vec3(.4545))*(.84+.16*face.x-.08*face.z);
 base*=mix(vec3(.94,.97,1.05),vec3(1.07,1.,.88),style);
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
 ${facadeLight}
 ${officeDepth}
 vec3 day=mix(base,pane*mix(1.,shade,detail),window);
 vec3 light=mix(vec3(.99,.78,.45),vec3(.58,.88,1.),step(.82,seed));
 vec3 dark=mix(base*.2,light*(.63+.32*seed),window*step(.61,seed));
 // Average unresolved window rows instead of letting the pattern shimmer.
 float coverage=smoothstep(.22,.85,max(fwidth(grid.x),fwidth(grid.y)));
 if(abs(face.y)<.5){
   day=mix(day,mix(base,reflection,(1.-2.*reveal)*(.86-sill)*.83),coverage);
   dark=mix(dark,base*.18+vec3(.12,.095,.07),coverage);
 }else{
   vec2 tile=pos.xz*.42;
   vec2 seam=abs(fract(tile)-.5);
   float wear=rand(floor(tile));
   float joints=smoothstep(.46,.5,max(seam.x,seam.y));
   float fine=1.-smoothstep(.06,.45,max(fwidth(tile.x),fwidth(tile.y)));
   day=mix(base,vec3(.42,.43,.42),.63)*(1.+fine*(.14*(wear-.5)-.12*joints));
 }
 vec3 c=mix(day,dark,night);
 float d=max(0.,distance(pos,cameraPosition)-max(0.,cameraPosition.y-15.)*.86);
 gl_FragColor=vec4(mix(c,mix(vec3(.75,.85,.92),vec3(.08,.14,.23),night),smoothstep(32.,365.,d)*.79),1.);
 }`,
    })
    mat.userData.earthFacade = true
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
      p.add('pole', [x, h + 1, z], { size: [5, 2, 5], color: ink })
      p.add('round', [x, h + 2, z], { size: [4.8, 5.3, 4.8], color: jade })
    }
    if (j % 5 === 0) p.beam([x, h, z], [x, h + 17, z], { radius: 0.22, color: iron })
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
      p.add('pole', [x + i, 0.43, z + k * 1.5], {
        size: [0.42, 0.19, 0.42],
        color: ink,
        rotation: [0, 0, Math.PI / 2],
      })
  }
  p.block([x, z], [1.35, 2.65])
}
function avenue(p: District) {
  kerbs(p, 7.5, 0.014)
  p.base(0xb7b2aa, 0, 210)
  p.box([0, 0.007, 0], [15, 0.014, 157], 0x49515b)
  for (const i of [-1, 1]) {
    for (let j = -10; j <= 10; j++) p.box([i * 0.16, 0.024, j * 6], [0.093, 0.017, 3.8], 0xffda73)
    for (let j = -3; j <= 3; j++) {
      const z = j * 16
      const x = i * 9.36
      p.add('pole', [x, 3.7, z], { size: [0.096, 7.4, 0.096], color: ink })
      p.beam([x, 7.33, z], [x - i * 2.41, 7.86, z], { radius: 0.085, color: ink })
      p.box([x - i * 2.53, 7.8, z], [1.04, 0.21, 0.46], cream)
      p.block([x, z], [0.3, 0.3])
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
  p.add('round', [0, 65.8, 56], { size: [7.6, 6.1, 7.6], color: 0x47726b })
  p.add('pole', [0, 74, 56], { size: [0.19, 7, 0.19], color: gilt })
  p.block([0, 56], [15.3, 10.4])
  p.box([0, 3.68, 45.68], [24, 7.4, 0.75], ink)
  p.box([0, 6.7, 43], [19, 0.68, 5.7], gilt)
  p.sign([0, 7.74, 40.13], 'MOTOBA', { width: 11, bg: '#172a36', fg: '#ffde93' })
  for (const i of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const x = i * (5 + j * 3)
      p.add('pole', [x, 3.24, 42], { size: [0.4, 6.48, 0.4], color: cream })
      p.block([x, 42], [0.65, 0.65])
    }
  for (let i = -3; i <= 3; i++) p.box([i * 1.13, 2.36, 45.21], [1.02, 4.69, 0.2], 0x4a747e)
}
export function downtown(p: District) {
  blocks(p)
  avenue(p)
  motoba(p)
  p.limit = (x, z) => Math.abs(x) < 44 && z > -70 && z < 61
  for (const i of [-1, 1])
    for (let j = -2; j < 4; j++) {
      const z = j * 15,
        h = 17 + hash(i, j) * 47,
        x = i * 21
      p.high([x, h / 2, z], [15, h, 14.4], j % 2 ? 0x997d6b : 0x8396a0)
      roof(p, [x, h, z], 15)
      p.block([x, z], [7.8, 7.44])
      p.box([i * 13.4, 2.15, z], [0.39, 4.3, 14], ink)
      p.box([i * 12.69, 4.5, z], [1.94, 0.37, 14.2], j % 2 ? claret : jade)
      for (let k = -2; k <= 2; k++) p.box([i * 13.14, 2.22, z + k * 2.68], [0.17, 4.31, 0.25], gilt)
    }
  p.box([0, 6.7, -8], [11, 1.48, 0.34], jade)
  p.sign([0, 6.7, -8.19], 'CONTINENTAL AVE', { width: 9.4, bg: '#164e47', fg: '#fff4d8' })
  for (const s of [-1, 1])
    p.beam([s * 9.32, 7.63, -8], [s * 4.2, 7.4, -8], { radius: 0.12, color: iron })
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
        p.beam([s * 7.9, y + 1.4, z], [s * 7.9, p.floor(0, z + 2) + 1.4, z + 2], {
          radius: 0.1,
          color: ink,
        })
      }
    }
  }
}
