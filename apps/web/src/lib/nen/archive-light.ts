import * as THREE from 'three'
import type { ArchiveModel } from './archive-figure'

// Work in display colour for the cel highlights. Retain the original material,
// especially opacity, vertex colours, two-sided surfaces and animated effects.
const vertexShader = `
#include <skinning_pars_vertex>
varying vec3 vNormal;
varying vec3 tint;
void main(){
 #include <beginnormal_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <begin_vertex>
 #include <skinning_vertex>
 vNormal=normalize(normalMatrix*objectNormal);
 tint=vec3(1.);
 #ifdef USE_COLOR
  tint=color.rgb;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
}`
const fragmentShader = `
uniform vec3 diffuse;
uniform float opacity,outline,dark,fur;
varying vec3 vNormal;
varying vec3 tint;
void main(){
 vec3 colour=sRGBTransferOETF(vec4(diffuse*tint,1.)).rgb;
   vec3 N=normalize(vNormal);
   float lum=clamp(dot(N,vec3(-.43,.69,.58)),0.,1.);
   float halo=pow(1.-abs(N.z),2.6)*(.62+.38*N.y);
   float glint=pow(max(0.,dot(N,vec3(-.246,.39,.887))),26.);
   vec3 lit=colour*(vec3(.62,.67,.74)+.09*N.y+vec3(.51,.43,.33)*lum);
   lit+=vec3(.62,.88,1.)*halo*mix(.19,.42,dark)+vec3(.12,.115,.1)*glint;
   lit+=vec3(.68,.84,1.)*.055*max(0.,-N.x);
   if(fur>0.5){
    float rim=pow(1.-abs(N.z),2.1);
    float upper=smoothstep(-1.,1.,N.y);
    float sideLight=pow(max(0.,dot(N,normalize(vec3(.86,.43,.21)))),8.);
    float fill=pow(max(0.,dot(N,normalize(vec3(-.72,.56,.43)))),4.);
    vec3 silk=vec3(.023,.026,.057)+vec3(.077,.085,.12)*(.13+.68*lum+.28*upper)+vec3(.10,.135,.18)*fill;
    silk+=vec3(.33,.412,.493)*sideLight+rim*(.21+.53*upper)*vec3(.62,.846,1.);
    silk+=vec3(.07,.08,.102)*glint+vec3(.026,.019,.02)*max(-N.y,0.);
    if(fur<1.5)lit=silk;
    else if(fur>2.5)lit=vec3(1.,.844,.472)+vec3(.08,.16,.428)*smoothstep(-.53,.39,N.y+.27*N.z);
    else lit=vec3(.9,.93,.97)*(.79+.21*lum);
   }
   lit=mix(lit,colour*.43+vec3(.004,.01,.024)*dark,outline);

   gl_FragColor=vec4(lit,opacity);

}`

export function lightModel(model: ArchiveModel, studio: boolean) {
  const night = { value: studio ? 0 : 1 }
  const styled = new Set<THREE.Material>()
  model.specimen.children[0].traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return
    const cat = model.kind === 'cats-name'
    const eye = cat && mesh.name.startsWith('eye-')
    // The pupils and whiskers originally share a material.
    if (eye) mesh.material = mesh.material.clone()
    const fur = !cat ? 0 : eye ? 3 : mesh.name.startsWith('whisker-') ? 2 : 1
    const material: THREE.Material = mesh.material
    if (styled.has(material) || !('color' in material)) return
    styled.add(material)
    const outline = material.side === THREE.BackSide ? 1 : 0
    material.customProgramCacheKey = () => 'nendex-moonlight'
    material.onBeforeCompile = (shader) => {
      shader.uniforms.fur = { value: fur }
      shader.uniforms.outline = { value: outline }
      shader.uniforms.dark = night
      shader.vertexShader = vertexShader
      shader.fragmentShader = fragmentShader
    }
  })
  return night
}
