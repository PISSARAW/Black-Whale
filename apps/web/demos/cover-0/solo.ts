import { humanBlink } from '@black-whale/scene-kit/tour/humanFaceMotion'
import { SKIN_TIME, wrapInAura } from '@black-whale/scene-kit/tour/humanAuraSkin'
import { fighterAuraHex } from '@black-whale/clash/auraColours'
import * as T from 'three'
import { actor } from '../tome-0/cast'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { flat, receiveLight } from '../succession-opening/stage'
import { paintedText as _paintedText } from '../cover-38/lettering'
import forest from './forest.png'
async function draw() {
  const c = document.querySelector('canvas')!.getContext('2d')!
  const bg = new Image()
  bg.src = forest
  await bg.decode()
  const cast: {
    pose: (t: number, red: number) => number
    eyes: T.Vector3[]
  }[] = []
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  r.setSize(1080, 1620)
  for (let i = 0; i < 3; i++) {
    const s = new T.Scene()
    const sun = new T.DirectionalLight(0xffefd9, 1.9)
    sun.position.set(-2, 3, 6)
    const rim = new T.DirectionalLight(0x9feaff, 2)
    rim.position.set(3, 3, -4)
    s.add(sun, rim, new T.HemisphereLight(0xfffaff, 0xd4c0bf, 1.48))
    const root =
      i === 1
        ? (await new GLTFLoader().loadAsync(gi)).scene
        : i === 2
          ? actor(s, 0, 0, 0)
          : buildHumanFigure({
              THREE: T,
              glow: flat,
              seen: {
                id: 'kurapika',
                kind: 'avatar',
                spaceId: 'cover-0',
                tierId: 'cover',
                at: [0, 0],
                y: 0,
                size: 0.42,
                colour: 0xb11224,
                stage: 0,
                hidden: false,
                human: { identity: 'kurapika', role: 'witness', pose: 'idle', aura: 'none' },
              },
            }).root
    s.add(root)
    receiveLight(root)
    if (i === 1) {
      for (const side of [-1, 1]) {
        const arm = root.getObjectByName(side < 0 ? 'shoulder-left' : 'shoulder-right')!
        arm.rotation.z = side * 0.09
        arm.traverse((o) => {
          if (o instanceof T.Mesh && o.material.color?.getHexString() === '3a5ab0') {
            o.material = o.material.clone()
            o.material.color.set(0xfff8ea)
          }
        })
      }
    }
    const torso = root.getObjectByName('torso')!
    const gold = 0xffc442
    function disc(...[x, y, z, radius]: [x: number, y: number, z: number, radius: number]) {
      for (const [k, col] of [gold, 0x86412d, 0x39ada2, 0xf5bd46, 0x632638].entries()) {
        const m = new T.Mesh(
          new T.SphereGeometry(radius * (1 - k * 0.19), 40, 20),
          new T.MeshStandardMaterial({ color: col, roughness: 0.48, metalness: 0.18 }),
        )
        m.scale.z = 0.12
        m.position.set(x, y, z + k * radius * 0.047)
        torso.add(m)
      }
    }
    if (i === 2) {
      root.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        if (/Gilet|Doublure|tunique|Pèlerine|Manche|Culotte|Pantalon|Spirale/.test(o.name)) {
          o.material = o.material.clone()
          o.material.color.set(/Manche|Pantalon|Culotte/.test(o.name) ? 0x178579 : 0x07677b)
        }
      })
      disc(0, -0.16, 0.19, 0.133)
      for (const side of [-1, 1]) disc(side * 0.157, 0.21, 0.177, 0.081)
    } else {
      root.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        if (i === 1) {
          if (/kurapika-(collar|shirt|tie|lapel)|garment-seams/.test(o.name)) o.visible = false
        }
      })
      if (i === 1) {
        function panel(
          ...[w, h, x, y, z, color]: [
            w: number,
            h: number,
            x: number,
            y: number,
            z: number,
            color: number,
          ]
        ) {
          const m = new T.Mesh(new T.BoxGeometry(w, h, 0.012), new T.MeshLambertMaterial({ color }))
          m.position.set(x, y, z)
          torso.add(m)
        }
        panel(0.408, 0.68, 0, 0.005, 0.16, 0x164cb5)
        const shape = new T.Shape()
        shape.moveTo(-0.205, 0.337)
        shape.lineTo(-0.093, 0.393)
        shape.lineTo(0.093, 0.393)
        shape.lineTo(0.205, 0.337)
        shape.closePath()
        const bib = new T.Mesh(
          new T.ShapeGeometry(shape),
          new T.MeshLambertMaterial({ color: 0x164cb5, side: T.DoubleSide }),
        )
        bib.position.z = 0.17
        torso.add(bib)
        panel(0.017, 0.068, 0, 0.371, 0.181, gold)
        for (const side of [-1, 1]) {
          panel(0.018, 0.68, side * 0.202, 0.005, 0.171, gold)
          panel(0.017, 0.41, side * 0.146, 0.053, 0.172, gold)
        }
        panel(0.31, 0.02, 0, 0.259, 0.173, gold)
        panel(0.018, 0.68, 0, 0.005, 0.174, gold)
        panel(0.19, 0.066, 0, 0.373, 0.16, 0x164cb5)
        panel(0.192, 0.015, 0, 0.405, 0.173, gold)
      }
    }
    const box = new T.Box3().setFromObject(root, true)
    const h = box.max.y - box.min.y
    const top = [15, 398, 652][i],
      scale = (1530 - top) / h
    const cam = new T.OrthographicCamera(
      -540 / scale,
      540 / scale,
      810 / scale,
      -810 / scale,
      0.1,
      30,
    )
    cam.position.set(0, box.max.y + (top - 810) / scale, 8)

    const eyes: T.Vector3[] = []
    const irises: T.Mesh[] = []
    root.updateMatrixWorld(true)
    cam.updateMatrixWorld()
    root.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      if (o.name.startsWith('eye-pupil')) {
        const v = o.getWorldPosition(new T.Vector3()).project(cam)
        eyes.push(new T.Vector3(540 * (1 + v.x), 810 * (1 - v.y), 0))
        irises.push(o)
      } else if (o.name === 'Iris') irises.push(o)
    })
    if (eyes.length !== 2) throw Error('Iris manquants ' + i + ' ' + eyes.length)

    // The Tour suit panels are siblings of the chest in the resting rig.
    if (i === 0) {
      for (const panel of [...torso.parent!.children]) {
        if (/^(kurapika-(collar|shirt|tie|lapel)|garment-seams)/.test(panel.name))
          torso.attach(panel)
      }
    }
    const lids = ['left', 'right'].map((side) => {
      const node = root.getObjectByName('face-eye-' + side)!
      return { node, rest: node.scale.y }
    })
    const head = lids[0].node.parent!
    const shoulders = ['left', 'right']
      .map((side) => root.getObjectByName('shoulder-' + side)!)
      .filter(Boolean)
    const parts = [head, torso, ...shoulders].map((node) => ({
      node,
      y: node.position.y,
      rx: node.rotation.x,
      sx: node.scale.x,
      sz: node.scale.z,
    }))
    const pupils = irises.map((iris) => {
      const rest = iris.material.color.clone()
      const mat = new T.MeshBasicMaterial({ color: rest, side: T.DoubleSide })
      iris.material = mat
      return { rest, mat }
    })
    const shells =
      i === 2
        ? []
        : wrapInAura(T, root as T.Group, { colour: fighterAuraHex('kurapika'), level: 'ten' })
    const opacity = (shells[0]?.material as T.ShaderMaterial | undefined)?.uniforms.u_opacity
    const base = opacity?.value
    const scarlet = new T.Color(0xef3340)
    const identity = ['black-whale', 'greed-island', 'lukso'][i]
    function pose(t: number, red: number) {
      const angle = (t * 2 * Math.PI) / [4.7, 4.05, 3.35][i] + i * 2.15
      const breath = Math.sin(angle) * 0.86 - 0.14 * Math.cos(2 * angle)
      for (const { node, y, rx, sx, sz } of parts) {
        if (node === head) {
          node.position.y = y + 0.009 * Math.sin(angle - 0.22)
          node.rotation.x = rx + 0.018 * Math.sin(angle - 0.38)
        } else {
          node.position.y = y + breath * (node === torso ? 0.011 : 0.015)
          if (node === torso) {
            node.scale.x = sx * (1 + 0.022 * breath)
            node.scale.z = sz * (1 + 0.044 * breath)
          }
        }
      }
      const blink =
        i === 0 && t > 4
          ? ease((t - 5.3) / 0.45) * (1 - ease((t - 6.7) / 0.24))
          : humanBlink(t + (i === 1 ? 0.62 : 0), identity)
      for (const { node, rest } of lids) node.scale.y = rest * (1 - 0.94 * blink)
      for (const { rest, mat } of pupils) mat.color.copy(rest).lerp(scarlet, red)
      if (i === 0) {
        head.rotation.y = t < 4 ? -0.47 + 0.46 * ease(t / 2.5) : 0.24 - 0.28 * ease((t - 4) / 3)
        head.rotation.x +=
          t < 4
            ? 0.19 - 0.22 * ease(t / 2.25)
            : 0.21 * ease((t - 4) / 1.9) - 0.23 * ease((t - 6.44) / 0.6)
        torso.rotation.y = head.rotation.y * 0.33
        cam.zoom = t < 4 ? 1.65 + 0.95 * ease(t / 3) : 1.28 + 0.47 * ease((t - 4) / 4)
        cam.position.y = box.max.y - (t < 4 ? 245 : 335) / scale
        cam.updateProjectionMatrix()
        sun.intensity = 1.1
        rim.intensity = 3
      }
      SKIN_TIME.value = t
      if (opacity) opacity.value = base * red
      for (const shell of shells) shell.visible = red > 0
      r.render(s, cam)
      for (const [j, iris] of irises.filter((o) => o.name !== 'Iris').entries()) {
        const v = iris.getWorldPosition(eyes[j]).project(cam)
        v.set(540 * (1 + v.x), 810 * (1 - v.y), 0)
      }
      return blink
    }
    cast.push({ pose, eyes })
  }
  const shade = document.createElement('canvas')
  shade.width = 1080
  shade.height = 1620
  const _sc = shade.getContext('2d')!
  const ease = (x: number) => T.MathUtils.smoothstep(x, 0, 1)
  function frame(t: number) {
    const g = c.createLinearGradient(0, 0, 1080, 1620)
    g.addColorStop(0, '#1b4754')
    g.addColorStop(0.52, '#061222')
    g.addColorStop(1, '#180e19')
    c.fillStyle = g
    c.fillRect(0, 0, 1080, 1620)
    for (let i = 0; i < 8; i++) {
      c.fillStyle = 'rgba(100,185,225,.09)'
      c.fillRect(i * 210 - 115 - t * 14, 0, 34, 1620)
    }
    const red = t < 4 ? ease((t - 1.6) / 0.48) : ease((t - 6.6) / 0.35)
    cast[0].pose(t, red)
    c.drawImage(r.domElement, 0, 0)
  }
  Object.assign(window, { renderCover0: frame, done: true })
  frame(0)
  if (!new URLSearchParams(location.search).has('render') && !('exportCover' in window)) {
    const start = performance.now()
    const play = (now: number) => {
      frame(((now - start) / 1000) % 30)
      requestAnimationFrame(play)
    }
    requestAnimationFrame(play)
  }
}
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import gi from '@black-whale/island-kit/assets/kurapika-tour-2011.glb?url'
draw()
