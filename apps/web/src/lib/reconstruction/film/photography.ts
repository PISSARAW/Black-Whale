import { inlay, textile } from './decor'
import * as T from 'three'
import { lampsOf, lamplightOf } from '$lib/tour/light'
import type { Space, Tier, Vec2 } from '@black-whale/scene-kit/tour/types'
import { clamp } from './model'

// A fixed set of practicals keeps the cost the same in a cabin and a concert hall.
export function practicals(room: Space, tier: Tier, focus: Vec2) {
  const lamps = lampsOf(room.footprint, lamplightOf(room, tier))
  const distance = (p: Vec2) => Math.hypot(p[0] - focus[0], p[1] - focus[1])
  const nearest = [...lamps].sort((a, b) => distance(a) - distance(b)).slice(0, 6)
  return Array.from({ length: 6 }, (_, i) => new T.Vector2(...(nearest[i] ?? [1e4, 1e4])))
}

export function lights(options: {
  room: Space
  tier: Tier
  center: Vec2
  floor: number
  height: number
}) {
  const { room, tier, center, floor, height } = options
  const uniforms = {
    ...inlay(room, center),
    practical: { value: practicals(room, tier, center) },
    actorXZ: { value: Array.from({ length: 5 }, () => new T.Vector2(1e4, 1e4)) },
    deck: { value: floor },
    roof: { value: height },
    salon: { value: Number(!!tier.parentSpaceId && !room.openAir && tier.elevation > 0) },
    day: { value: 1 },
    aura: { value: 0 },
  }
  function update(hour: number, actors: T.Vector3[], aura: number) {
    uniforms.day.value = clamp(Math.sin(((hour - 6) * Math.PI) / 12), 0, 1)
    uniforms.aura.value = aura
    actors.forEach(({ x, z }, i) => uniforms.actorXZ.value[i].set(x, z))
  }
  return { uniforms, update }
}
type Lights = ReturnType<typeof lights>
const world = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vN;
`
const lighting = /* glsl */ `
  uniform float day, deck, roof, salon, aura;
  uniform vec2 practical[6], actorXZ[5];
  float pool(vec2 p) {
    float q = 90.;
    for(int i=0;i<6;++i) {
      vec2 delta=p-practical[i];
      q = min(q,dot(delta,delta));
    }
    return exp(-.23*q);
  }
  vec3 bounce(vec3 p) {
    vec2 d = p.xz - actorXZ[0];
    return vec3(.14,.46,.64)*aura/(.7 + dot(d,d) + abs(p.y-1.1));
  }
