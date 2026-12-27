import { direct } from './motion'
import { stage as stagePanel, panels, type Frame } from './panels'
import { rows, additionsByRef, seconds, total, frames, score } from './montageTour'
import { insertShot } from './panels'
import { memoryScene } from './memories'
let flash: ReturnType<typeof memoryScene> | undefined
let animate: ((u: number) => void) | undefined
import { additions } from './sequences'
import { gang, revisedCast } from './returnCast'
import {
  parcels,
  lane,
  blockade,
  distant,
  witnessesRoad,
  appeal,
  permission,
  memory,
} from './returnRoad'
import { bazaar, paddock, department, approach } from './district'
import { rescue, exam } from './lukso'
import { stables, trio, parents, friends, clan, witnesses, traders } from './studios'
import { family, hideout, cliff, night, farewell } from './lukso'
import { square, shop, outskirts } from './nancha'
const extra = [
  family,
  hideout,
  cliff,
  night,
  square,
  shop,
  outskirts,
  stables,
  trio,
  parents,
  friends,
  clan,
  witnesses,
  traders,
  (p: T.Object3D) => outskirts(p, true),
  farewell,
  bazaar,
  paddock,
  rescue,
  department,
  bazaar,
  department,
  approach,
  exam,
  (p: T.Object3D) => place(p, 0),
  parcels,
  lane,
  blockade,
  distant,
  memory,
  permission,
  witnessesRoad,
  appeal,
  (p: T.Object3D) => appeal(p, true),
  (p: T.Object3D) => {
    gang(p, 0.91, 0)
  },
  revisedCast,
  ...additions.map((a) => a[6]),
]
const files = [
  'village',
  'ruisseau',
  'conseil',
  'personnages',
  'maison',
  'cachette',
  'falaise',
  'nuit',
  'nancha',
  'magasin',
  'sortie',
  'montures',
  'voyous',
  'parents',
  'duo',
  'clan',
  'temoins',
  'commercants',
  'cercle',
  'adieux',
  'panorama',
  'enclos',
  'sauvetage',
  'facade',
  'tentes',
  'entree',
  'chargement',
  'examen',
  'canopee',
  'ballots',
  'lisiere',
  'barrage',
  'aveu',
  'souvenir',
  'doyen',
  'attroupement',
  'alerte',
  'regard',
  'portrait-trio',
  'casting-retour',
  ...additions.map((a) => a[0]),
]
import * as T from 'three'
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { place } from './places'
import { group, type XYZ } from './forms'
const views: [string, string, XYZ, XYZ, number][] = [
  ['Village', 'La clairière de Lukso', [2.2, 1.77, 8.45], [-0.42, 1.97, -1], 45],
  ['Ruisseau', 'Le passage et la grotte', [0.3, 1.58, 5.86], [-2.63, 1.23, -1.75], 45],
  ['Conseil', 'Chez le doyen', [3.31, 1.74, 4.14], [0, 1.26, -0.77], 39],
  ['Personnages', 'Distribution · Tour', [0, 1.12, 4.86], [0, 0.85, 0], 32],
  ['Maison', 'La maison familiale', [2.64, 1.64, 3.88], [0, 1, -0.38], 46],
  ['Cachette', 'La cachette de lecture', [2.01, 1.41, -4.55], [-0.26, 0.68, -0.58], 49],
  ['Falaise', 'La corniche de Lukso', [7.94, 3.58, 6.2], [-1.8, -1.25, 1.73], 48],
  ['Nuit', 'La route de nuit', [0.8, 1.35, 6.1], [0, 2.68, -9], 46],
  ['Marché', 'Le marché de Nancha', [1.85, 4.27, 8.52], [0, 2.93, -3.5], 56],
  ['Magasin', 'Le rayon des jouets', [0.62, 1.61, 4.29], [-0.2, 1.25, -0.75], 57],
  ['Sortie', 'La sortie de Nancha', [-0.48, 2.06, 5.46], [-0.65, 1.34, -1.32], 55],
  ['Montures', 'Selle et bât', [0, 1.78, 7.38], [0, 1.49, 0], 32],
  ['Voyous', 'Les trois de Nancha', [0, 1.24, 5.44], [0, 1.2, 0], 32],
  ['Parents', 'Les parents de Kurapika', [0, 1.11, 4.28], [0, 1.02, 0], 32],
  ['Duo', 'Kurapika et Pairo', [0, 0.88, 3.94], [0, 0.78, 0], 31],
  ['Clan', 'Les Kurta de Lukso', [0, 2.62, 9.18], [0, 1.84, 0], 31],
  ['Témoins', 'Les témoins de Nancha', [0, 2.62, 9.18], [0, 1.84, 0], 31],
  ['Commerçants', 'Les gens du marché', [0, 2.62, 9.18], [0, 1.84, 0], 31],
  ['Foule', 'Le cercle des habitants', [-0.27, 4.03, 7.12], [-0.57, 0.82, -0.63], 49],
  ['Adieux', 'Le départ de Lukso', [2.86, 1.94, 7.14], [-0.27, 1.33, -0.55], 42],
  ['Panorama', 'P30.01 · Nancha vue des toits', [12, 21, 32], [0, 2, -3], 46],
  ['Enclos', 'P30.04 · Le parc des montures', [3.4, 2.38, 9.3], [0, 1.22, -0.65], 43],
  ['Sauvetage', 'P27.05 · Au bord du ravin', [-2.25, -1.58, 4.76], [0.12, -0.8, 1.95], 42],
  ['Façade', 'P31.02 · Le grand magasin', [16, 2.1, 20], [-6, 6.1, -4], 35],
  ['Tentes', 'P31.01 · Entre les étals', [0.46, 1.37, 6.3], [0, 1.53, 1.58], 49],
  ['Entrée', 'P31.05 · Les portes vitrées', [-2.4, 1.56, 10.88], [-8.5, 2.04, 0], 49],
  ['Chargement', 'P38.01 · Les achats sur le bât', [4.6, 2.13, 7.93], [0, 1.48, 0], 46],
  ['Examen', 'P18.01 · L’épreuve écrite', [0.55, 2.56, 4.52], [0, 1.08, -0.45], 52],
  ['Canopée', 'P04.01 · Au-dessus de Lukso', [2, 15, 12], [0, 2, -3], 51],
  ['Ballots', 'P38.01 · Les achats de Nancha', [8.91, 1.96, 0.45], [0.37, 1.68, 0.64], 38],
  ['Lisière', 'P38.06 · La dernière rue', [1.48, 2.38, -12], [0.47, 1.32, 1], 39],
  ['Barrage', 'P39.01 · Le péage', [0.35, 2.08, 9.3], [0, 1.15, 0], 39],
  ['Aveu', 'P50.01 · Le faubourg vu des hauteurs', [6.5, 8.42, 19.1], [0.12, 1.58, -1.2], 40],
  ['Souvenir', 'P62.03 · Le dernier regard', [0.35, 1.41, 4.42], [0, 1.14, -0.59], 39],
  ['Doyen', 'P56.03 · La permission', [0.63, 1.67, 1.28], [0, 1.55, 0], 32],
  ['Habitants', 'P52.01 · Les enfants encerclés', [0, 2.87, -6.14], [0, 1.05, 1.19], 39],
  ['Alerte', 'P52.02 · La dame et son accompagnatrice', [0.13, 1.48, 1.72], [0.18, 1.43, 0], 38],
  ['Regard', 'P52.04 · Derrière les lunettes', [-0.079, 1.48, 0.76], [0, 1.39, 0.06], 28],
  ['Trois visages', 'P39.02 · Les trois complices', [0.08, 1.88, 3.09], [0, 1.82, 0], 32],
  ['Modèles', 'Nancha et Lukso · Modèles Tour', [0, 2.11, 12.4], [0, 1.61, 0], 34],
]
for (const [, label, title, eye, target, fov] of additions)
  views.push([label, title, eye, target, fov])
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(42, 1, 0.04, 140),
  r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
