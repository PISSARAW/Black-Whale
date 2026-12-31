import { registerLamp, inspection } from './roomInspection'
import { WOBLE_LINEN } from './wobleBed'
import type * as Three from 'three'
import { floorOf } from './blueprint'
import { isPrincesCorridor } from './princesQuartersView'
import type { RoomDetailOptions } from './TierView'
import { roomLightMap, type FinishZone } from './roomLightMap'
import { WOBLE_BEDROOM } from './wobleView'
import type { Space } from '@black-whale/scene-kit/tour/types'

type MapData = ReturnType<typeof roomLightMap>
const header = /* glsl */ `
varying vec3 vRoomPoint;
uniform vec4 uRoomRect;
uniform sampler2D uRoomLighting;
vec3 localLight(vec3 p){
  return texture2D(uRoomLighting,(p.xz-uRoomRect.xy)*uRoomRect.zw).rgb;
}
`
const finish = /* glsl */ `
uniform float uRoomBase;
uniform float uInspection;
uniform vec3 uLocalTint;
uniform float uFreight;
uniform vec3 uLinenTint;
float grainHash(vec2 p){
  vec3 q=fract(p.xyx*vec3(0.1031,0.11369,0.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float fibre(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.0-2.0*f);
  return mix(mix(grainHash(i),grainHash(i+vec2(1.,0.)),f.x),
             mix(grainHash(i+vec2(0.,1.)),grainHash(i+1.),f.x),f.y)-0.5;
}
`
const shade = /* glsl */ `
{
  vec3 p=vRoomPoint;
  p.y-=uRoomBase;
  vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
  vec3 viewDir=normalize(vViewPosition);
  float edge=pow(1.0-clamp(abs(dot(normal,viewDir)),0.,1.),3.);
  vec3 lamps=localLight(p);
  float wall=lamps.g*exp(-1.9*abs(p.y-1.86));
  vec3 tint=mix(vec3(1.,0.78,0.50),vec3(0.67,0.84,1.),uFreight);
  vec2 uv=abs(n.y)>0.65?p.xz:vec2(abs(n.x)>0.7?p.z:p.x,p.y);
  float fade=1.-smoothstep(0.012,0.065,max(fwidth(uv.x),fwidth(uv.y)));
  float mottling=fibre(uv*3.1);
  float threads=fibre(uv*vec2(2.6,61.)+mottling*2.);
  // The batch shades each vertex by a scalar. Chromaticity survives that step.
  float linen=1.-step(0.002,distance(normalize(max(diffuseColor.rgb,vec3(0.0001))),uLinenTint));
  float textile=max(linen,step(diffuseColor.g*4.+0.035,diffuseColor.r));
  float weave=fibre(uv*95.);
  float dyed = smoothstep(0.018,0.10,abs(diffuseColor.r-diffuseColor.b));
  float textureGain=mix(threads*mix(0.23,1.,max(uFreight,dyed)),weave,textile);
  float shine=pow(max(dot(reflect(-viewDir,normal),normalize(mat3(viewMatrix)*vec3(0.35,0.9,-0.25))),0.),14.);
  float pool=lamps.r*(0.6+0.4*max(n.y,0.));
  float rim=(0.055*edge+0.13*shine)*(1.-textile);
  outgoingLight*=vec3(1.12)+tint*(pool*0.85+wall*2.7);
  outgoingLight+=diffuseColor.rgb*tint*(0.085+pool*0.28+wall*0.92);
  // A soft reflection of the baked ceiling pools fades out on fabric and matte walls.
  vec3 reflected=transformDirectionByInverseViewMatrix(reflect(-viewDir,normal),viewMatrix);
  vec2 hit=p.xz+reflected.xz*max(0.,2.8-p.y)/max(.08,reflected.y);
  vec2 sampleUv=(hit-uRoomRect.xy)*uRoomRect.zw;
  float inside=1.-smoothstep(.43,.5,max(abs(sampleUv.x-.5),abs(sampleUv.y-.5)));
  float sheen=texture2D(uRoomLighting,sampleUv).r*inside*smoothstep(.08,.38,reflected.y);
  outgoingLight+=tint*sheen*(.035+.16*edge)*(1.-textile)*max(n.y,0.);
  outgoingLight+=tint*(rim*(0.22+pool)+0.085*wall);
  outgoingLight*=1.+mottling*0.14+fade*textureGain*0.19;
  outgoingLight*=mix(vec3(1.),vec3(0.54,0.61,0.72),linen);
  outgoingLight*=1.-0.45*lamps.b*(1.-smoothstep(0.,0.55,p.y));
}
`

