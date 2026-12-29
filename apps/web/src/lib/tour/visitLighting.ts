import type { Group, Material, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three'
import type { DeckMaterials } from './deckMaterials'

// Keep the baked falloff, sky pools and coloured light from techniques.
// A world-space finish follows the surface even while the camera pans.
const steel = /* glsl */ `
  {
    vec3 n = inverseTransformDirection(normal, viewMatrix);
    vec3 weights = abs(n);
    vec2 uv = weights.y > .72 ? vVisitPoint.xz :
      vec2(weights.x > weights.z ? vVisitPoint.z : vVisitPoint.x, vVisitPoint.y);
    float along = uv.x * 47.0 + 1.8 * sin(uv.y * 1.4) + sin(uv.x * 11.0 + uv.y * .48);
    float grain = sin(along) * .5 + sin(along * 2.71 + uv.y * 1.2) * .25;
    float coverage = 1.0 - smoothstep(.5, 2.9, fwidth(along));
    float warmth = smoothstep(.015,.18,diffuseColor.r-diffuseColor.b);
    float fibre = mix(.042,.095,warmth) * grain * coverage;
    float key = dot(n, normalize(vec3(-.44,.81,.39)));
    vec3 bounce = mix(vec3(.84,.89,.97),vec3(1.09,1.044,.99),key*.5+.5);
    float facing = clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
    float rim = (1.0-facing)*(1.0-facing);
    float polish = .17 * max(0.0,n.y) * rim;
    outgoingLight *= bounce * (1.0 + fibre + polish);
    // Warm highlights roll off before channel clipping on pale tablecloths.
    vec3 peak = max(vec3(0.),outgoingLight - .66);
    outgoingLight -= peak * peak / (peak + .52);
  }
`
function finishSurface(material: MeshLambertMaterial) {
  const previous = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer)
    shader.vertexShader =
      'varying vec3 vVisitPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vVisitPoint=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 vVisitPoint;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        steel + '\n#include <opaque_fragment>',
      )
  }
  material.customProgramCacheKey = () => key.call(material) + '|visit-finish-v1'
}

export function finishVisitDeck(paint: DeckMaterials) {
  finishSurface(paint.surface)
  finishSurface(paint.skylit)
}

// Only the solid, vertex-toned masses of the near rig use the cabin light.
// Ink, eyes, glass, emissive effects and the distant silhouettes remain intact.
const cloth = /* glsl */ `
  #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
    vec3 vVisitNormal = normalize(normalMatrix * normal);
    vec3 vVisitKey = normalize(mat3(viewMatrix) * vec3(-.44,.81,.39));
    float topLight = dot(vVisitNormal, vVisitKey);
    float contour = 1.0 - abs(vVisitNormal.z);
    vec3 shade = mix(vec3(.72,.79,.92), vec3(1.13,1.07,1.00),topLight*.5+.5);
    vColor.rgb *= shade + vec3(.105,.092,.073) * contour * contour;
  #endif
`
const finished = new WeakSet<Material>()
function shadeCloth(material: MeshBasicMaterial) {
  if (finished.has(material) || !material.vertexColors || material.transparent) return
  finished.add(material)
  const previous = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer)
    shader.vertexShader = shader.vertexShader.replace(
      '#include <color_vertex>',
      '#include <color_vertex>\n' + cloth,
    )
  }
  material.customProgramCacheKey = () => key.call(material) + '|visit-fabric-v1'
  material.needsUpdate = true
}

export function lightPassengers(near: Group) {
  near.traverse((part) => {
    const mesh = part as Mesh
    if (!mesh.isMesh || !mesh.geometry.hasAttribute('normal')) return
    const material = mesh.material as MeshBasicMaterial
    if (material.isMeshBasicMaterial) shadeCloth(material)
  })
}