document.body.appendChild(r.domElement)
r.setPixelRatio(Math.min(2, devicePixelRatio))
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFShadowMap
const controls = new OrbitControls(cam, r.domElement)
controls.maxPolarAngle = 1.565
controls.minDistance = 0.5
controls.maxDistance = 32
const sun = new T.DirectionalLight(0xffe6c6, 2.25)
sun.position.set(-4, 14, 5)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, { left: -12, right: 12, bottom: -12, top: 12, near: 0.1, far: 48 })
sun.shadow.normalBias = 0.021
sun.shadow.bias = -0.00015
sun.shadow.radius = 3
const fill = new T.DirectionalLight(0xa6c8d6, 0.9)
fill.position.set(-4, 2, -2)
const sky = new T.HemisphereLight(0xdfe5dd, 0x77705e, 1.6)
scene.add(fill, sun, sky)
const sets = new Map<number, T.Group>()
let world: T.Group
const picker = document.createElement('select')
picker.setAttribute('aria-label', 'Isoler un modèle')
picker.style.cssText =
  'pointer-events:auto;background:#182d28;color:#ffedbb;border:1px solid #fff4;padding:9px;border-radius:4px'
document.querySelector('footer div')!.prepend(picker)
picker.onchange = () => {
  for (const item of world.children)
    if (item.userData.role) {
      item.visible = !picker.value || item.userData.role === picker.value
      if (item.userData.level)
        item.position.y = item.userData.baseY + (picker.value ? 0 : item.userData.level)
    }
  const stage = world.getObjectByName('Estrade')
  if (stage) {
    stage.visible = !picker.value
    portrait.hidden = !picker.value
  }
  reset()
}
const portrait = document.createElement('button')
portrait.textContent = 'Portrait'
picker.after(portrait)
portrait.onclick = () => {
  const one = world.children.find(
    (item) => item.userData.role === picker.value && item.userData.role,
  )
  const at = one?.getObjectByName('torso')?.getWorldPosition(new T.Vector3())
  const center = at ? at.x : 0
  const y = at ? at.y + 0.35 : 1.21
  cam.position.set(center, y + 0.024, at ? at.z + 1.33 : 1.97)
  controls.target.set(center, y, at?.z ?? 0)
  controls.update()
  draw()
}
const subtitle = document.querySelector<HTMLElement>('#subtitle')!
let id = 0
let current: Frame | undefined
let currentRef = ''
function fit() {
  let width = innerWidth,
    height = innerHeight
  if (current) {
    const top = document.querySelector('header')!.getBoundingClientRect().bottom
    const foot = document.querySelector('footer')!.getBoundingClientRect().height
    height = Math.max(80, innerHeight - top - foot)
    width = Math.min(width, height * current.ratio)
    height = width / current.ratio
    subtitle.style.bottom = foot + Math.max(0, (innerHeight - top - foot - height) / 2) + 12 + 'px'
    Object.assign(r.domElement.style, {
      position: 'fixed',
      left: (innerWidth - width) / 2 + 'px',
      top: top + Math.max(0, (innerHeight - top - foot - height) / 2) + 'px',
    })
  } else Object.assign(r.domElement.style, { position: 'static', left: '', top: '' })
  r.setSize(Math.round(width), Math.round(height))
  cam.aspect = width / height
}

