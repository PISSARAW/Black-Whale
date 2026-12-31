import * as THREE from 'three'

export function createLighting(scene: THREE.Scene) {
  const ambient = new THREE.HemisphereLight(0xe9e9da, 0x746550, 1.35)
  const key = new THREE.DirectionalLight(0xffe6bb, 2)
  const fill = new THREE.DirectionalLight(0xc8d7e2, 0.65)
  key.position.set(-12, 19, 9)
  fill.position.set(6, 8, -14)
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.00015
  key.shadow.normalBias = 0.075
  key.shadow.autoUpdate = false
  scene.add(ambient, key, key.target, fill)

  const lighting = {
    exterior: { sky: 0xb9b7a3, fog: 0.0045, intensity: 1.55, fill: 0.65, ambience: 1.52 },
    interior: { sky: 0x24231f, fog: 0, intensity: 1.12, fill: 0.92, ambience: 1.72 },
    forest: { sky: 0x8c9782, fog: 0.018, intensity: 1.26, fill: 0.58, ambience: 1.26 },
    dusk: { sky: 0x2a343a, fog: 0.019, intensity: 1.14, fill: 0.7, ambience: 1.27 },
    mist: { sky: 0xa5ad9e, fog: 0.042, intensity: 0.84, fill: 0.55, ambience: 1.58 },
  } as const

  function shadeModel(model: THREE.Group) {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      object.castShadow = materials.some(
        (material) => !material.transparent && !(material instanceof THREE.MeshBasicMaterial),
      )
      object.receiveShadow = object.castShadow
    })
  }

  function placeSun(model: THREE.Group) {
    const bounds = new THREE.Box3().setFromObject(model)
    const center = bounds.getCenter(new THREE.Vector3())
    const size = bounds.getSize(new THREE.Vector3()).length() * 0.54
    const projection = key.shadow.camera
    projection.left = -size
    projection.right = size
    projection.top = size
    projection.bottom = -size
    projection.far = size * 4
    projection.updateProjectionMatrix()
    key.target.position.copy(center)
    key.position.set(-size * 0.77, size * 1.55, size * 0.81).add(center)
    key.shadow.needsUpdate = true
  }

  function setLighting(mode: keyof typeof lighting, model: THREE.Group) {
    const values = lighting[mode]
    scene.background = new THREE.Color(values.sky)
    scene.fog = values.fog ? new THREE.FogExp2(values.sky, values.fog) : null
    key.intensity = values.intensity
    fill.intensity = values.fill
    ambient.intensity = values.ambience
    key.castShadow = mode !== 'interior'
    if (key.castShadow) placeSun(model)
    else {
      key.position.set(-12, 19, 9)
      key.target.position.set(0, 0, 0)
    }
  }

  return { shadeModel, setLighting, dispose: () => key.shadow.dispose() }
}
