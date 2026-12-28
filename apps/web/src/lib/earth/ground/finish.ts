import { photographs, photoUniforms, photoFinish } from './photos'
import {
  Scene,
  ShaderMaterial,
  Material,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  MeshPhongMaterial,
  type Object3D,
} from 'three'
import { streetBlocks } from './street/blocks'
import { wallPatina, glazing, pavement, streetUniforms } from './street/surfaces'
import { isCity } from './neighborhood/profiles'
import type { Eye } from './render'

// Preserve authored maps, cut planes, animations and material hooks. Detail
// is in world units so adjacent instances share the same scale and lighting.
const vertex = `
  heDimensions=vec3(0.);
  heLot=0.;
  vec4 heWorld=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    heLot=fract(dot(instanceMatrix[3].xz,vec2(.07351,.03937))+heSeed);
    heWorld=instanceMatrix*heWorld;
    heDimensions=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  #endif
  hePosition=(modelMatrix*heWorld).xyz;
  #ifdef USE_INSTANCING
    if(heKind==4. && heClock>0.){
      float wind=sin(heClock*2.3+dot(hePosition.xz,vec2(.73,.38)));
      transformed.x+=.22*position.y*position.y*wind;
    }
    if(heKind==2. && heDimensions.y>.25){
      float crown=dot(position,vec3(4.3,6.1,3.8))+heLot*24.;
      transformed*=.96+.12*sin(crown)*cos(position.z*9.)+.065*sin(position.x*11.+crown);
      if(heClock>0.){
      float phase=heClock*1.72+dot(hePosition.xz,vec2(.34,.17));
      float gust=.025*sin(phase)+.012*sin(phase*2.7);
      transformed.x+=gust*(.6+.4*position.y);
      }
    }
  #endif
`
const grain = `
  float heNoise(vec3 p){
    vec3 q=fract(p*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float heStone(vec3 p){
    vec3 a=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    vec3 d=vec3(1.,0.,0.);
    return mix(mix(mix(heNoise(a),heNoise(a+d.xyy),f.x),
                   mix(heNoise(a+d.yxy),heNoise(a+d.xxy),f.x),f.y),
               mix(mix(heNoise(a+d.yyx),heNoise(a+d.xyx),f.x),
                   mix(heNoise(a+d.yxx),heNoise(a+1.),f.x),f.y),f.z);
  }
`
function finish(city: boolean, photos: boolean) {
  return `
  float heBump=0.;
  float hePolish=0.;
  vec3 heDelta=cameraPosition-hePosition;
  float heDist=length(heDelta);
  vec3 heDx=dFdx(hePosition),heDy=dFdy(hePosition);
  float hePixel=max(length(heDx),length(heDy));
  // Metre-scale variation survives the aerial view. Filter seams before
  // they become narrower than a pixel, independently of camera altitude.
  if(heDimensions.x>5. && heDimensions.z>5. && hePixel<1.6){
    float facing=abs(normalize(cross(heDx,heDy)).y);
    float exposure=facing*(1.-smoothstep(.42,1.6,hePixel));
    vec2 uv=hePosition.xz;
    float stain=heStone(vec3(uv*.21,heSeed))-.5;
    float grit=heStone(vec3(uv*1.6,heSeed))-.5;
    float fade=1.-smoothstep(.14,.55,hePixel);
    float wear=.26*stain+.19*grit*fade;
    if(diffuseColor.r>.23 ${city ? '&& hePosition.y>.45' : ''}){
      vec2 tile=uv/1.65;
      vec2 seam=abs(fract(tile)-.5);
      float joint=1.-smoothstep(.004,.012+hePixel,(.5-max(seam.x,seam.y))*1.65);
      wear+=fade*(.085*(heNoise(vec3(floor(tile),heSeed))-.5)-.28*joint);
    }
    diffuseColor.rgb*=1.+wear*exposure;
  }
  float heFine=1.-smoothstep(.035,.22,hePixel);
  if(heFine>.001 && heDist<155.){
    vec3 heN=normalize(cross(heDx,heDy));
    vec3 heView=heDelta/max(.001,heDist);
    float heGrazing=pow(1.-clamp(abs(dot(heView,heN)),0.,1.),4.);
    float heSurface=heStone(hePosition*2.7+heSeed);
    float heSpeck=(heNoise(floor(hePosition*64.))-.5)*(1.-smoothstep(.006,.026,hePixel));
    float heWet=heDamp*smoothstep(.55,.98,heN.y);
    float heFade=heFine*(1.-smoothstep(70.,155.,heDist));
    heBump=heFade*(.012*(heSurface-.5)+.0015*heSpeck);
    hePolish=heWet*(.58+.32*heSurface);
    float heShade=1.+(heSurface-.5)*.24+heSpeck*.23-heWet*.18;
    bool heWall=heKind==1. && heDimensions.y>2.3 && max(heDimensions.x,heDimensions.z)>2.4;
    bool heGlass=diffuseColor.b>diffuseColor.r*1.35 && diffuseColor.g>diffuseColor.r*1.1;
    ${city ? 'if(heKind==1.) heGlass=heGlass && min(heDimensions.x,heDimensions.z)<.34 && heDimensions.y>.42;' : ''}
    if(heKind==2.){
      float heLeaf=heStone(hePosition*8.+heSeed);
      float fringe=heStone(hePosition*2.35+heSeed);
      if(heDimensions.y>.4 && heLeaf+.53*fringe<heFade*(${city ? '.46+.40*heGrazing' : '.32+.28*heGrazing'})) discard;
      heShade*=.64+.62*fringe;
      heBump+=.009*heLeaf*heFade;
      heShade*=.7+.58*heLeaf+.23*(heSurface-.5);
      diffuseColor.rgb+=vec3(.055,.078,.013)*smoothstep(.59,.87,heLeaf)*heFade;
    }else if(heKind==3. && diffuseColor.r>diffuseColor.g*1.26){
      float heBark=heStone(hePosition*vec3(17.,1.4,17.)+heSurface);
      heShade*=.68+.62*heBark;
    }else if((heKind==1. ${city ? '|| heKind==0.' : ''}) && heGlass && abs(heN.y)<.04){
      float pane=abs(fract(dot(hePosition.xz,vec2(-heN.z,heN.x))/(1.15+heLot))-.5);
      float frame=smoothstep(.462,.491,pane)*(1.-smoothstep(.02,.085,hePixel));
      heShade*=1.-.61*frame;
      hePolish=.96-.65*frame;
      heBump*=.04;
      vec3 reflected=reflect(-heView,heN);
      float heSky=smoothstep(-.23,.51,reflected.y);
      vec3 heReflect=mix(vec3(.026,.043,.053),vec3(.31,.52,.67),heSky);
      ${city ? glazing : ''}
      diffuseColor.rgb=mix(diffuseColor.rgb,heReflect,.28+.56*heGrazing);
    }else if(heWall && abs(heN.y)<.04 && hePixel<.09){
      float heSide=dot(hePosition.xz,vec2(-heN.z,heN.x));
      vec2 heSize=mix(vec2(.48,.22),vec2(1.65,.78),heLot);
      vec2 heUV=vec2(heSide,hePosition.y)/heSize;
      heUV.x+=mod(floor(heUV.y),2.)*.5*step(heLot,.58);
      float runoff=heStone(vec3(heSide*3.,hePosition.y*.32,heLot));
      heShade*=1.+.18*(runoff-.5)-.24*(1.-smoothstep(.0,.82,hePosition.y));
      vec2 heJoint=abs(fract(heUV)-.5)*heSize;
      float heEdge=min(heSize.x*.5-heJoint.x,heSize.y*.5-heJoint.y);
      float heGap=1.-smoothstep(.003,.009+hePixel,heEdge);
      float heTile=heNoise(vec3(floor(heUV),heSeed));
      heBump-=.008*heGap*heFade;
      heShade+=((heTile-.5)*.084-.23*heGap)*(1.-smoothstep(.012,.09,hePixel));
    }
    ${photos ? photoFinish : ''}
    ${city ? wallPatina : ''}
    ${city ? pavement : ''}
    diffuseColor.rgb*=mix(1.,heShade,heFade);
    diffuseColor.rgb+=vec3(.48,.66,.85)*heFade*heGrazing*(.024+.24*heWet);
  }
`
}
// Perturb the physical lighting normal with the same height field as the albedo.
// Derivatives are evaluated outside per-surface branches.
const relief = `
  vec3 heX=dFdx(-vViewPosition),heY=dFdy(-vViewPosition);
  vec3 heA=cross(heY,normal),heB=cross(normal,heX);
  float heDet=dot(heX,heA);
  vec3 heGrad=sign(heDet)*(dFdx(heBump)*heA+dFdy(heBump)*heB);
  normal=normalize(normal-heGrad/max(abs(heDet),.0000001));
  roughnessFactor=mix(roughnessFactor,.15,hePolish);
`
function shapeCode(shape: string) {
  if (shape === 'box') return 1
  if (shape === 'leaf') return 2
  if (shape === 'round') return 5
  if (shape === 'grass') return 4
  return shape === 'pole' || shape === 'cone' ? 3 : 0
}
function eligible(mat: Material) {
  return (
    (mat instanceof MeshLambertMaterial ||
      mat instanceof MeshStandardMaterial ||
      mat instanceof MeshPhongMaterial) &&
    !mat.transparent &&
    !mat.map
  )
}
export function finishes(root: Object3D, seed: number, cpu = false) {
  const blocks = root instanceof Scene && isCity(seed) ? streetBlocks(root) : undefined
  const night = { value: 0 }
  const photos = root instanceof Scene ? photographs(!!blocks) : undefined
  const detail = finish(!!blocks, !!photos)
  const clock = { value: 0 },
    wet = { value: 0 },
    place = { value: (seed % 97) * 0.37 }
  const restore = new Map<Material, () => void>()
  function attach(mat: Material) {
    if (mat instanceof ShaderMaterial && mat.userData.earthFacade && photos) {
      Object.assign(mat.uniforms, photos.uniforms, {
        heStreet: { value: !!blocks },
        heBlocks: { value: blocks ?? null },
      })
      return
    }
    // Retain original material colours and custom shaders on software WebGL.
    if (cpu || restore.has(mat) || !eligible(mat)) return
    const hook = mat.onBeforeCompile,
      key = mat.customProgramCacheKey
    const signature = key.call(mat)
    mat.customProgramCacheKey = () =>
      signature + (photos ? '-photos' : '') + (blocks ? '-earth-street-v1' : '-earth-surface-v2')
    mat.onBeforeCompile = function (shader, renderer) {
      hook.call(this, shader, renderer)
      if (!shader.vertexShader.includes('#include <project_vertex>')) return
      if (blocks) {
        shader.uniforms.heBlocks = { value: blocks }
        shader.uniforms.heNight = night
      }
      if (photos) Object.assign(shader.uniforms, photos.uniforms)
      shader.uniforms.heClock = clock
      shader.uniforms.heDamp = wet
      shader.uniforms.heSeed = place
      shader.uniforms.heKind = { value: shapeCode(mat.userData.earthShape) }
      shader.vertexShader =
        'varying float heLot; varying vec3 hePosition,heDimensions; uniform float heKind,heClock,heSeed;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          vertex + '\n#include <project_vertex>',
        )
      shader.fragmentShader =
        'varying float heLot; varying vec3 hePosition,heDimensions; uniform float heDamp,heSeed,heKind;\n' +
        grain +
        (photos ? photoUniforms : '') +
        (blocks ? streetUniforms : '') +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n' + detail,
        )
      if (mat instanceof MeshStandardMaterial) {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n' + relief,
        )
      }
    }
    mat.needsUpdate = true
    restore.set(mat, () => {
      mat.onBeforeCompile = hook
      mat.customProgramCacheKey = key
      mat.needsUpdate = true
    })
  }
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    if (Array.isArray(o.material)) o.material.forEach(attach)
    else attach(o.material)
  })
  return {
    frame(v: Eye, inside: boolean) {
      if (!cpu && (v.level ?? 100) >= 40) photos?.request()
      night.value = v.darkness ?? Number(!!v.night)
      clock.value = inside ? 0 : (v.seconds ?? 0)
      wet.value = inside ? 0 : (v.mist ?? Number(v.rain))
    },
    dispose() {
      photos?.dispose()
      blocks?.dispose()
      restore.forEach((fn) => fn())
      restore.clear()
    },
  }
}
