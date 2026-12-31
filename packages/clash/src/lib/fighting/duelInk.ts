import type { Mesh, MeshBasicMaterial, Object3D } from 'three'

// Light follows the moving normals. Keep the eye decals, masked abilities and aura translucent.
const shaded = new WeakSet<MeshBasicMaterial>()
function shade(material: MeshBasicMaterial) {
  if (
    !material?.isMeshBasicMaterial ||
    material.transparent ||
    material.map ||
    shaded.has(material)
  )
    return
  shaded.add(material)
  const previous = material.onBeforeCompile
  const key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + '-clash-ink-1'
  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer)
    shader.vertexShader =
      'varying vec3 clashNormal;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nclashNormal = normalize(normalMatrix * normal);',
      )
    shader.fragmentShader =
      'varying vec3 clashNormal;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 n=normalize(clashNormal);
        float lamp=dot(n,normalize(vec3(-0.18,0.77,0.64)));
        vec3 shade=mix(vec3(0.49,0.40,0.54),vec3(0.82,0.81,0.92),smoothstep(-0.08,-0.05,lamp));
        shade=mix(shade, vec3(1.11,1.055,1.),smoothstep(0.38,0.42,lamp));
        float rim = 1.-smoothstep(.17,.225,abs(n.z));
        outgoingLight=outgoingLight*shade + rim*vec3(0.33,0.25,0.17);
        outgoingLight=mix(vec3(.004,.006,.014),outgoingLight,smoothstep(.058,.102,abs(n.z)));
        #include <opaque_fragment>
      `,
      )
  }
  material.needsUpdate = true
}
export function inkFigure(root: Object3D) {
  root.traverse((node) => {
    const mesh = node as Mesh
    if (!mesh.isMesh || !mesh.geometry.attributes.normal) return
    if (Array.isArray(mesh.material)) mesh.material.forEach((m) => shade(m as MeshBasicMaterial))
    else shade(mesh.material as MeshBasicMaterial)
  })
}