`
const setShader = /* glsl */ `
  float edge(float x, float width) {
    float aa = max(fwidth(x),.001);
    return 1.-smoothstep(width-aa,width+aa,abs(x));
  }
  ${textile}
  vec3 panel(vec3 c, vec3 p, vec3 n) {
    float u = abs(n.z) > .6 ? p.x : p.z;
    float joint = abs(fract(u*.73)-.5);
    float slat = abs(fract(u*9.)-.5);
    float grain = sin(87.*u+sin(2.4*p.y + 3.*u))*sin(43.*u);
    vec3 oak = mix(c*vec3(.29,.19,.16), vec3(.062,.041,.039),.38);
    oak *= .93+.05*grain - .3*edge(slat,.035);
    float brass = edge(p.y-.87,.013)+edge(p.y-.91,.005)+edge(p.y-.115,.008);
    float crown=edge(roof-p.y-.19,.015)+edge(roof-p.y-.24,.007);
    brass+=crown;
    vec3 linen=mix(c,fabric,.22+.08*edge(joint,.055));
    float inner=max(joint/.43,abs((p.y-1.74)/.67));
    linen*=1.-.24*edge(inner-1.,.017)-.10*edge(inner-.94,.008);
    vec3 base=mix(oak,linen,smoothstep(.86,.87,p.y));
    base*=1.-.24*edge(joint,.003);
    base*=1.-.68*edge(p.y,.1);
    base*=1.-.34*edge(roof-p.y,.11);
    return mix(base,vec3(.72,.46,.19),clamp(brass,0.,1.));
  }
  float penumbra(vec2 p) {
    float result=1.;
    for(int i=0;i<5;++i){
      vec2 d=p-actorXZ[i];
      vec2 v=vec2(.8*d.x+.6*d.y, -.6*d.x+.8*d.y);
      v.x-=.4;
      float radius=dot(v*v,vec2(2.7,14.));
      result*=1.-.42*exp(-radius)-.21*exp(-dot(d,d)*7.);
    }
    return result;
  }
  vec3 decorate(vec3 base, vec3 p, vec3 n) {
    float lamp=pool(p.xz);
    vec3 view=normalize(cameraPosition-vWorld);
    float wall=1.-abs(n.y);
    float vertical=smoothstep(.35,1.3,p.y)*(1.-smoothstep(roof-.55,roof,p.y));
    vec3 c=base;
    if(wall>.96 && salon>.5) c=panel(c,p,n);
    float film=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
    vec3 ambience=mix(vec3(.24,.30,.45),vec3(.48,.57,.72),day);
    vec3 key=mix(vec3(1.,.51,.21),vec3(1.,.81,.59),day);
    float wash=(.2+.65*lamp)*(.54+.46*vertical);
    wash+=.2*max(dot(n,normalize(vec3(-.8,1.,-.6))),0.);
    c*=ambience + key*wash;
    if(abs(p.y)<.045 && abs(n.y)>.9){
      vec3 mirror=reflect(-view,n);
      vec2 reflection=p.xz+mirror.xz*(roof/max(.1,mirror.y));
      float sheen=pool(reflection);
      float rim=pow(1.-abs(dot(view,n)),3.);
      c=carpet(c,p.xz)*.74;
      c+=key*(.14*pow(sheen,6.)+.065*sheen)*(.4+rim);
      c*=penumbra(p.xz);
    }
    c+=bounce(p);
    c*=1.+.014*film;
    return mix(c,vec3(.12,.16,.21),smoothstep(6.,39.,distance(cameraPosition,vWorld))*.68);
  }
`
export function setMaterial(light: Lights) {
  return new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    uniforms: light.uniforms,
    vertexShader: `${world}
      varying vec3 tone;
      void main() {
        tone=color;
        vN=normal;
        vWorld=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
      }`,
    fragmentShader: `${world}
      varying vec3 tone;
      ${lighting}
      ${setShader}
      void main() {
        vec3 p=vWorld-vec3(0.,deck,0.);
        gl_FragColor=vec4(decorate(tone,p,normalize(vN)),1.);
        #include <colorspace_fragment>
      }`,
  })
}

// Keep the authored face colours, outlines, expressions and transparency. The
// extra lighting is applied after maps and vertex colours in the shared rigs.
export function lightFigure(root: T.Group, light: Lights) {
  const seen = new Set<T.Material>()
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const mat = obj.material
    if (
      !(mat instanceof T.MeshBasicMaterial) ||
      mat.transparent ||
      mat.side === T.BackSide ||
      seen.has(mat)
    )
      return
    seen.add(mat)
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, light.uniforms)
      shader.vertexShader =
        world +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        vWorld=(modelMatrix*vec4(position,1.)).xyz;
        vN=inverseTransformDirection(normalMatrix*normal,viewMatrix);
      `,
        )
      shader.fragmentShader =
        world +
        lighting +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 N=normalize(vN);
        vec3 V=normalize(cameraPosition-vWorld);
        vec3 P=vWorld-vec3(0.,deck,0.);
        float key=dot(N,normalize(vec3(-.8,1.,-.6)));
        float rim=pow(1.-max(0.,abs(dot(V,N))),3.);
        vec3 shadow=mix(vec3(.44,.49,.69),vec3(.72,.78,.89),day);
        vec3 direct=mix(vec3(1.13,.77,.53),vec3(1.25,1.09,.92),day);
        outgoingLight*=mix(shadow,direct,smoothstep(-.12,.19,key))*(.91+.18*pool(P.xz));
        outgoingLight+=rim*(vec3(.13,.16,.2)+vec3(.26,.17,.09)*max(key,0.)+bounce(P));
        #include <opaque_fragment>
      `,
        )
    }
    mat.customProgramCacheKey = () => 'reconstruction-portrait'
  })
}
