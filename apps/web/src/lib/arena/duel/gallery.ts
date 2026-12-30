import * as T from 'three'
import { Solids } from '$lib/war/movements/scene/geometry'
import { light, sparks } from './energy'

const ocean = `
 varying vec3 ray;
 uniform float t;
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);
   float h=dot(i,vec2(1.,99.));
   vec4 n=fract(sin(h+vec4(0.,1.,99.,100.))*45135.);
   f=f*f*(3.-2.*f);
   return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y);
 }
 float clouds(vec2 p){
   return .54*noise(p)+.28*noise(2.02*p)+.14*noise(p*4.05)+.07*noise(p*8.01);
 }
 void main(){
   vec3 r=normalize(ray);
   vec2 v=vec2(atan(r.x,-r.z),r.y+.075);
   float y=v.y;
   float x=v.x;
   float d=distance(v,vec2(-.01,.179));
   float sun=exp(-d*4.5);
   vec3 gold=vec3(1.,.51,.18);
   vec3 c;
   if(y>0.){
     float f=clouds(vec2(5.*x+t*.01,19.*y));
     c=mix(vec3(.002,.012,.056),vec3(.022,.14,.34),exp(-5.*y));
     c+=vec3(1.,.165,.023)*exp(-13.*y)+gold*sun*.17;
     c=mix(c,vec3(.004,.012,.065)+sun*.045*gold,smoothstep(.35,.76,f));
     c+=vec3(1.,.53,.168)*(1.-smoothstep(.057,.058,d))*(1.9-smoothstep(.29,.64,f));
     c+=vec3(1.,.26,.062)*exp(-d*17.);
   }else{
     float f=clouds(vec2(x*56.,1.4/(-y+.005)+t*.7));
     c=mix(vec3(.11,.17,.28),vec3(.009,.025,.054),smoothstep(.0,.11,-y));
     c+=vec3(.14,.28,.46)*f*f+gold*exp(-abs(x+.16*f-.08)*6.)*smoothstep(.45,.82,f)*1.6;
   }
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
function horizon() {
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { t: { value: 0 } },
    fragmentShader: ocean,
    vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  })
  return new T.Mesh(new T.SphereGeometry(64, 48, 32), m)
}
function platform(root: T.Group) {
  const dark = new T.MeshStandardMaterial({ color: 0x18202b, metalness: 0.5, roughness: 0.36 })
  const floor = new T.Mesh(new T.CircleGeometry(10, 128), dark)
  floor.rotation.x = -Math.PI * 0.5
  floor.receiveShadow = true
  root.add(floor)
  const brass = new T.MeshStandardMaterial({ color: 0xe4ac61, metalness: 0.73, roughness: 0.37 })
  for (const radius of [1.67, 1.73, 2.52, 2.59, 2.68, 4.27, 4.41, 5.1, 5.15, 6.12, 6.15, 7.61]) {
    const band = new T.Mesh(new T.RingGeometry(radius, radius + 0.013, 192), brass)
    band.rotation.x = -Math.PI * 0.5
    band.position.y = 0.003
    root.add(band)
  }
  const marks = new Solids()
  for (let i = 0; i < 180; i++) {
    const a = (2 * Math.PI * i) / 180
    marks.add({
      x: 2.41 * Math.sin(a),
      z: 2.41 * Math.cos(a),
      y: 0.005,
      width: 0.012,
      height: 0.005,
      rotation: a,
      depth: i % 5 ? 0.046 : 0.16,
      tint: 0xd08b4f,
    })
  }
  root.add(marks.build(new T.MeshBasicMaterial()))
}
function rail(root: T.Group, halo: T.Texture) {
  const pillars = new Solids(),
    lanterns = new Solids()
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * (i + 1)) / 18
    const put = (
      config: { r: number; y: number; w: number; h: number; d: number },
      color: number,
      lit = false,
    ) => {
      const { r, y, w, h, d } = config
      const x = r * Math.sin(a),
        z = r * Math.cos(a)
      ;(lit ? lanterns : pillars).add({
        x,
        y,
        z,
        rotation: a,
        width: w,
        height: h,
        depth: d,
        tint: color,
      })
    }
    const gold = 0xaa7842
    put({ r: 6.25, y: 0.42, w: 1.106, h: 0.85, d: 0.2 }, 0x192331)
    for (const y of [0.15, 0.74, 0.87, 1.1, 4.1])
      put({ r: 6.18, y, w: 1.12, h: 0.038, d: 0.07 }, gold)
    if (i % 6 !== 2) continue
    put({ r: 6.16, y: 2.64, w: 0.26, h: 5.3, d: 0.5 }, 0x132030)
    for (const y of [0.32, 0.61, 0.89, 1.27, 2.31, 2.41, 3.61, 3.72])
      put({ r: 6.1, y, w: 0.34, h: 0.053, d: 0.58 }, gold)
    put({ r: 5.89, y: 1.8, w: 0.12, h: 0.88, d: 0.05 }, 0xffbd66, true)
    const lamp = light(halo, 0xff963b, 0.8)
    lamp.position.set(5.78 * Math.sin(a), 1.81, 5.78 * Math.cos(a))
    lamp.scale.set(1.3, 2.52, 1)
    root.add(lamp)
  }
  root.add(
    pillars.build(new T.MeshStandardMaterial({ metalness: 0.45, roughness: 0.55 })),
    lanterns.build(new T.MeshBasicMaterial()),
  )
}
export function exhibitionHall(halo: T.Texture) {
  const root = new T.Group()
  const sky = horizon()
  const motes = sparks(0xffac43, 275)
  const dust = sparks(0xffede0, 130)
  dust.position.z = -1.24
  root.add(sky, motes, dust)
  platform(root)
  rail(root, halo)
  const back = new T.DirectionalLight(0xffad59, 4.6)
  back.position.set(-1, 4, -3)
  back.castShadow = true
  back.shadow.mapSize.set(1024, 1024)
  Object.assign(back.shadow.camera, {
    left: -3,
    right: 3,
    bottom: -2.5,
    top: 2.5,
    near: 0.1,
    far: 12,
  })
  back.shadow.normalBias = 0.012
  back.shadow.bias = -0.00015
  const key = new T.DirectionalLight(0xffe6d3, 2.45)
  key.position.set(2.2, 3.55, 3.6)
  const blue = new T.PointLight(0x55baff, 8, 5)
  blue.position.set(-2.2, 1.8, 0.35)
  const red = new T.PointLight(0xff3d49, 8, 5)
  red.position.set(2, 1.6, -0.36)
  root.add(key, back, blue, red, new T.HemisphereLight(0xf6e8ff, 0xa0adcd, 1.03))
  return {
    root,
    back,
    animate: (t: number) => {
      for (const mesh of [sky, motes, dust]) mesh.material.uniforms.t.value = t
    },
  }
}