function draw() {
  if (current && current.near > 0.02) {
    cam.near = Math.max(
      0.012,
      cam.position.distanceTo(controls.target) - current.eye.distanceTo(current.at) + current.near,
    )
    cam.updateProjectionMatrix()
  }
  r.render(flash?.scene ?? scene, cam)
}
function reset() {
  if (current) {
    controls.minDistance = 0.035
    controls.maxPolarAngle = Math.PI - 0.001
    controls.maxDistance = 140
    cam.position.copy(current.eye)
    controls.target.copy(current.at)
    cam.fov = current.fov
    cam.near = current.near
    cam.updateProjectionMatrix()
    controls.update()
    draw()
    return
  }
  controls.minDistance = 0.5
  cam.near = 0.04
  const [, , pos, target, fov] = views[id]
  cam.position.set(...pos)
  const solo = world.children.find(
    (item) => item.userData.role === picker.value && item.userData.role,
  )
  if (solo) {
    const h =
      solo.userData.height ??
      (id === 12
        ? 2.36
        : id === 13
          ? 2.05
          : picker.value === 'sheila'
            ? 1.99
            : picker.value === 'lukso-elder'
              ? 1.76
              : 1.55)
    const level = 0
    cam.position.set(solo.position.x, level + h * 0.55, solo.position.z + h * 2.35)
    controls.target.set(solo.position.x, level + h * 0.5, solo.position.z)
  } else controls.target.set(...target)
  cam.fov =
    2 *
    T.MathUtils.radToDeg(
      Math.atan(Math.tan(T.MathUtils.degToRad(fov / 2)) * Math.max(1, 1.58 / cam.aspect)),
    )
  cam.updateProjectionMatrix()
  controls.update()
  draw()
}
function load(n: number, ref = '') {
  subtitle.hidden = false
  subtitle.textContent =
    ref === 'P09.02-B'
      ? 'Je veux devenir Hunter.'
      : ref === 'P62.03'
        ? 'Six semaines plus tard, la presse annonce le massacre du clan Kurta.'
        : ''
  flash = undefined
  animate = undefined
  cam.up.set(0, 1, 0)
  if (current) {
    world.traverse((m) => {
      if (m instanceof T.Mesh && m.userData.panel) {
        m.geometry.dispose()
        m.material.dispose()
      }
    })
  }
  current = undefined
  currentRef = ref
  id = n
  controls.minPolarAngle = 0
  controls.maxPolarAngle = n === 22 ? Math.PI - 0.02 : 1.565
  controls.maxDistance = n >= 20 ? 85 : 32
  const extent = n === 20 ? 36 : n >= 20 ? 20 : 12
  Object.assign(sun.shadow.camera, {
    left: -extent,
    right: extent,
    top: extent,
    bottom: -extent,
    far: n >= 20 ? 110 : 48,
  })
  if (world) scene.remove(world)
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
  world = ref ? (cloneRig(sets.get(key)!) as T.Group) : sets.get(key)!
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
  if (ref) {
    const [label, , eye, at, fov] = views[n]
    const extraShot = additionsByRef.get(ref)
    if (extraShot) {
      const [, , , spec, motion = ''] = extraShot
      if (['book', 'street', 'mic'].includes(spec)) {
        flash = memoryScene(spec)
        const shot: Frame = {
          eye: new T.Vector3(),
          at: new T.Vector3(),
          near: 0.025,
          ratio: 16 / 9,
          fov: 32,
          roll: 0,
        }
        current = shot
        animate = (u) => {
          flash!.update(u)
          const camera = flash!.cam
          shot.eye.copy(camera.position)
          shot.at
            .copy(camera.getWorldDirection(new T.Vector3()))
            .multiplyScalar(spec === 'book' ? 0.62 : 2)
            .add(shot.eye)
          shot.fov = camera.fov
          cam.up.copy(camera.up)
        }
      } else {
        const insert = insertShot(world, ref, spec, motion, eye, at, fov, scene)
        current = insert.shot
        animate = insert.animate
      }
    } else current = stagePanel(world, ref, eye, at, fov, scene)
    if (!flash && extraShot?.[3] !== 'epilogue') animate = direct(world, ref, current, animate)
    animate?.(0.5)
    picker.hidden = portrait.hidden = true
    world.name = ref + ' · ' + label
    cam.name = ref
    world.userData.repere = ref
    world.userData.format = current.ratio
    sun.castShadow = panels.get(ref)?.[0] === 'V'
    if (extraShot?.[3] === 'epilogue') {
      sky.intensity = 0.48
      sky.color.setHex(0x887695)
      sun.position.set(-4, 6, -3)
      sun.color.setHex(0xffac69)
      sun.intensity = 2.1
      fill.intensity = 0.22
    } else if (!sun.castShadow) {
      fill.intensity = 1.38
      sky.intensity = Math.max(1.38, sky.intensity)
    }
  } else sun.castShadow = true
  document.querySelector('h1')!.textContent = ref ? ref + ' · ' + views[n][0] : views[n][1]
  document.querySelectorAll('nav button').forEach((el, k) => el.classList.toggle('active', k === n))
  document
    .querySelector('nav button.active')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  fit()
  reset()
}
views.forEach(([label], i) => {
  const b = document.createElement('button')
  b.textContent = label
  b.onclick = () => {
    stopFilm()
    choose.value = ''
    setCard('')
    load(i)
    history.replaceState(null, '', '#' + files[i])
  }
  if (i >= 20) b.style.order = i >= 40 ? '-3' : i >= 29 ? '-2' : '-1'
  document.querySelector('nav')!.appendChild(b)
})
function resize() {
  fit()
  if (world) reset()
  cam.updateProjectionMatrix()
  draw()
}
window.onresize = resize
controls.addEventListener('change', draw)
document.querySelector<HTMLButtonElement>('#reset')!.onclick = reset
document.querySelector<HTMLButtonElement>('#save')!.onclick = async () => {
  const filename = currentRef || picker.value || files[id]
  const subject = flash
    ? flash.scene
    : picker.value
      ? world.children.find((m) => m.userData.role === picker.value)!.clone(true)
      : world
  if (picker.value) {
    subject.position.x = subject.position.z = 0
    delete subject.userData.level
    delete subject.userData.baseY
    subject.rotation.y = 0
  }
  const buf = (await new GLTFExporter().parseAsync(
    (currentRef || id >= 20) && !picker.value ? [subject, cam.clone()] : subject,
    {
      binary: true,
    },
  )) as ArrayBuffer
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([buf], { type: 'model/gltf-binary' }))
  a.download = filename + '.glb'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