// A single map sample on the general path, shared by all batches of a room.
const localShade = /* glsl */ `
{
  vec3 p=vRoomPoint;
  p.y-=uRoomBase;
  vec3 lamps=localLight(p);
  vec3 n=transformDirectionByInverseViewMatrix(normal,viewMatrix);
  vec2 surface=abs(n.y)>.65?p.xz:vec2(abs(n.x)>.7?p.z:p.x,p.y);
  float nearGrain=1.-smoothstep(.012,.065,length(fwidth(surface)));
  float grain=grainHash(surface*vec2(34.,138.))-.5;
  float floorContact=lamps.b*(1.-smoothstep(0.,.55,p.y));
  float facing=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
  float rim=pow(1.-facing,3.);
  vec3 pool=uLocalTint*lamps.r;
  outgoingLight*=1.+pool*.48;
  outgoingLight+=diffuseColor.rgb*uLocalTint*(.065+.21*lamps.r);
  outgoingLight+=pool*rim*.065;
  outgoingLight*=(1.+nearGrain*grain*.12)*(1.-floorContact*.43);
}`
function zoneFor(space: Space): FinishZone {
  if (space.tierId === 'interior-room-1014') return 'suite'
  if (isPrincesCorridor(space.id)) return 'passage'
  if (space.id === 'tier-5-hangar-entrance') return 'freight'
  return 'local'
}

function lightingUniforms(map: MapData) {
  return { uRoomLighting: { value: map.texture }, uRoomRect: { value: map.rect } }
}

function lightMaterial(
  material: Three.MeshLambertMaterial,
  map: MapData,
  room: { floor: number; zone: FinishZone; linen: Three.Vector3; lamp: { value: number } },
) {
  const before = material.onBeforeCompile
  const key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '|room-finish-v2|' + room.zone
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer)
    Object.assign(shader.uniforms, lightingUniforms(map), {
      uInspection: room.lamp,
      uLocalTint: { value: map.tint },
      uRoomBase: { value: room.floor },
      uLinenTint: { value: room.linen },
      uFreight: { value: Number(room.zone === 'freight') },
    })
    shader.vertexShader =
      'varying vec3 vRoomPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vRoomPoint = (modelMatrix * vec4(transformed,1.)).xyz;',
      )
    shader.fragmentShader =
      header +
      finish +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        (room.zone === 'local' ? localShade : shade) + inspection + '\n#include <opaque_fragment>',
      )
  }
}

// Clip the contact wash to the room footprint, including concave corners.
function contactWash(THREE: typeof Three, map: MapData, room: { space: Space; floor: number }) {
  const shape = new THREE.Shape(room.space.footprint.map(([x, z]) => new THREE.Vector2(x, -z)))
  const geometry = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)
  geometry.translate(0, room.floor + 0.006, 0)
  const material = new THREE.ShaderMaterial({
    uniforms: lightingUniforms(map),
    transparent: true,
    depthWrite: false,
    blending: THREE.MultiplyBlending,
    premultipliedAlpha: true,
    vertexShader: `varying vec3 vRoomPoint;
      void main(){vRoomPoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      header +
      `
      void main(){
        vec3 light=localLight(vRoomPoint);
        float gain=0.88+light.r*0.19-light.b*0.60;
        gl_FragColor=vec4(vec3(gain),1.);
      }`,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.name = 'suite-floor-contact'
  mesh.renderOrder = -1
  return mesh
}

/** Only owned, batched decoration materials are patched. The shared hull stays phaseable. */
export function finishRoomDetails(group: Three.Group, options: RoomDetailOptions) {
  const { THREE, plan, spaceId, reveal } = options
  const space = plan.spaces.find((s) => s.id === spaceId)
  if (!space || reveal) return
  const zone = zoneFor(space)
  const lamp = registerLamp(group)
  const floor = floorOf(space, plan.tier)
  const map = roomLightMap(THREE, plan, { space, zone })
  const linen = new THREE.Vector3()
  if (spaceId === WOBLE_BEDROOM) linen.setFromColor(new THREE.Color(WOBLE_LINEN)).normalize()
  const surfaces = new Set<Three.MeshLambertMaterial>()
  group.traverse((child) => {
    const mesh = child as Three.Mesh
    if (!mesh.isMesh || !mesh.geometry.hasAttribute('normal')) return
    for (const material of [mesh.material].flat())
      if (material instanceof THREE.MeshLambertMaterial && !material.transparent)
        surfaces.add(material)
  })
  for (const material of surfaces) lightMaterial(material, map, { floor, zone, linen, lamp })
  const [owner] = surfaces
  if (!owner) return map.texture.dispose()
  group.userData.roomLightBytes = map.texture.image.data?.byteLength
  if (zone === 'suite') group.add(contactWash(THREE, map, { space, floor }))
  // The decoration batch and the contact wash share a map with a single lifetime.
  owner.addEventListener('dispose', () => map.texture.dispose())
}
