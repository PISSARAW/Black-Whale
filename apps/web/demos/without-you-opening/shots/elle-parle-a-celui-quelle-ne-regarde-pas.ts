import * as THREE from 'three'
import { aftermath } from '../aftermath'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, passage, type MouthAt } from '../passage'
import { banquet, diners } from '../sets'
import { skinExposure } from '../twoHorizonsLight'

export const duration = 12

function mouth(t: number): MouthAt {
  return (speaker) => {
    const window = speaker === 'kacho' ? [0.79, 4.86] : speaker === 'guard' ? [5.56, 6.91] : null
    if (!window) return
    const [start, stop] = window
    const effort = arc(t, [start, start + 0.12, stop - 0.16, stop])
    const syllable = 0.34 + 0.27 * Math.sin(t * 32.5) ** 2 + 0.17 * Math.sin(t * 73.8) ** 2
    return [effort * syllable, 0.9 + 0.14 * Math.sin(t * 13.2)]
  }
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b171b)
  const kacho = performer({ id: 'prince-kacho', position: [6.65, 0, -15.4] })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [5.67, 0, -15.36] })
  const guests = diners()
  const hall = banquet(true)
  hall.traverse((node) => {
    if (node instanceof THREE.Light) node.intensity *= 0.67
  })
  scene.add(hall, kacho.root, fugetsu.root, ...guests.map(({ root }) => root))
  const side = passage(scene, { kacho, fugetsu }, camera.clone())
  const act = aftermath(scene, side.cast, camera.clone())
  const melody = side.cast.melody
  const guard = side.cast.guards[1]!
  const key = new THREE.PointLight(0xffd0a0, 10.7, 5, 1.62)
  key.position.set(11.71, 2.04, -15.98)
  scene.add(key)
  const kachoLight = skinExposure(kacho.root, true)
  const melodyLight = skinExposure(melody.root, false)
  return (t: number, speechAt: (time: number) => MouthAt) => {
    kacho.root.position.set(6.65, 0, -15.4)
    fugetsu.root.position.set(5.67, 0, -15.36)
    kacho.root.rotation.y = 1.19
    fugetsu.root.rotation.y = 1.02
    kacho.update(40 + t)
    fugetsu.update(40.34 + t)
    side.play(20 - 1 / 24, mouth(-1))
    const original = speechAt(t + 2)
    const backup = mouth(t)
    act(t + 2, (speaker) => original(speaker) ?? backup(speaker))
    guests.forEach(({ update }, i) => update(40 + t * 0.48 + i * 0.37))
    const aimsTheLastWords = arc(t, [2.34, 3.93, 4.7, 5.16])
    const heardTheReply = ease(6.9, 7.92, t)
    kacho.head.rotation.y += 0.24 * aimsTheLastWords
    if (t < 5.5) kacho.rig.torso.rotation.y += 0.13 * aimsTheLastWords
    face(melody, {
      t: 41.39 + t,
      look: -0.53 * heardTheReply,
      details: {
        eye: 0.96 - 0.19 * heardTheReply,
        brow: 0.13 + 0.22 * heardTheReply,
        mouthPress: 0.05 + 0.18 * heardTheReply,
      },
    })
    melody.head.rotation.y -= 0.18 * heardTheReply
    kachoLight(key.position, 0.81 + 0.34 * aimsTheLastWords)
    melodyLight(v(11.56, 1.99, -15.02), 0.76)
    const k = kacho.head.getWorldPosition(v())
    const g = guard.head.getWorldPosition(v())
    const m = melody.head.getWorldPosition(v())
    const waits = ease(6.92, 10.1, t)
    const at = v(11.1 + 0.43 * waits, 1.28 + 0.04 * waits, -14.78 + 0.12 * waits)
    const look = k
      .lerp(g, 0.25 + 0.24 * ease(4.88, 5.78, t))
      .lerp(m, waits * 0.94)
      .add(v(0, -0.16, 0))
    frame(camera, { at, look, fov: 48 - 10 * waits })
    renderer.render(scene, camera)
  }
}
