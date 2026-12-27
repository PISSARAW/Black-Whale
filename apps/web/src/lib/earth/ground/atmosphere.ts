import { Mesh, ShaderMaterial, type Scene } from 'three'
import type { Eye } from './render'

export function atmosphere(scene: Scene) {
  const clocks: { value: number }[] = []
  scene.traverse((o) => {
    if (o instanceof Mesh && o.material instanceof ShaderMaterial) {
      const clock = o.material.uniforms.earthTime
      if (clock) clocks.push(clock)
    }
  })
  return (v: Eye) => {
    for (const clock of clocks) clock.value = v.seconds ?? 0
  }
}

// Integrate extinction and in-scattering between the cloud base and top.
// A moving horizontal slice and vertical noise give the bank optical depth.
export const scatter = `
  uniform float earthTime;
  float volume(vec3 p){
    float z=floor(p.y),k=fract(p.y);
    vec2 q=p.xz+z*vec2(19.,37.);
    return mix(noise(q),noise(q+vec2(19.,37.)),k*k*(3.-2.*k));
  }
  vec3 airLight(vec3 sky,vec3 d){
    vec3 sun=normalize(vec3(.48,.82,-.5));
    float mu=max(0.,dot(d,sun));
    float haze=exp(-max(0.,d.y)*6.);
    sky=mix(sky,vec3(.86,.91,.94),.26*haze);
    sky+=vec3(1.,.79,.52)*(.22*pow(mu,12.)+.46*pow(mu,180.));
    if(d.y<.015 || night>.995)return sky;
    float trans=1.;
    vec3 light=vec3(0.);
    for(int i=0;i<7;i++){
      float t=(float(i)+.5)/7.;
      vec3 p=d*((1.5+t*.67)/(d.y+.068));
      p.xz+=cameraPosition.xz*.0005+vec2(.013,.005)*earthTime;
      float body=.64*volume(p)+.25*volume(p*3.1)+.11*volume(p*8.3);
      float density=smoothstep(.48,.69,body+mist*.12-.36*(t-.5)*(t-.5));
      float a=1.-exp(-density*.65);
      vec3 scatter=mix(vec3(.58,.68,.78),vec3(1.,.985,.93),.31+.66*t+.24*mu);
      light+=scatter*a*trans;
      trans*=1.-a;
      if(trans<.032)break;
    }
    return mix(sky,sky*trans+light,smoothstep(.015,.16,d.y));
  }
`
export const waterLight = `
 vec3 waterLight(vec3 c,vec3 p,float time,float strength){
   vec3 view=normalize(cameraPosition-p);
   vec2 wave=vec2(sin(dot(p.xz,vec2(1.7,2.4))+time*1.6),cos(dot(p.xz,vec2(3.1,-.8))-time*1.3));
   vec3 normal=normalize(vec3(wave.x*strength,1.,wave.y*strength));
   vec3 ray=reflect(-view,normal);
   float glint=pow(max(0.,dot(ray,normalize(vec3(.48,.82,-.5)))),100.);
   float fresnel=pow(1.-clamp(dot(view,normal),0.,1.),4.);
   return mix(c,vec3(.64,.82,.92),.58*fresnel)+vec3(1.,.91,.73)*glint*.76;
 }
`
