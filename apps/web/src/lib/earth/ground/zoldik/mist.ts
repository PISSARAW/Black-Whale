import * as T from 'three'
import type { SetPiece } from '../exam/kit'

// Broken, translucent belts of cloud rather than a solid ring over the volcano.
export function cloudBelt(p: SetPiece, z: number) {
  const g = new T.CylinderGeometry(26, 110, 98, 96, 1, true)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { light: { value: 1 }, summit: { value: 0 } },
    vertexShader: `
 varying vec3 v;
 void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}
 `,
    fragmentShader: `
 varying vec3 v;
 uniform float light;
 uniform float summit;
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float n(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(rnd(a),rnd(a+vec2(1,0)),f.x),mix(rnd(a+vec2(0,1)),rnd(a+1.),f.x),f.y);
 }
 void main(){
 vec2 q=vec2(v.x+v.z*.45,v.y*3.)*.075;
 float a=.49*n(q)+.29*n(q*2.83)+.15*n(q*5.87)+.07*n(q*12.);
 float band=1.-smoothstep(2.,16.,abs(v.y+19.+8.*n(q*.31)));
 float upper=1.-smoothstep(0.,8.,abs(v.y-4.+6.*n(q*.25)));
 float opacity=(band+.51*upper)*smoothstep(.19,.77,a);
 if(summit>.5){
   float edge=length(v.xy/vec2(34.,11.))+.55*(.47-a);
   float cap=1.-smoothstep(.72,1.12,edge);
   gl_FragColor=vec4((vec3(.21,.21,.26)+a*.22+.05*v.y/11.)*light,cap*.95);
 }else{
   gl_FragColor=vec4(vec3(.84,.9,.95)*light,opacity*.82);
 }
 }`,
  })
  const m = new T.Mesh(g, mat)
  m.position.set(0, 52, z)
  const plume = mat.clone()
  plume.uniforms.summit!.value = 1
  const cloud = new T.Mesh(new T.PlaneGeometry(98, 36), plume)
  cloud.position.set(0, 81, z - 18)
  cloud.rotation.y = Math.PI
  p.root.add(m, cloud)
}
