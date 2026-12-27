import { captions } from './captions'
import { frameScene } from './frameScene'
import { panels, type Frame } from './panels'
import { rows, additionsByRef, seconds, total, frames, score } from './montageTour'
import { memoryScene } from './memories'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { files, views } from './sets'
import { prepareSet } from './prepareSet'
let flash: ReturnType<typeof memoryScene> | undefined
let animate: ((u: number) => void) | undefined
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
  world = prepareSet({ scene, sets, n, ref, picker, portrait, sun, sky, fill })
  if (ref) {
    ;({ current, flash, animate } = frameScene({
      n,
      ref,
      cam,
      world,
      scene,
      picker,
      portrait,
      sun,
      sky,
      fill,
    }))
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
