import { humanBlink } from '@black-whale/scene-kit/tour/humanFaceMotion'
import { SKIN_TIME, wrapInAura } from '@black-whale/scene-kit/tour/humanAuraSkin'
import { fighterAuraHex } from '@black-whale/clash/auraColours'
import * as T from 'three'
import { actor } from '../tome-0/cast'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { flat, receiveLight } from '../succession-opening/stage'
import { paintedText } from '../cover-38/lettering'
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
      const blink = humanBlink(t + (i === 1 ? 0.62 : 0), identity)
      for (const { node, rest } of lids) node.scale.y = rest * (1 - 0.94 * blink)
      for (const { rest, mat } of pupils) mat.color.copy(rest).lerp(scarlet, red)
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
  const sc = shade.getContext('2d')!
  const ease = (x: number) => T.MathUtils.smoothstep(x, 0, 1)
  function frame(t: number) {
    const beat = Math.min(2, Math.floor(t / 8.5))
    const phase = t - beat * 8.5
    const focus = 2 - beat
    const move = ease((phase - 0.4) / 2.45) * ease((8.25 - phase) / 2.45)
    const activation = (i: number) => ease((t - (2 - i) * 8.5 - 2.45) / 0.65)
    const flash = Math.exp(-(((phase - 3.07) / 0.24) ** 2))
    const y = cast[focus].eyes[0].y
    const zoom = 1 + move * (focus === 0 ? 0.97 : 1.24)
    const dy = move * (focus === 0 ? 184 : focus === 1 ? 145 : -90)
    c.save()
    c.translate(540, y + dy)
    c.scale(zoom, zoom)
    c.translate(-540, -y)
    c.drawImage(bg, -18 * move, -12 * move, 1080 + 36 * move, 1620 + 24 * move)
    c.fillStyle = 'rgba(4,8,24,' + move * 0.55 + ')'
    c.fillRect(0, 0, 1080, 1620)
    for (let i = 0; i < 3; i++) {
      const { pose, eyes } = cast[i]
      c.save()
      c.translate(0, i > focus ? move * 186 : 0)
      c.globalAlpha = 1
      const red = activation(i)
      const blink = pose(t, red)
      c.save()
      c.shadowBlur = 22
      c.shadowColor = '#080c22'
      c.drawImage(r.domElement, 0, 0)
      c.restore()
      if (i !== focus && move > 0) {
        sc.globalCompositeOperation = 'copy'
        sc.drawImage(r.domElement, 0, 0)
        sc.globalCompositeOperation = 'source-atop'
        sc.fillStyle = '#030819'
        sc.fillRect(0, 0, 1080, 1620)
        c.globalAlpha = move * 0.6
        c.drawImage(shade, 0, 0)
      }
      const glowStrength = red * (1 - blink)
      if (glowStrength > 0) {
        c.globalAlpha = glowStrength
        for (const eye of eyes) {
          const x = Math.round(eye.x),
            v = Math.round(eye.y)

          c.globalCompositeOperation = 'lighter'
          const glow = c.createRadialGradient(x, v, 1, x, v, 48)
          glow.addColorStop(0, '#ff11114a')
          glow.addColorStop(0.4, '#ff00142e')
          glow.addColorStop(1, '#ff001400')
          c.fillStyle = glow
          c.fillRect(x - 48, v - 48, 96, 96)
          c.globalAlpha = i === focus ? flash * glowStrength : 0
          const flare = c.createLinearGradient(x - 95, 0, x + 95, 0)
          flare.addColorStop(0, '#ff001100')
          flare.addColorStop(0.5, '#ffbbae')
          flare.addColorStop(1, '#ff001100')
          c.fillStyle = flare
          c.fillRect(x - 95, v - 1, 190, 2)
          c.globalCompositeOperation = 'source-over'
          c.globalAlpha = glowStrength
        }
      }
      c.restore()
    }
    c.restore()
    for (let j = 0; j < 68; j++) {
      const a = j * 47.39 + (t * Math.PI) / 5
      const x = ((j * 397) % 1080) + 22 * Math.sin(a),
        v = 1620 - ((j * 193 + t * 54) % 1620)
      c.globalAlpha = (0.35 + 0.3 * Math.cos(a)) * move
      c.fillStyle = activation(focus) > 0.4 ? '#ff5257' : '#ffeeb4'
      c.beginPath()
      c.arc(x, v, 1 + (j % 4), 0, 7)
      c.fill()
    }
    c.globalAlpha = 1
    c.save()
    c.translate(540, 1370 + move * 85)
    c.scale(1 - 0.38 * move, 1 - 0.38 * move)
    c.translate(-540, -1370)
    const label = (
      ...[t, y, size, width, fill, edge, x = 540]: [
        t: string,
        y: number,
        size: number,
        width: number,
        fill: string,
        edge: string,
        x?: number,
      ]
    ) => paintedText(c, t, { x, y, size, width, fill, edge })
    label('BLACK', 1290, 220, 932, '#fff8ed', '#ed7026')
    label('WHALE', 1465, 220, 932, '#255795', '#ed9026')
    label('×', 1380, 213, 148, '#ad3447', '#48192d')
    c.restore()
    c.globalAlpha = 1 - move
    c.fillStyle = '#15377a'
    c.beginPath()
    c.ellipse(907, 1040, 98, 57, 0, 0, 7)
    c.fill()
    label('NO. 0', 1058, 49, 139, 'white', '', 907)

    c.globalAlpha = 1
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
