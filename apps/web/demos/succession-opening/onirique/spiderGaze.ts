import * as T from 'three'
import { hisokaMakeup } from '../trioCloseups'
import { cast, ease, framed, mix, oval, tube } from './sets'

function spiderRelief() {
  const relief = new T.Group()
  const ink = new T.MeshStandardMaterial({
    color: 0x160d1b,
    roughness: 0.53,
    metalness: 0.38,
    emissive: 0x783052,
    emissiveIntensity: 0.2,
  })
  const bone = new T.MeshBasicMaterial({ color: 0xe7bbcb, toneMapped: false })
  relief.add(
    oval([0, 0.048, 0], [0.026, 0.035, 0.012], ink),
    oval([0, -0.003, -0.001], [0.022, 0.023, 0.01], ink),
    oval([-0.009, 0.054, 0.011], [0.0058, 0.009, 0.002], bone),
    oval([0.009, 0.054, 0.011], [0.0058, 0.009, 0.002], bone),
    oval([0, 0.037, 0.012], [0.003, 0.006, 0.001], bone),
  )

  for (const side of [-1, 1]) {
    relief.add(
      tube(
        [
          [side * 0.014, 0.014, 0.001],
          [side * 0.057, 0.047, -0.005],
          [side * 0.104, 0.058, -0.009],
          [side * 0.155, 0.084, -0.022],
        ],
        { material: ink, radius: 0.0034 },
      ),
      tube(
        [
          [side * 0.015, 0, 0],
          [side * 0.056, -0.018, 0.007],
          [side * 0.108, -0.009, -0.007],
          [side * 0.159, -0.026, -0.024],
        ],
        { material: ink, radius: 0.0034 },
      ),
      tube(
        [
          [side * 0.015, -0.01, 0],
          [side * 0.06, -0.042, 0.004],
          [side * 0.105, -0.062, -0.01],
          [side * 0.137, -0.089, -0.025],
        ],
        { material: ink, radius: 0.0032 },
      ),
      tube(
        [
          [side * 0.01, -0.013, -0.001],
          [side * 0.04, -0.057, 0.004],
          [side * 0.066, -0.083, -0.012],
          [side * 0.084, -0.104, -0.026],
        ],
        { material: ink, radius: 0.003 },
      ),
    )
  }
  return { relief, ink, bone }
}

function foregroundWeb() {
  const mesh = new T.Group()
  const ink = new T.MeshBasicMaterial({
    color: 0xb7829e,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
  })
  const stops = Array.from({ length: 10 }, (_, index) => {
    const angle = (index / 10) * Math.PI * 2 + 0.2
    return new T.Vector3(0.65 * Math.cos(angle), 0.29 * Math.sin(angle), 0)
  })
  for (const end of stops) {
    mesh.add(
      tube(
        [
          [0, 0, 0],
          [end.x, end.y, 0],
        ],
        { radius: 0.0007, material: ink },
      ),
    )
  }
  for (const span of [0.23, 0.39, 0.61, 0.86]) {
    stops.forEach((start, index) => {
      const end = stops[(index + 1) % stops.length]
      const middle = start
        .clone()
        .lerp(end, 0.5)
        .multiplyScalar(span * 0.96)
      mesh.add(
        tube(
          [
            [start.x * span, start.y * span, 0],
            [middle.x, middle.y, 0],
            [end.x * span, end.y * span, 0],
          ],
          { radius: 0.00075, material: ink },
        ),
      )
    })
  }
  return { mesh, ink }
}

export function spiderGaze() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x100b16)
  const model = cast(scene, 'hisoka', { at: [0, 0, 0], room: 'opening-hisoka-detail' })
  const head = model.rig.head
  hisokaMakeup(head)
  head.children.forEach((detail) => {
    if (detail instanceof T.Mesh && detail.name === 'film-cheek-mark')
      detail.material = new T.MeshBasicMaterial({ color: 0x572a49 })
  })
  const center = head.getWorldPosition(new T.Vector3())
  const { relief, ink, bone } = spiderRelief()
  const web = foregroundWeb()
  web.mesh.position.set(center.x - 0.21, center.y + 0.062, center.z + 0.46)
  scene.add(web.mesh)
  scene.add(relief, new T.HemisphereLight(0x9a6f91, 0x211625, 0.14))

  const key = new T.DirectionalLight(0xc979a6, 0.22)
  key.position.set(-1.5, center.y + 1.1, 0.55)
  const rim = new T.DirectionalLight(0x92546f, 0.57)
  rim.position.set(1.2, center.y + 0.2, -0.48)
  scene.add(key, rim)

  for (const name of ['face-eye-left', 'face-eye-right']) {
    const sclera = head.getObjectByName(name)?.getObjectByName('eye-sclera')
    if (sclera instanceof T.Mesh)
      sclera.material = new T.MeshBasicMaterial({ color: 0xc98da8, toneMapped: false })
  }

  const boneTone = bone.color.clone()
  return framed(
    scene,
    {
      marks: [
        [center.x - 0.022, center.y + 0.019, center.z + 0.9],
        [center.x + 0.016, center.y + 0.012, center.z + 0.87],
        [center.x + 0.031, center.y + 0.002, center.z + 0.85],
      ],
      aims: [
        [center.x, center.y + 0.012, center.z + 0.16],
        [center.x, center.y + 0.008, center.z + 0.16],
        [center.x, center.y + 0.001, center.z + 0.16],
      ],
      lens: 25,
    },
    (time) => {
      const opens = ease(time, 0.02, 0.17)
      const follows = ease(time, 0.24, 0.57)
      const approach = ease(time, 0.57, 0.89)
      const brace = ease(time, 0.36, 0.59) * (1 - approach)
      const narrows = ease(time, 0.48, 0.79)
      model.root.position.set(
        -0.02 * brace + 0.025 * approach,
        -0.02 * approach,
        -0.037 * brace + 0.29 * approach,
      )
      model.play(time, 'idle', (rig) => {
        rig.torso.rotation.x += 0.21 * approach
        rig.head.rotation.x += 0.11 * brace - 0.18 * approach
        rig.head.rotation.z -= 0.08 * approach
        rig.head.rotation.y -= 0.08 * approach
      })
      const face = head.getWorldPosition(new T.Vector3())
      relief.position.set(face.x, face.y + 0.004, face.z + 0.236)
      relief.rotation.z = -0.07 * approach
      web.ink.opacity = 0.21 * (1 - 0.73 * ease(time, 0.64, 0.92))
      web.mesh.scale.setScalar(1 + 0.09 * approach)
      web.mesh.position.x = center.x - 0.21 - 0.052 * approach
      model.face(time, {
        eye: 0.2 + 0.5 * opens - 0.41 * narrows,
        brow: -0.24,
        gaze: mix(-0.013, 0.013, follows),
        mouthPress: 0.23,
        smile: 0.12 + 0.22 * approach,
      })
      relief.rotation.y = -0.09 + 0.14 * follows
      key.intensity = 0.15 + 0.47 * opens - 0.19 * narrows + 0.39 * approach
      ink.emissiveIntensity = 0.16 + 0.13 * opens
      bone.color.copy(boneTone).multiplyScalar(0.43 + 0.29 * opens - 0.22 * narrows)
    },
  )
}
