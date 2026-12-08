import * as THREE from 'three'
import { blackWhaleHull } from '../blackWhaleHull'
import { ease, face } from '../cast'
import { escapeAtSeaStage } from '../escapeAtSea'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { clockLabels } from '../photo'
import { skinExposure } from '../twoHorizonsLight'
import { bedroomAtNight, fugetsuNight } from './secondWaveWormSet'

export const duration = 11

function digitalPlate() {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 380
  const plate = canvas.getContext('2d')!
  plate.fillStyle = '#111923'
  plate.fillRect(0, 0, 960, 380)
  plate.font = '242px monospace'
  plate.textBaseline = 'middle'
  plate.fillStyle = '#bfd4a7'
  plate.shadowBlur = 19
  plate.shadowColor = '#a7b482'
  plate.fillText('01:27', 114, 202)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(.443, .165),
    new THREE.MeshBasicMaterial({ map }))
  glass.position.set(-3.25, .84, 9.087)
  glass.rotation.y = Math.PI
  return glass
}

function darkness(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const effect = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { cover: { value: 0 } },
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'uniform float cover; void main() { gl_FragColor = vec4(.023,.034,.050,cover); }',
  })
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), effect))
  return (cover: number) => {
    if (cover < .006) return
    effect.uniforms.cover!.value = cover
    renderer.autoClear = false
    renderer.render(scene, camera)
    renderer.autoClear = true
  }
}

function seaStage(visibleHull: boolean) {
  const sea = escapeAtSeaStage(false)
  sea.boat.visible = false
  sea.water.wakeStrength.value = 0
  const hull = blackWhaleHull()
  hull.scale.setScalar(.76)
  hull.rotation.y = .14
  sea.scene.add(hull)
  const limits = new THREE.Box3().setFromObject(hull)
  const wash = new THREE.SpotLight(0x89b4dc, 3600, 135, .62, .81, 1.14)
  wash.position.set(-29, 37, 38)
  wash.target.position.set(-12, 6, 0)
  sea.scene.add(wash, wash.target)
  if (visibleHull) {
    const rim = new THREE.DirectionalLight(0xb4d3ff, 1.95)
    rim.position.set(-27, 18, 29)
    sea.scene.add(rim, new THREE.HemisphereLight(0x8ba6c9, 0x283445, .47))
  }
  return { ...sea, limits }
}

function dozes(t: number, fugetsu: ReturnType<typeof fugetsuNight>) {
  const stir = ease(8.79, 10.44, t)
  fugetsu.update(40 + t * .55)
  fugetsu.root.position.set(-5.73, .85 + .012 * Math.sin(t * 2.7), 7.49)
  fugetsu.root.rotation.y = .55
  fugetsu.rig.figure.rotation.x = -1.39 + .071 * stir
  fugetsu.rig.figure.rotation.z = -.16 + .12 * stir
  fugetsu.head.rotation.x += .13 * stir
  fugetsu.head.rotation.y -= .10 * stir
  face(fugetsu, { t: 75 + t, look: .23 * stir, details: {
    eye: .04 + .51 * stir, eyeAsymmetry: .18 * stir, brow: .13 + .16 * stir,
    mouthPress: .02 + .12 * stir,
  } })
  return new THREE.Box3().setFromObject(fugetsu.head, true).getCenter(v())
}

export function clockToSea(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, visibleHull: boolean) {
  const { scene, bedside, window } = bedroomAtNight()
  const fugetsu = fugetsuNight('lying')
  const sea = seaStage(visibleHull)
  const ink = skinExposure(fugetsu.root, true)
  const shaded = darkness(renderer)
  scene.add(fugetsu.root, digitalPlate(), clockLabels())
  return (t: number) => {
    const pulse = .008 * Math.sin(t * 11.6) * arc(t, [7.48, 8.0, 8.24, 9.06])
    if (t < 2.37) {
      const approach = ease(.18, 2.3, t)
      dozes(t, fugetsu)
      frame(camera, { at: v(-3.25 + .024 * approach, .859, 8.09 + .93 * approach),
        look: v(-3.25 + .032 * approach, .84, 9.092), fov: 25 + 6 * approach })
      renderer.render(scene, camera)
      shaded(ease(1.97, 2.37, t))
      return
    }
    if (t < (visibleHull ? 8 : 7.65)) {
      const run = ease(2.38, visibleHull ? 8 : 7.62, t)
      sea.water.clock.value = 9 + t * .74
      const length = sea.limits.max.x - sea.limits.min.x
      const bow = sea.limits.min.x
      const side = sea.limits.max.z
      frame(camera, { at: v(bow - 12 + (visibleHull ? .24 : .43) * length * run, 4.9 + 2.43 * run, side + 17.7 - 9.4 * run),
        look: v(bow + (.16 + (visibleHull ? .15 : .36) * run) * length, 9.11 - .22 * run, -.83), fov: 49 })
      sea.skyDome.position.copy(camera.position)
      renderer.render(sea.scene, camera)
      shaded(visibleHull ? .72 * (1 - ease(2.37, 2.93, t)) : 1 - ease(2.37, 2.93, t) + ease(7.10, 7.65, t))
      return
    }
    const wakes = ease(7.62, 10.9, t)
    const eye = dozes(t, fugetsu).add(v(.022, .062, -.012))
    window.intensity = 1.05
    bedside.position.set(-5.14, 1.37, 7.47)
    bedside.intensity = .93 + 3.3 * ease(8.79, 10.8, t)
    ink(bedside.position, .53 + .64 * wakes)
    frame(camera, { at: eye.clone().add(v(.77 - .18 * wakes, .48 - .12 * wakes, .62 - .16 * wakes + pulse)),
      look: eye.clone().add(v(.028, -.012 + .021 * wakes, .01)), fov: 47 - 7 * wakes })
    renderer.render(scene, camera)
    shaded(1 - ease(7.65, 8.18, t))
  }
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  return clockToSea(renderer, camera, false)
}
