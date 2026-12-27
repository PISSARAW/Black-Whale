import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from 'three'

// A distant cloud layer projected along each view ray, independent of walk speed.
export function heavensSky() {
  const sky = new Mesh(
    new SphereGeometry(8000, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 }, mist: { value: 0 } },
      vertexShader: `
    varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
      fragmentShader: `
    varying vec3 ray;
    uniform float night, mist;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(ray);
      float y=max(.01,d.y);
      vec3 sky=mix(vec3(.91,.97,.99),vec3(.29,.64,.86),smoothstep(.0,.96,y));
      vec2 p=d.xz*vec2(2.5,5.)/(y+.08);
      float n=.54*noise(p)+.25*noise(p*2.35)+.14*noise(p*5.2)+.07*noise(p*11.);
      float cloud=smoothstep(.57,.76,n)*smoothstep(.02,.23,y);
      sky=mix(sky,vec3(1.,.997,.97),cloud*.88);
      sky=mix(sky,vec3(.62,.69,.74),mist*.88);
      vec2 stars=d.xz/(y+.28)*510.;
      float glint=step(.994,hash(floor(stars)))*(1.-smoothstep(.06,.39,length(fract(stars)-.5)));
      vec3 dark=mix(vec3(.11,.18,.3),vec3(.015,.028,.075),y)+glint*(1.-mist)*.85;
      gl_FragColor=vec4(mix(sky,dark,night),1.);
    }
   `,
    }),
  )
  sky.name = 'earth-sky'
  return sky
}