const choose = document.querySelector<HTMLSelectElement>('#case')!
const card = document.querySelector<HTMLElement>('#noir')!
const back = document.querySelector<HTMLButtonElement>('#prev')!
const next = document.querySelector<HTMLButtonElement>('#next')!
const save = document.querySelector<HTMLButtonElement>('#save')!
choose.add(new Option(`379 repères + ${additionsByRef.size} interplans`, ''))
let section: HTMLOptGroupElement
if (rows.length !== panels.size + additionsByRef.size) throw Error('Découpage incomplet')
for (const [ref, file, status, action] of rows) {
  if (!panels.has(ref) && !additionsByRef.has(ref)) throw Error(ref)
  if (file && !files.includes(file)) throw Error(ref + ' · ' + file)
  if (ref.endsWith('.01')) {
    section = document.createElement('optgroup')
    section.label = 'Planche ' + ref.slice(1, 3)
    choose.append(section)
  }
  section!.append(
    new Option(ref + ' · ' + action + (status === 'Reprise éditoriale' ? ' (reprise)' : ''), ref),
  )
}
function setCard(text: string) {
  card.style.opacity = '1'
  card.hidden = !text
  r.domElement.style.visibility = text ? 'hidden' : 'visible'
  card.textContent = text
  save.disabled = !!text
  back.disabled = choose.selectedIndex <= 1
  next.disabled = choose.selectedIndex === rows.length
}
function showCase(index: number, fromClock = false) {
  if (!fromClock) {
    stopFilm()
    cursor = seconds(index)
    updateClock()
  }

  const [ref, file, status, action] = rows[index]
  phase.value = '500'
  choose.value = ref
  const captions: Record<string, string> = {
    'P12.07': 'À le voir si satisfait, on croirait presque qu’il a écrit ce livre lui-même.',
    'P05.02': '',
    'P16.01': '',
    'P29.06':
      'Pour obtenir le droit de quitter le village, Kurapika doit réussir une dernière épreuve. Il choisit Pairo pour l’accompagner à Nancha.',
    'P63.01':
      'Six semaines après le départ de Kurapika, la découverte du village par une voyageuse est annoncée dans la presse. Le bilan fait état de 128 morts.',
    'P63.02':
      'Le rapport décrit les violences subies par les familles et avance une hypothèse sur le déroulement du massacre.',
    'P63.03': 'L’enquête évoque la valeur des yeux écarlates et le mobile possible des agresseurs.',
    'P63.04':
      'Sur le corps du doyen, un message. « Nous acceptons tout ce que vous nous laissez. Mais ne nous prenez rien. »',
  }
  card.classList.toggle('thought', ref === 'P12.07')
  setCard(file ? '' : captions[ref] || ' ')
  if (!file) {
    animate = undefined
    subtitle.textContent = ''
    card.dataset.source = ref.startsWith('P63') ? 'Rapport  ·  ' + ref.slice(-2) + ' / 04' : ''
    card.style.setProperty('--ratio', panels.get(ref)![3])
  }

  if (file) {
    load(files.indexOf(file), ref)
    document.querySelector('h1')!.textContent =
      ref + ' · ' + (additionsByRef.has(ref) ? action : views[id][0])
  } else {
    picker.hidden = portrait.hidden = true
    document.querySelector('h1')!.textContent = ref + ' · ' + status
  }
  history.replaceState(null, '', '#' + ref)
}
choose.onchange = () => {
  stopFilm()
  if (choose.selectedIndex) showCase(choose.selectedIndex - 1)
  else {
    setCard('')
    load(id)
    history.replaceState(null, '', '#' + files[id])
  }
}
back.onclick = () => showCase(choose.selectedIndex - 2)
next.onclick = () => showCase(choose.selectedIndex)
const play = document.querySelector<HTMLButtonElement>('#play')!
const preview = document.querySelector<HTMLButtonElement>('#preview')!
const phase = document.querySelector<HTMLInputElement>('#phase')!
let solo = false
let previewStart = 0
function sample(u: number) {
  phase.value = String(Math.round(u * 1000))
  const count = frames[choose.selectedIndex - 1] || 72
  phase.title =
    'Image ' +
    (1 + Math.round(u * (count - 1))) +
    ' / ' +
    count +
    ' · Virgule et point pour avancer image par image'
  if (!card.hidden) {
    card.style.opacity = String(T.MathUtils.smoothstep(u, 0, 0.07))
  } else if (animate && current) {
    animate(u)
    cam.position.copy(current.eye)
    controls.target.copy(current.at)
    cam.lookAt(current.at)
    cam.near = current.near
    cam.fov = current.fov
    cam.updateProjectionMatrix()
    draw()
  }
  if (choose.value === 'P62.03') subtitle.hidden = u < 0.3
}
phase.oninput = () => {
  if (!choose.selectedIndex) return
  stopFilm()
  const i = choose.selectedIndex - 1
  const lastFrame = (frames[i] || 72) - 1
  const frame = Math.round((+phase.value / 1000) * lastFrame)
  cursor = seconds(i) + (frames[i] ? frame / 24 : 0)
  sample(frame / lastFrame)
  updateClock()
}
// Inspect the exact same frames as continuous playback, including both sides of a cut.
document.addEventListener('keydown', (event) => {
  if (
    !choose.selectedIndex ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    (event.key !== ',' && event.key !== '.') ||
    event.target instanceof HTMLSelectElement
  )
    return
  event.preventDefault()
  stopFilm()
  let i = choose.selectedIndex - 1
  const dir = event.key === '.' ? 1 : -1
  let frame = Math.round((+phase.value / 1000) * ((frames[i] || 72) - 1)) + dir
  if (frame < 0 || frame >= (frames[i] || 72)) {
    let next = i + dir
    if (frames[i]) while (next >= 0 && next < rows.length && !frames[next]) next += dir
    if (next < 0 || next >= rows.length) return
    i = next
    showCase(i)
    frame = dir === 1 ? 0 : (frames[i] || 72) - 1
  }
  cursor = seconds(i) + (frames[i] ? frame / 24 : 0)
  sample(frame / ((frames[i] || 72) - 1))
  updateClock()
})
preview.onclick = () => {
  if (solo) {
    stopFilm()
    return
  }
  if (!choose.selectedIndex) showCase(0)
  stopFilm()
  solo = true
  preview.textContent = 'Ⅱ Plan'
  previewStart = performance.now()
  const index = choose.selectedIndex - 1
  const duration = frames[index] / 24 || 3
  function loop() {
    const elapsed = ((performance.now() - previewStart) / 1000) % duration
    cursor = seconds(index) + (frames[index] ? elapsed : 0)
    sample(Math.floor(elapsed * 24) / ((frames[index] || 72) - 1))
    score(cursor, !!frames[index], muted)
    updateClock()
    if (solo) request = requestAnimationFrame(loop)
  }
  loop()
}
const sound = document.querySelector<HTMLButtonElement>('#sound')!
const timeline = document.querySelector<HTMLInputElement>('#timeline')!
const clock = document.querySelector<HTMLElement>('#clock')!
const format = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
let playing = false,
  muted = false,
  cursor = 0,
  last = 0,
  request = 0
