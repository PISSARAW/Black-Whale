import { RepeatWrapping, TextureLoader, type Texture } from 'three'

// Sample encoded albedo as a ratio to its local average. This preserves the
// authored colours and lets one image serve light and dark stone alike.
const assets = [
  'forest_ground_04',
  'rock_face_03',
  'grass_path_2',
  'concrete_wall_004',
  'bark_brown_02',
  'red_brick_03',
  'asphalt_02',
  'concrete_pavement_02',
]
export function photographs(city = false) {
  const ready = new Float32Array(assets.length)
  const maps = assets.map(() => ({ value: null as Texture | null }))
  const uniforms: Record<string, { value: Texture | null | Float32Array }> = {
    heReady: { value: ready },
  }
  maps.forEach((map, i) => {
    uniforms['hePhoto' + i] = map
  })
  let started = false,
    closed = false
  return {
    uniforms,
    request() {
      if (started || typeof document === 'undefined') return
      started = true
      const loader = new TextureLoader()
      assets.slice(0, city ? 8 : 6).forEach((name, i) => {
        const texture = loader.load(
          '/earth/materials/' + name + '.jpg',
          () => {
            if (closed) return texture.dispose()
            maps[i]!.value = texture
            ready[i] = 1
          },
          undefined,
          () => texture.dispose(),
        )
        texture.wrapS = texture.wrapT = RepeatWrapping
        texture.anisotropy = 4
      })
    },
    dispose() {
      closed = true
      maps.forEach((m) => m.value?.dispose())
    },
  }
}
export const photoUniforms =
  assets.map((_, i) => 'uniform sampler2D hePhoto' + i + ';').join('\n') +
  `
 uniform float heReady[8];
 vec3 hePattern(sampler2D tex,vec2 uv,vec2 dx,vec2 dy,float ready){
   if(ready<.5) return vec3(1.);
   vec3 color=textureGrad(tex,uv,dx,dy).rgb;
   vec3 mean=textureLod(tex,uv,9.).rgb;
   return clamp(color/max(mean,vec3(.045)),.18,2.4);
 }
`
export const photoFinish = `
    bool upright=abs(heN.y)<.58;
    bool green=diffuseColor.g>diffuseColor.r*1.12 && diffuseColor.g>diffuseColor.b*1.08;
    bool trunk=heKind==3. && upright && heDimensions.y>1.6 && diffuseColor.r>diffuseColor.g*1.26;
    bool rock=heKind==5. && max(heDimensions.x,heDimensions.z)>.6;
    bool floorFace=heN.y>.58 && (heKind==0. || max(heDimensions.x,heDimensions.z)>3.);
    bool wall=heWall && upright && !heGlass;
    if(trunk || rock || floorFace || wall || heKind==2.){
      vec3 U=upright && abs(heN.z)<abs(heN.x)?vec3(0,0,1):vec3(1,0,0);
      vec3 V=upright?vec3(0,1,0):vec3(0,0,1);
      float span=trunk?2.1:wall?3.6:rock?4.7:heKind==2.?1.8:3.2;
      vec2 uv=vec2(dot(hePosition,U),dot(hePosition,V))/span;
      vec2 dx=vec2(dot(heDx,U),dot(heDx,V))/span;
      vec2 dy=vec2(dot(heDy,U),dot(heDy,V))/span;
      vec3 pattern;
      if(trunk) pattern=hePattern(hePhoto4,uv,dx,dy,heReady[4]);
      else if(rock) pattern=hePattern(hePhoto1,uv,dx,dy,heReady[1]);
      else if(wall && diffuseColor.r>diffuseColor.b*1.48)
        pattern=hePattern(hePhoto5,uv,dx,dy,heReady[5]);
      else if(green) pattern=hePattern(hePhoto2,uv,dx,dy,heReady[2]);
      else if(floorFace && diffuseColor.r>diffuseColor.b*1.8)
        pattern=hePattern(hePhoto0,uv,dx,dy,heReady[0]);
      else pattern=hePattern(hePhoto3,uv,dx,dy,heReady[3]);
      if(floorFace && !green && diffuseColor.r>diffuseColor.b*1.8){
        vec2 shift=vec2(heStone(vec3(uv*.74,heSeed)),heStone(vec3(uv*.74,7.)));
        vec3 second=hePattern(hePhoto0,uv.yx*.64+shift*.16,dx.yx*.64,dy.yx*.64,heReady[0]);
        pattern=mix(pattern,second,smoothstep(.25,.75,shift.x));
        pattern*=.81+.38*shift.y;
      }
      float grain=dot(pattern-1.,vec3(.28,.55,.17));
      heBump+=grain*heFade*(rock?.033:.009);
      diffuseColor.rgb*=mix(vec3(1.),pattern*pattern,heFade*(wall?.48:.73));
    }
`
