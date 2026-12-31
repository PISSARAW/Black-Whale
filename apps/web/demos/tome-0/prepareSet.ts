import * as T from 'three'
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js'
import { place } from './places'
import { type XYZ } from '../../src/lib/scenery/kurta/forms'
import { extra, files, views } from './sets'
export function prepareSet({
  scene,
  sets,
  n,
  ref,
  picker,
  portrait,
  sun,
  sky,
  fill,
}: {
  scene: T.Scene
  sets: Map<number, T.Group>
  n: number
  ref: string
  picker: HTMLSelectElement
  portrait: HTMLButtonElement
  sun: T.DirectionalLight
  sky: T.HemisphereLight
  fill: T.DirectionalLight
}) {
  const key = n === 24 ? 20 : n === 25 ? 23 : n
  if (!sets.has(key)) {
    // Limit GPU memory when jumping between distant pages of the book.
    if (sets.size >= 5) {
      const oldest = sets.keys().next().value!
      // Tour shares face meshes, eyes and materials across different sets.
      const retained = new Set<T.BufferGeometry | T.Material>()
      for (const [key, set] of sets)
        if (key !== oldest)
          set.traverse((node) => {
            if (node instanceof T.Mesh) {
              retained.add(node.geometry)
              for (const mat of [node.material].flat()) retained.add(mat)
            }
          })
      sets.get(oldest)!.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          if (!retained.has(obj.geometry)) obj.geometry.dispose()
          for (const material of [obj.material].flat())
            if (!retained.has(material)) material.dispose()
        }
      })
      sets.delete(oldest)
    }
    const set = new T.Group()
    set.name = views[n][1]
    if (n < 4) place(set, n)
    else extra[n - 4](set)
    sets.set(key, set)
  }
  const world = ref ? (cloneRig(sets.get(key)!) as T.Group) : sets.get(key)!
  world.name = views[n][1]
  scene.add(world)
  picker.replaceChildren(new Option('Ensemble', ''))
  const stage = world.getObjectByName('Estrade')
  if (stage) stage.visible = true
  const studio = files[n] === 'renforts' || n === 39 || n === 3 || (n >= 11 && n <= 17)
  picker.hidden = !studio
  portrait.hidden = n !== 14
  for (const item of world.children)
    if (item.userData.role) {
      item.visible = true
      if (item.userData.level) item.position.y = item.userData.baseY + item.userData.level
      picker.add(new Option(item.name, item.userData.role))
    }
  sun.position.set(...((studio ? [3.2, 5.3, 5.2] : [-4, 14, 5]) as XYZ))
  if (n >= 20 && n !== 22 && n !== 27 && n !== 39) sun.position.set(19, 43, 27)
  sun.shadow.camera.near = n < 2 || n === 19 ? 9.5 : 0.1
  sun.shadow.camera.updateProjectionMatrix()
  scene.background = new T.Color(studio ? 0x282e2e : 0xd3dccd)
  scene.fog = n < 2 || n === 19 ? new T.Fog(0xc6d4c6, 5.5, 26) : null
  sky.intensity = n === 7 ? 0.78 : n === 5 ? 0.96 : 1.6
  sky.color.setHex(n === 7 ? 0x7599cd : 0xdfe5dd)
  sky.groundColor.setHex(n === 7 ? 0x292f51 : 0x77705e)
  sun.intensity = n === 7 ? 1.32 : n === 5 ? 0.35 : 2.25
  sun.color.setHex(n === 7 ? 0x819fef : 0xffe6c6)
  fill.intensity = n === 7 ? 0.48 : 0.9
  if (n === 7) {
    scene.background = new T.Color(0x12213e)
    scene.fog = new T.FogExp2(0x304670, 0.021)
  }
  if (n === 6 || n === 8 || n === 10 || n === 18) {
    scene.background = new T.Color(0xc2d9df)
    scene.fog = new T.Fog(0xd4dedb, 10, n === 6 ? 38 : 55)
  }
  if (n === 4 || n === 9 || n === 27) scene.background = new T.Color(0x594e41)
  if (n >= 20 && n !== 27 && n !== 39) {
    scene.background = new T.Color(0xc8dfe6)
    scene.fog = new T.Fog(0xd4dedb, n === 22 ? 4 : 24, n === 22 ? 28 : 86)
  }
  if (n === 33 || n === 34) {
    scene.fog = new T.Fog(0xc8d7c6, 3, 19)
    sun.position.set(-4, 14, 5)
  }
  if (n >= 29 && n !== 39) {
    fill.position.set(-2, 3, 6)
    fill.intensity = 1.38
  } else fill.position.set(-4, 2, -2)
  if ([34, 36, 37, 38].includes(n)) {
    sun.position.set(6, 9, 16)
    sun.shadow.camera.near = 0.1
    sun.shadow.camera.updateProjectionMatrix()
    scene.fog = new T.Fog(0xdedbc8, 2.8, 14)
  }
  if (n === 38) {
    scene.background = new T.Color(0x252a2d)
    scene.fog = null
  }
  if (n === 34) {
    sun.position.set(-5, 6, 12)
    sky.intensity = 2.08
  }
  if (n >= 40) {
    const code = files[n]
    sun.position.set(-4, 14, 5)
    scene.fog = null
    if (code.startsWith('insert-')) {
      scene.background = new T.Color(0x0c1116)
      sun.position.set(-3, 6, 5)
    } else if (studio) {
      scene.background = new T.Color(0x282e2e)
      sun.position.set(3.2, 5.3, 5.2)
    } else if (['lecture', 'lettre'].includes(code)) {
      sky.intensity = 1.19
      sun.intensity = 0.48
      scene.background = new T.Color(0x735f47)
    } else if (['sommeil', 'reflet', 'etoiles'].includes(code)) {
      scene.background = new T.Color(0x12213e)
      scene.fog = new T.FogExp2(0x304670, 0.024)
      sky.intensity = 0.87
      sky.color.setHex(0x859ed9)
      sun.color.setHex(0x9cabff)
      fill.intensity = 0.87
    } else if (
      [
        'traversee',
        'don',
        'repos',
        'promesse',
        'reussite',
        'attente',
        'berge',
        'sentier',
        'sheila-sol',
        'assemblee',
        'selle-duo',
        'carte',
        'retour-bois',
        'dernier-galop',
        'chemin-vide',
        'dossier',
      ].includes(code)
    ) {
      scene.fog = new T.Fog(0xc6d4c6, 5.5, 26)
      sun.shadow.camera.near = 9.5
      sun.shadow.camera.updateProjectionMatrix()
    } else if (
      ['directions', 'appel', 'chute', 'pivot', 'intervention', 'compte-rendu', 'excuses'].includes(
        code,
      )
    ) {
      scene.fog = new T.Fog(0xd4dedb, 16, 76)
      sun.position.set(19, 43, 27)
    }
  }

  return world
}
