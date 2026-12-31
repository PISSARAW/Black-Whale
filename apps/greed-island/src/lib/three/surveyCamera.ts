import * as THREE from 'three'
import { groundPoint, islandLength, islandWidth } from '@black-whale/island-kit/geography'
import { outerGroundAt } from '../outerCityWorld'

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

  let ratio = 1
  let following = false

  function frame() {
    const radius = following
      ? Math.max(78, 105 / ratio)
      : Math.max(islandLength * 0.53, (islandWidth * 0.53) / ratio)
    camera.left = -radius * ratio
    camera.right = radius * ratio
    camera.top = radius
    camera.bottom = -radius
    camera.updateProjectionMatrix()
  }

  return {
    resize(aspect: number) {
      ratio = aspect
      frame()
    },
    render(renderer: THREE.WebGLRenderer, focus: THREE.Vector3) {
      const local = Boolean(outerGroundAt(groundPoint(focus.x, focus.z)))
      if (local !== following) {
        following = local
        frame()
      }
      camera.position.x = following ? focus.x : 0
      camera.position.z = following ? focus.z : 0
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
