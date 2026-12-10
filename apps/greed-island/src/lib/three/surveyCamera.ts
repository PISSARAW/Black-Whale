import * as THREE from 'three'
import { islandLength, islandWidth } from '../geography'

export function makeSurveyCamera(scene: THREE.Scene) {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000)
  camera.position.set(0, 420, 0)
  camera.up.set(0, 0, -1)
  camera.lookAt(0, 0, 0)
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(1.2, 2.2, 24),
    new THREE.MeshBasicMaterial({ color: '#fff2be', depthTest: false, toneMapped: false }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.visible = false
  marker.renderOrder = 20
  scene.add(marker)

  function resize(aspect: number) {
    const radius = Math.max(islandLength * 0.53, (islandWidth * 0.53) / aspect)
    camera.left = -radius * aspect
    camera.right = radius * aspect
    camera.top = radius
    camera.bottom = -radius
    camera.updateProjectionMatrix()
  }

  return {
    resize,
    render(renderer: THREE.WebGLRenderer, focus: THREE.Vector3) {
      marker.position.copy(focus)
      marker.position.y += 0.5
      marker.visible = true
      const fog = scene.fog
      scene.fog = null
      renderer.render(scene, camera)
      scene.fog = fog
      marker.visible = false
    },
  }
}
