import * as T from 'three'
import { openSea } from '$lib/voyage/water'
import { clamp, smooth } from './model'

const skyFragment = /* glsl */ `
uniform vec3 horizon, zenith, cloud, star;
uniform float daylight, phase;
varying vec3 ray;
float hash(vec2 p) {
  vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
    mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
}
float mass(vec2 p) {
  mat2 r=mat2(1.54,1.31,-1.31,1.54);
  float q=noise(p);
  p=r*p;q+=.49*noise(p);
  p=r*p;q+=.24*noise(p);
  p=r*p;q+=.13*noise(p);
  return q+.065*noise(r*p);
}
void main() {
  vec3 v=normalize(ray);
  float h=max(0.,v.y);
  vec2 p=vec2(4.*atan(v.z,v.x),12.*h)+vec2(phase*.019,0.);
  float n=mass(p);
  float cover=smoothstep(.86,1.21,n)*smoothstep(.0,.043,h);
  float drift=smoothstep(.70,1.47,mass(p+vec2(.1,-.28)));
  vec3 clear=mix(horizon,zenith,smoothstep(-.04,.34,h));
  vec3 vapor=mix(cloud,cloud*.55+zenith*.24,drift);
  float d=distance(v,star);
  float light=exp(-d*3.);
  vec3 sky=mix(clear,vapor,cover);
  vec2 cell=p*52.;
  float dust=step(.9976,hash(floor(cell)))*(1.-smoothstep(.01,.32,length(fract(cell)-.5)));
  sky+=dust*(1.-daylight)*(1.-cover)*smoothstep(.04,.19,h);
  vec3 glow=mix(vec3(.44,.67,1.),vec3(1.,.79,.44),daylight);
  sky+=glow*(.35*light+1.4*exp(-d*43.)+1.-smoothstep(.012,.014,d))*(1.-.7*cover);
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
}
`
const seaDetail = /* glsl */ `
  // Approximate the reflected hull with a tapered ellipsoid in sea coordinates.
  vec3 origin=vec3(q.x,sea.y,q.y)/vec3(54.,39.,30.5);
  vec3 beam=normalize(reflected/vec3(54.,39.,30.5));
  float along=max(0.,-dot(origin,beam));
  vec3 hit=origin+along*beam;
  float hull=1.-smoothstep(.65,1.04,length(hit)+.05*along);
  float contact=1.-smoothstep(1.,1.26,length(origin.xz));
  color*=1.-.65*hull-.24*contact;
  vec3 shine=normalize(vec3(star.x,.27,star.z));
  float spec=max(dot(reflected,shine),0.);
  float glitter=.16*pow(spec,36.)+1.6*pow(spec,320.);
  color+=glitter*mix(vec3(.32,.54,.79),vec3(1.,.85,.56),daylight)*(1.-hull);
`
function glints(ocean: ReturnType<typeof openSea>, star: { value: T.Vector3 }) {
  const mat = ocean.material
  mat.uniforms.star = star
  mat.uniforms.pressure.value = 0.78
  mat.uniforms.longWake.value = 1
  mat.fragmentShader =
    'uniform vec3 star;\n' +
    mat.fragmentShader
      .replace('vec3(.15, .16, .15)*shimmer', 'vec3(.04,.05,.06)*shimmer*daylight')
      .replace('smoothstep(80., 340., distanceToEye)', 'smoothstep(118., 468., distanceToEye)')
      .replace('wave.yz + ripples', 'wave.yz + ripples + .21 * smallChop')
      .replace('float side = abs(q.y);', seaDetail + '\nfloat side = abs(q.y);')
}
export function hullLight(liner: T.Group, sky: ReturnType<typeof seascape>) {
  const hull = liner.children[0]
  if (!(hull instanceof T.Mesh) || !(hull.material instanceof T.MeshPhysicalMaterial)) return
  const mat = hull.material
  mat.roughness = 0.45
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sky.tones)
    shader.fragmentShader =
      'uniform vec3 horizon,zenith;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 eye=normalize(vViewPosition);
      vec3 R=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float rim=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
      vec3 reflected=mix(horizon,zenith,smoothstep(.03,.76,R.y));
      float bank=exp(-3.2*abs(R.y-.12));
      outgoingLight+=reflected*(.027+.165*rim+.075*bank)*smoothstep(-.24,.15,R.y);
      outgoingLight+=vec3(.006,.026,.035)*smoothstep(.3,.96,-R.y);
      #include <opaque_fragment>
    `,
      )
  }
}
function gradient(night: number, dusk: number, day: number) {
  const low = new T.Color(night),
    middle = new T.Color(dusk),
    high = new T.Color(day)
  const tone = { value: low.clone() }
  function set(sun: number) {
    tone.value
      .copy(low)
      .lerp(middle, smooth(clamp(sun * 2, 0, 1)))
      .lerp(high, smooth(clamp(sun * 2 - 1, 0, 1)))
  }
  return { tone, set }
}
export function seascape() {
  const phase = { value: 0 },
    daylight = { value: 1 },
    star = { value: new T.Vector3() }
  const horizon = gradient(0x243b52, 0xf2aa73, 0xaaceda)
  const zenith = gradient(0x080f23, 0x40517a, 0x1a5d92)
  const cloud = gradient(0x344962, 0xffc28e, 0xfff8e9)
  const foam = gradient(0x507287, 0xe9c9ae, 0xc0ebe7)
  const water = gradient(0x061625, 0x12394c, 0x064563)
  const tones = { horizon: horizon.tone, zenith: zenith.tone }
  const sky = new T.Mesh(
    new T.SphereGeometry(800, 42, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { ...tones, star, daylight, phase, cloud: cloud.tone },
      vertexShader:
        'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: skyFragment,
    }),
  )
  const ocean = openSea(phase, {
    span: 1320,
    segments: 280,
    waveScale: { value: 0.68 },
    wakeScale: { value: 1.28 },
    daylight,
    palette: {
      horizon: horizon.tone,
      air: horizon.tone,
      water: water.tone,
      foam: foam.tone,
      tint: { value: 1 },
    },
  })
  glints(ocean, star)
  function update(hour: number, time: number) {
    const altitude = Math.sin(((hour - 6) * Math.PI) / 12)
    const sun = clamp(0.5 + altitude * 1.72, 0, 1)
    for (const g of [horizon, zenith, cloud, water, foam]) g.set(sun)
    star.value
      .set(0.31 + Math.cos((hour * Math.PI) / 12) * 0.38, 0.06 + 0.69 * Math.abs(altitude), -1)
      .normalize()
    daylight.value = sun
    phase.value = time * 0.35
    return sun
  }
  return { sky, ocean, tones, update }
}
