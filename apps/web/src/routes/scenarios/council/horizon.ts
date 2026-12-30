import * as T from 'three'

// A distant ocean in angular coordinates keeps the horizon fixed as the
// player circles the table. The sky and its reflection share one sun.
const panorama = /* glsl */ `
  varying vec3 ray;
  uniform float t;
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    vec4 v=vec4(0.,1.,97.,98.)+i.x+i.y*97.;
    vec4 h=fract(sin(v)*41573.34);
    f=f*f*(3.-2.*f);
    return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
  }
  float turbulence(vec2 p){
    return noise(p)*.5+noise(p*2.03)*.26+noise(p*4.15)*.15+noise(p*8.34)*.09;
  }
  void main(){
    vec3 v=normalize(ray);
    float x=atan(v.x,-v.z);
    float h=v.y+.029;
    float d=distance(vec2(x,h),vec2(.14,.059));
    float light=exp(-2.6*d);
    vec3 gold=vec3(1.,.422,.144);
    vec3 color;
    if(h>0.){
      vec3 horizon=mix(vec3(.105,.18,.27),vec3(1.,.42,.155),light);
      vec3 blue=mix(vec3(.013,.05,.11),vec3(.11,.18,.28),light);
      color=mix(blue,horizon,exp(-h*7.));
      vec2 uv=vec2(6.*x+t*.012,h*41.);
      float bank=smoothstep(.39,.75,turbulence(uv));
      color=mix(color,vec3(.026,.05,.095)+gold*light*.14,bank*.85);
      color+=gold*light*(.4*exp(-h*7.)+.6*exp(-d*13.));
      color+=vec3(1.,.89,.57)*(1.-smoothstep(.023,.026,d));
    }else{
      float w=-h;
      vec2 p=vec2(x*51.,2.7/(w+.005)+t*.5);
      float chop=turbulence(p+vec2(0.,t*.38));
      float ribbon=exp(-abs(x-.14+(chop-.5)*.24)*10.);
      vec3 distant=vec3(.06,.13,.18)+gold*light*.35;
      color=mix(distant,vec3(.005,.026,.057),smoothstep(.0,.083,w));
      color+=vec3(.066,.16,.245)*chop*chop;
      color+=gold*ribbon*pow(smoothstep(.3,.86,chop),2.)*1.72;
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`
export function horizon() {
  const time = { value: 0 }
  const dome = new T.Mesh(
    new T.SphereGeometry(80, 48, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { t: time },
      vertexShader: `varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: panorama,
    }),
  )
  return { dome, time }
}
