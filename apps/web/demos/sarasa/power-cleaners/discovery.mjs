import * as T from 'three'
import { prepareVideoRoom, playVideoRoom } from '../meteor-city/openingVideoRoom'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'

export function prepareDiscovery(renderer, soundtrackTime) {
  const room = prepareVideoRoom()
  const { av } = room
  const screen = av.room.getObjectByName('av-crt-screen')
  const raster = document.createElement('canvas')
  raster.width = 480
  raster.height = 360
  const paint = raster.getContext('2d')
  const texture = new T.CanvasTexture(raster)
  texture.colorSpace = T.SRGBColorSpace
  screen.material = new T.MeshBasicMaterial({ map: texture })
  const camera = new T.PerspectiveCamera(39, 16 / 9, 0.045, 30)
  const { lerp, smoothstep } = T.MathUtils
  const CRT = new T.Vector3(2.16, 1.162, -0.486)
  const frontOfScreen = new T.Vector3(1.86, 1.18, -0.45)

  function setRaster(t, drawing) {
    paint.fillStyle = '#141e2e'
    paint.fillRect(0, 0, raster.width, raster.height)
    paint.drawImage(drawing, 0, 45, raster.width, 270)
    paint.fillStyle = '#10212b43'
    for (let y = 44; y < 317; y += 3) paint.fillRect(0, y, raster.width, 1)
    if (t > 6.4 && t < 7.24) {
      paint.fillStyle = '#c9dde6'
      const y = 65 + ((t * 420) % 234)
      paint.fillRect(0, y, raster.width, 4)
      paint.fillStyle = '#e5ece5'
      paint.font = '17px monospace'
      paint.fillText('◀◀', 24, 73)
    }
    texture.needsUpdate = true
  }

  return function draw(t, drawCartoon) {
    const source =
      t < 6.45 ? soundtrackTime + t - 2.85 : soundtrackTime + 2.8 - 7.4 * smoothstep(t, 6.45, 7.25)
    drawCartoon(source)
    if (t >= 1.79 && t < 3.09) return

    setRaster(t, renderer.domElement)
    const breath = Math.max(0, Math.sin((t - 3.36) * 13.5))
    const jaw = t >= 3.37 && t < 4.23 ? 0.18 + 0.36 * breath : 0
    playVideoRoom(room, 151.2, [jaw, 0])
    room.overlay.visible = false
    room.glow.intensity = 4.6
    const { kuroro, paku } = av
    const lean = smoothstep(t, 3.07, 3.65)
    const turn = smoothstep(t, 7.15, 8.15)
    const k = kuroro.cast
    k.model.root.position.set(1.54 - 0.11 * turn, 0, -0.46)
    k.model.root.rotation.y = Math.PI / 2 + 1.69 * turn
    k.rig.head.rotation.y = 0.18 + 0.15 * turn
    k.rig.head.rotation.x = -0.07 - 0.04 * lean
    k.rig.figure.rotation.x = 0.045 * lean
    const palm = lean * (1 - smoothstep(t, 4.5, 5.85))
    const action = {
      root: k.rig.arms[1],
      hinge: k.model.joints.elbows[1],
      end: k.model.joints.hands[1],
    }
    if (palm > 0) {
      reachHumanLimb(action, frontOfScreen, {
        weight: 0.85 * palm,
        reference: action.root.quaternion.clone(),
      })
      humanHandRig(action.end)?.pose('fist', 0.2 * palm)
    }
    drawExpressionFace(
      kuroro.face,
      {
        ...EXPRESSION_REST,
        eye: 1.06,
        jaw,
        gaze: 0.08 + 0.28 * turn,
        brow: 0.11 * lean,
        smile: 0.16 * turn,
      },
      t,
    )
    paku.cast.model.root.position.set(1.17, 0, -1.02)
    paku.cast.model.root.rotation.y = lerp(1.19, 0.5, turn)
    paku.cast.rig.head.rotation.y = 0.04 + 0.46 * smoothstep(t, 3.1, 4.66) - 0.26 * turn
    paku.cast.rig.head.rotation.x = -0.08

    if (t < 1.79) {
      const glide = smoothstep(t, 0, 1.79)
      camera.position.set(
        lerp(0.52, 1.66, glide),
        lerp(1.3, 1.17, glide),
        lerp(-0.15, -0.48, glide),
      )
      camera.lookAt(CRT)
      camera.fov = lerp(43, 27, glide)
    } else if (t < 5.98) {
      const glide = smoothstep(t, 3.09, 5.98)
      camera.position.set(1.97 - 0.16 * glide, 1.28 + 0.04 * glide, -1.64)
      camera.lookAt(1.38 + 0.09 * glide, 1.13, -0.64)
      camera.fov = 43
    } else if (t < 7.27) {
      camera.position.set(1.73, 1.18, -0.47)
      camera.lookAt(CRT)
      camera.fov = 37
    } else {
      const glide = smoothstep(t, 7.27, 9.5)
      camera.position.set(2.08 - 0.06 * glide, 1.34, -1.74)
      camera.lookAt(1.3, 1.14, -0.67)
      camera.fov = 40
    }
    camera.updateProjectionMatrix()
    renderer.render(av.scene, camera)
  }
}