timeline.max = String(total)
function updateClock() {
  timeline.value = String(cursor)
  clock.textContent = format(cursor) + ' / ' + format(total)
}
function stopFilm() {
  solo = false
  preview.textContent = '↻ Plan'
  playing = false
  cancelAnimationFrame(request)
  play.textContent = '▶ Lecture'
  score(cursor, false, muted)
}
function present() {
  const index = rows.findIndex((_, i) => seconds(i + 1) > cursor)
  if (index < 0) {
    stopFilm()
    return
  }
  if (choose.selectedIndex !== index + 1) showCase(index, true)
  const frame = Math.floor((cursor - seconds(index)) * 24 + 1e-6)
  sample(frame / Math.max(1, frames[index] - 1))
  score(cursor, playing, muted)
  updateClock()
}
function run() {
  const now = performance.now()
  cursor = Math.min(total, cursor + (now - last) / 1000)
  last = now
  present()
  if (playing) request = requestAnimationFrame(run)
  else updateClock()
}
play.onclick = () => {
  if (playing) {
    stopFilm()
    return
  }
  if (solo) stopFilm()
  if (!choose.selectedIndex || cursor >= total) cursor = 0
  playing = true
  play.textContent = 'Ⅱ Pause'
  last = performance.now()
  run()
}
sound.onclick = () => {
  muted = !muted
  sound.textContent = muted ? 'Son coupé' : 'Musique'
  sound.setAttribute('aria-pressed', String(!muted))
  score(cursor, playing || (solo && !!frames[choose.selectedIndex - 1]), muted)
}
timeline.oninput = () => {
  if (solo) stopFilm()
  cursor = Math.min(+timeline.value, total - 1 / 24)
  last = performance.now()
  present()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopFilm()
})
controls.addEventListener('start', stopFilm)
updateClock()
resize()
const anchor = location.hash.slice(1),
  selected = rows.findIndex((row) => row[0] === anchor)
setCard('')
if (selected < 0 || !rows[selected][1]) {
  if (!anchor) showCase(0)
  else load(files.includes(anchor) ? files.indexOf(anchor) : 53)
}
if (selected >= 0) showCase(selected)
