import * as T from 'three'
import type { VictoryContext } from './types'
import type { BashoPose } from './bashoPose'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'
import { poetHand } from './bashoHands'
import { BASHO_HAIKU, BASHO_TIMING as TICK } from './bashoTrack'

const INK_FONT = 'italic 57px Georgia'
const WIDTH = 0.4
const HEIGHT = 0.47

function paperSurface() {
  if (typeof document === 'undefined') return undefined
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 900
  return { canvas, pen: canvas.getContext('2d')!, texture: new T.CanvasTexture(canvas) }
}

function paint(p: CanvasRenderingContext2D, chars: number) {
  p.fillStyle = '#e9ddc0'
  p.fillRect(0, 0, 768, 900)
  for (let i = 0; i < 180; i++) {
    p.strokeStyle = i % 2 ? '#7a614118' : '#fff8dc65'
    const y = (i * 97.31) % 900
    const x = (i * 71.9) % 768
    p.beginPath()
    p.moveTo(x, y)
    p.lineTo(x + 28 + (i % 7) * 11, y + Math.sin(i) * 2)
    p.stroke()
  }
  p.fillStyle = '#27211d'
  p.font = INK_FONT
  BASHO_HAIKU.fr
    .slice(0, chars)
    .split('\n')
    .forEach((line, i) => {
      p.fillText(line, 72, 280 + i * 165, 624)
    })
  if (chars === BASHO_HAIKU.fr.length) {
    p.fillStyle = '#a34233'
    p.fillRect(548, 714, 77, 84)
    p.fillStyle = '#f0d7b6'
    p.font = '32px serif'
    p.fillText('芭', 570, 750)
    p.fillText('蕉', 570, 787)
  }
}

function paperCursor(pose: BashoPose, pen?: CanvasRenderingContext2D) {
  const lines = BASHO_HAIKU.fr.split('\n')
  let chars = BASHO_HAIKU.fr.length * pose.writing
  let row = 0
  while (row < lines.length - 1 && chars >= lines[row].length + 1) {
    chars -= lines[row++].length + 1
  }
  const glyphs = Math.min(chars, lines[row].length)
  const printedWidth = pen ? Math.min(624, pen.measureText(lines[row]).width) : 480
  const x = 72 + (printedWidth * glyphs) / lines[row].length
  const y = 280 + row * 165
  const lift = chars > glyphs ? 0.04 * Math.sin((chars - glyphs) * Math.PI) : 0
  const offset = new T.Vector3((x / 768 - 0.5) * WIDTH, (0.5 - y / 900) * HEIGHT, 0.009 + lift)
  return pose.page.clone().add(offset.applyQuaternion(pose.pageQ))
}

function paperMaterial(texture?: T.Texture) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { paper: { value: texture ?? null }, burn: { value: 0 }, time: { value: 0 } },
    vertexShader: `
      varying vec2 fibre;
      uniform float time;
      void main() {
        fibre = uv;
        vec3 p = position;
        p.z += sin(p.x * 17.0 + time * 8.0) * min(0.026, time * 0.025);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 fibre;
      uniform sampler2D paper;
      uniform float burn;
      void main() {
        vec2 p = fibre;
        float fibres = sin(p.y * 51.0 + sin(p.x * 44.0)) * 0.021
          + sin(p.y * 117.0 + p.x * 131.0) * 0.007;
        float edge = p.x * 0.73 + p.y * 0.25 + fibres + 0.035 - burn;
        if (edge < 0.0) discard;
        vec3 ink = texture2D(paper, p).rgb;
        if (edge < 0.067) ink *= 0.27;
        float glow = (1.0 - smoothstep(0.001, 0.031, edge)) * step(0.01, burn);
        gl_FragColor = vec4(mix(ink, vec3(1.0, 0.19, 0.022) * 1.65, glow), 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
}

function sheetInView(age: number) {
  const held = (age >= 70 && age < TICK.written + 58) || age >= 1105
  return held && age < TICK.paperGone
}

export function createBashoPaper() {
  const root = new T.Group()
  const surface = paperSurface()
  const paper = new T.Mesh(
    new T.PlaneGeometry(WIDTH, HEIGHT, 16, 8),
    paperMaterial(surface?.texture),
  )
  const brush = new T.Group()
  const stem = new T.Mesh(
    new T.CylinderGeometry(0.006, 0.008, 0.18, 8),
    new T.MeshBasicMaterial({ color: 0x805031 }),
  )
  const nib = new T.Mesh(
    new T.ConeGeometry(0.012, 0.045, 8),
    new T.MeshBasicMaterial({ color: 0x17151b }),
  )
  nib.rotation.z = Math.PI
  nib.position.y = -0.1075
  brush.add(stem, nib)
  root.name = 'basho-authored-haiku'
  root.add(paper, brush)
  let count = -1
  return {
    sync(context: VictoryContext, pose: BashoPose) {
      const { age, hero } = context
      const chars = Math.floor(BASHO_HAIKU.fr.length * pose.writing)
      if (surface && chars !== count) {
        count = chars
        paint(surface.pen, chars)
        surface.texture.needsUpdate = true
      }
      const cursor = paperCursor(pose, surface?.pen)
      const writingGrip =
        ease((age - TICK.writing + 25) / 25) * (1 - ease((age - TICK.written) / 30))
      if (writingGrip > 0) {
        pose.handErrors[1] = poetHand(
          hero,
          'right',
          pose.hand.clone().lerp(cursor.clone().add(pose.penAxis), writingGrip),
        )
        pose.hand.copy(hero.root.getObjectByName('hand-right')!.getWorldPosition(new T.Vector3()))
      }
      paper.position.copy(pose.page)
      paper.quaternion.copy(pose.pageQ)
      paper.visible = sheetInView(age)
      paper.material.uniforms.time.value = Math.max(0, (age - TICK.release) / 60)
      paper.material.uniforms.burn.value =
        1.05 * ease((age - TICK.paperFire) / (TICK.paperGone - TICK.paperFire))
      brush.visible = (age >= 65 && age < TICK.written + 38) || (age >= 1090 && age < TICK.quote)
      brush.position.copy(pose.hand)
      brush.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pose.penAxis.clone().normalize())
      context.add(root)
      return {
        written: pose.writing === 1,
        pageVisible: paper.visible,
        pageBurn: paper.material.uniforms.burn.value,
        penError: brush.localToWorld(new T.Vector3(0, -0.13, 0)).distanceTo(cursor),
      }
    },
    dispose() {
      disposeVictoryObject(root)
      surface?.texture.dispose()
    },
  }
}
