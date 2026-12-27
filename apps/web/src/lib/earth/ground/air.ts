import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, type Scene } from 'three'
import { hash } from '../nature/field'
import type { Eye } from './render'

// Camera-relative volume. Wrap positions in the shader, keeping particles
// fixed in world coordinates during a walk and avoiding per-frame uploads.
export function air(scene: Scene, seed: number) {
  const points = []
  for (let i = 0; i < 640; i++) points.push(hash(i, seed), hash(i, seed + 3), hash(i, seed + 6))
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(points, 3))
  const uniforms = {
    time: { value: 0 },
    wet: { value: 0 },
    dark: { value: 0 },
    indoor: { value: 0 },
  }
  const mat = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
    uniform float time,wet,indoor;
    varying float opacity;
    void main(){
      vec3 drift=vec3(.18,-.07,.08)*time;
      drift+=vec3(.06*sin(time+position.z*18.),0.,0.);
      drift=mix(drift,vec3(1.2,-8.,.3)*time,wet);
      vec3 delta=mod(position*20.+drift-cameraPosition+10.,20.)-10.;
      vec4 view=modelViewMatrix*vec4(delta+cameraPosition,1.);
      gl_Position=projectionMatrix*view;
      gl_PointSize=clamp((4.+wet*21.)/max(.3,-view.z),1.,12.);
      opacity=(1.-smoothstep(6.,10.,length(delta)))*smoothstep(.25,1.3,-view.z);
      opacity*=mix(.28,.65,wet)*mix(1.,.55,indoor);
    }`,
    fragmentShader: `
    uniform float wet,dark;
    varying float opacity;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float d=length(vec2((uv.x+.14*uv.y*wet)*(1.+wet*4.),uv.y));
      float a=opacity*(1.-smoothstep(.11,.5,d));
      gl_FragColor=vec4(mix(vec3(1.,.9,.7),vec3(.78,.89,1.),wet)*(1.-dark*.43),a);
    }`,
  })
  const field = new Points(geo, mat)
  field.frustumCulled = false
  scene.add(field)
  return {
    frame(v: Eye, inside: boolean) {
      const wet = inside ? 0 : (v.mist ?? Number(v.rain))
      field.visible = (v.level ?? 100) > 60 && !!v.seconds
      uniforms.time.value = v.seconds ?? 0
      uniforms.dark.value = v.darkness ?? 0
      uniforms.wet.value = wet
      uniforms.indoor.value = Number(inside)
      geo.setDrawRange(0, Math.round((inside ? 50 : 90) + 550 * wet))
    },
    dispose() {
      field.removeFromParent()
      geo.dispose()
      mat.dispose()
    },
  }
}
