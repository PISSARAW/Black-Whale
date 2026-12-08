import * as THREE from 'three'
import { buildBeast } from '../../kakin-princes/cast'
import { ease, face, type Performer } from '../cast'
import { shadowSpirits } from '../justiceEnding'
import { benjaminVisit, envelope, luzurusVisit, otherVisit, strategy } from '../justiceFinaleSets'
import { arc, walk } from '../passage'
import { reset } from '../reunionActing'
import { touch } from '../wormMotion'
import { frame, head, speech, v } from './secondWaveFinaleShared'

export const duration = 51
const changes = [0, 6.25, 25.73, 28.63, 31.66]
const introduction = [[0.35, 5.186]] as const
const thanks = [[8.35, 11.62]] as const
const benjaminLines = [[17.27, 20.101]] as const
const kaiserLines = [
  [20.48, 21.476],
  [21.65, 25.291],
] as const
const greetings = [
  [35.23, 36.418],
  [45.44, 47.631],
] as const
const luzurusLines = [
  [32.51, 34.53],
  [42.33, 44.819],
  [48.29, 50.267],
] as const

type Visit = Pick<ReturnType<typeof benjaminVisit>, 'scene' | 'prince' | 'fugetsu' | 'letter'> & {
  kaiser?: Performer
  warning?: ReturnType<typeof guardianWarning>
}
type Office = ReturnType<typeof introductionStage>
type Stage = Visit | Office

function introductionStage() {
  const room = strategy()
  const letter = envelope()
  room.phone.visible = false
  room.scene.add(letter)
  return { ...room, letter }
}

const sources = [
  introductionStage,
  benjaminWarningStage,
  () => otherVisit(1005),
  () => otherVisit(1006),
  luzurusHandoverStage,
]

function luzurusHandoverStage() {
  const room = luzurusVisit()
  room.prince.root.position.set(0.11, 0.075, 0.2)
  room.fugetsu.root.position.set(-0.98, 0, 0.95)
  room.fugetsu.root.rotation.y = 2.08
  room.kaiser.root.position.set(-1.3, 0, 1.52)
  room.kaiser.root.rotation.y = 2.24
  room.basho.root.position.set(-1.38, 0, 2.32)
  return room
}

function guardianWarning(scene: THREE.Scene) {
  const spirits = shadowSpirits()
  const beast = buildBeast(
    { kind: 'benjamin-guardian', position: [-0.71, 0.66, -0.47], size: 0.4, heading: 0.54 },
    'tier-1-royal-residential-sector-room-1001-living',
    0,
  )
  scene.add(beast.root, spirits.group)
  return { spirits, beast }
}

function benjaminWarningStage(): Visit {
  const room = benjaminVisit()
  return { ...room, warning: guardianWarning(room.scene) }
}

function warningFrame(t: number, camera: THREE.PerspectiveCamera, room: Visit) {
  const warning = room.warning
  if (!warning) return
  const { beast, spirits } = warning
  const surges = arc(t, [11.28, 11.62, 11.98, 12.48])
  beast.update(t)
  beast.root.visible = t >= 9.0 && t < 12.85
  beast.root.rotation.x = 0.12 + 0.26 * surges
  beast.root.position.z = -0.47 + 0.055 * surges
  const blast = ease(11.84, 12.74, t)
  const shows = ease(8.2, 8.76, t) * (1 - blast)
  spirits.group.visible = shows > 0.001
  spirits.group.position.copy(room.fugetsu.root.position)
  spirits.haze.opacity = 0.73 * shows
  spirits.eyes.opacity = 0.6 * shows
  for (const [i, spirit] of spirits.shapes.entries()) {
    const side = i % 2 ? 1 : -1
    const distance = 0.28 + 0.044 * (i % 3)
    const angle = i * 1.37 + t * 1.38
    spirit.position.set(
      side * distance + 0.063 * Math.sin(angle) + 0.67 * blast,
      0.63 + 0.104 * i + 0.04 * Math.cos(angle) + 0.21 * blast,
      0.09 + 0.05 * (i % 4) + side * 0.1 * blast,
    )
    spirit.scale.setScalar(0.97 - 0.68 * blast)
    spirit.lookAt(camera.position)
  }
  if (t >= 11.3 && t < 12.12) {
    frame(camera, { at: v(-0.16, 1.7, 0.58), aim: v(-0.68, 1.59, -0.43), fov: 43 - 2 * surges })
  } else if (t >= 12.12 && t < 13.04) {
    const view = head(room.fugetsu).lerp(head(room.prince), 0.37)
    frame(camera, { at: v(-0.84, 1.55, 1.62), aim: view.add(v(0, -0.15, 0)), fov: 45 })
  }
}

function grip(
  who: Performer,
  side: number,
  cue: { at: THREE.Vector3; weight: number; direction: number },
) {
  const sign = side ? 1 : -1
  touch(who, side, {
    point: cue.at,
    amount: cue.weight,
    fingers: v(-0.15, 0.04, 0.98 * cue.direction),
    palm: v(sign * 0.14, -0.95, 0.19),
    pole: who.root.localToWorld(v(sign * 0.43, 0.82, 0.2)),
    pose: 'book',
  })
}

function office(t: number, camera: THREE.PerspectiveCamera, room: Office) {
  const { kacho, kaiser, melody, letter } = room
  for (const [i, actor] of [kacho, kaiser, melody].entries()) reset(actor, t + 36 + 0.39 * i)
  const decides = ease(2.04, 5.43, t)
  letter.position.copy(
    kacho.root.localToWorld(v(-0.102, 0.954 + 0.046 * decides, 0.33 + 0.036 * decides)),
  )
  letter.rotation.set(-0.67 + 0.23 * decides, 2.68 + 0.21 * decides, -0.05)
  grip(kacho, 0, { at: letter.localToWorld(v(-0.082, -0.026, 0.013)), weight: 0.96, direction: -1 })
  touch(kacho, 1, {
    point: letter.localToWorld(v(0.084, -0.041, 0.008)),
    amount: 0.94 * decides,
    fingers: v(-0.72, 0.03, -0.63),
    palm: v(0.07, -0.91, -0.23),
    pole: kacho.root.localToWorld(v(0.37, 0.8, 0.21)),
    pose: 'book',
  })
  kacho.head.rotation.x += 0.22 - 0.16 * decides
  face(kacho, {
    t: t + 42,
    look: 0.16 + 0.37 * decides,
    details: { brow: 0.35 + 0.12 * decides, mouthPress: 0.14 },
  })
  face(kaiser, { t: t + 47, mouth: speech(t, introduction), details: { brow: 0.34 } })
  face(melody, { t: t + 40, details: { brow: 0.39, mouthPress: 0.11 } })
  if (t < 4.22)
    frame(camera, { at: v(0.95, 1.31, 0.74), aim: head(kacho).lerp(letter.position, 0.4), fov: 41 })
  else
    frame(camera, {
      at: letter.localToWorld(v(0.18, 0.19, 0.44)),
      aim: letter.position.clone().add(v(0.012, 0.003, 0)),
      fov: 37,
    })
}

function handover(t: number, scene: Visit, index: number) {
  const { fugetsu, prince, kaiser, letter } = scene
  const local = t - changes[index]!
  const starts = [0, 5.6, 0.48, 0.39, 3.6][index]!
  const run = index === 1 ? 2.25 : index === 4 ? 1.8 : 1.06
  const approach = ease(0.04, starts + 0.29, local)
  const offer = ease(starts - 0.38, starts + run * 0.73, local)
  const taken = ease(starts + run * 0.34, starts + run + 0.27, local)
  const origin = (fugetsu.root.userData.secondWaveOrigin ??= fugetsu.root.position.clone())
  fugetsu.root.position.copy(origin as THREE.Vector3)
  const offset = prince.root.position.clone().sub(fugetsu.root.position).setY(0).normalize()
  fugetsu.root.position.addScaledVector(
    offset,
    (index === 4 ? 0.14 : index === 1 ? 0.64 : 0.4) * approach,
  )
  const returns = index === 4 ? ease(48.57, 50.75, t) : 0
  if (index === 4 && kaiser) {
    const clears = ease(47.4, 49.2, t)
    fugetsu.root.position.x -= 0.42 * clears
    fugetsu.root.position.z -= 0.75 * clears
    kaiser.root.position.set(-1.3 + 0.41 * returns, 0, 1.52 - 0.69 * returns)
  }
  for (const [i, actor] of [fugetsu, prince, ...(kaiser ? [kaiser] : [])].entries())
    reset(actor, t + 44 + 0.61 * i)
  if (index === 4 && kaiser) walk(kaiser, returns * 0.8, arc(t, [48.5, 48.91, 49.5, 50.6]))
  walk(fugetsu, approach * 0.65, arc(local, [0, 0.42, starts - 0.29, starts + 0.44]))
  if (index === 4 && t >= 47.4) {
    walk(fugetsu, 0.86 * ease(47.4, 49.2, t), arc(t, [47.4, 47.91, 48.84, 49.2]))
  }
  const ready = fugetsu.root.localToWorld(v(-0.137, 0.925, 0.225))
  const reading = prince.root.localToWorld(
    index === 4 ? v(0.22, 1.011, 0.31) : v(0.12, 1.026, 0.26),
  )
  const bridge = ready.clone().lerp(reading, 0.42)
  letter.position.copy(ready.clone().lerp(bridge, offer).lerp(reading, taken))
  letter.rotation.set(-1.01 + 0.65 * taken, -0.14 + 0.48 * offer + 0.14 * index, 0.2 - 0.1 * taken)
  const joins = ease(starts + run * 0.19, starts + run * 0.56, local)
  const leaves = ease(starts + run * 0.63, starts + run * 0.99, local)
  grip(fugetsu, 0, {
    at: letter.localToWorld(v(-0.101, -0.039, 0.014)),
    weight: 0.98 * (1 - leaves),
    direction: -1,
  })
  grip(prince, 1, {
    at: letter.localToWorld(v(0.102, -0.036, -0.013)),
    weight: joins * 0.99,
    direction: 1,
  })
  if (kaiser && returns > 0) {
    letter.position.lerp(kaiser.root.localToWorld(v(-0.22, 1.05, 0.22)), returns)
    grip(prince, 1, {
      at: letter.localToWorld(v(0.049, -0.028, 0.013)),
      weight: 0.98 * (1 - returns),
      direction: 1,
    })
    grip(kaiser, 0, {
      at: letter.localToWorld(v(-0.068, -0.044, 0.004)),
      weight: 0.99 * returns,
      direction: -1,
    })
  }
  const holdsSmile = arc(local, [0.24, 0.79, starts + 0.81, starts + 1.79])
  fugetsu.head.rotation.x += 0.09 + 0.16 * offer * (1 - taken)
  fugetsu.head.rotation.z +=
    0.072 * arc(local, [starts + 0.04, starts + 0.94, starts + run + 0.51, starts + run + 0.85])
  prince.head.rotation.x += 0.24 * taken - 0.13 * returns
  prince.head.rotation.y += index === 4 ? 0.49 * ease(0.37, 5.21, local) : 0.08 * taken
  face(fugetsu, {
    t: t + 79,
    mouth: speech(t, index === 1 ? thanks : greetings),
    smile: 0.1 * holdsSmile,
    details: { brow: 0.32 + 0.16 * holdsSmile, mouthPress: 0.14, eye: 0.87 },
  })
  face(prince, {
    t: t + 87,
    mouth: speech(t, index === 1 ? benjaminLines : luzurusLines),
    details: { brow: 0.31 + 0.18 * taken, mouthPress: 0.14 },
  })
  if (kaiser)
    face(kaiser, {
      t: t + 90,
      mouth: speech(t, kaiserLines),
      details: { brow: 0.32, mouthPress: 0.13 },
    })
  return local
}

function visit(t: number, camera: THREE.PerspectiveCamera, shot: { stage: Visit; index: number }) {
  const { stage, index } = shot
  const local = handover(t, stage, index)
  const pauses =
    index === 1
      ? arc(local, [4.5, 5.7, 8.3, 10.0])
      : index === 4
        ? arc(local, [2.0, 3.49, 4.98, 6.98]) + ease(17.02, 19.12, local)
        : 0.18 + 0.75 * arc(local, [0.15, 0.72, 1.62, 2.38])
  const threshold = head(stage.fugetsu).lerp(
    head(stage.prince),
    0.38 + 0.2 * ease(5.4, 10.9, local),
  )
  const close = stage.letter.position.clone().add(v(0.03, 0.034, 0))
  const position =
    index === 4 ? v(-1.63, 1.49, -0.88) : index === 1 ? v(-0.73, 1.49, 1.84) : v(0.65, 1.56, 1.66)
  const near = index === 4 ? v(-0.2, 0.29, -0.69) : v(0.23 + 0.05 * index, 0.24, 0.43)
  const handsToJustice = index === 4 ? ease(16.91, 18.92, local) : 0
  const at = position
    .lerp(close.clone().add(near), pauses * 0.93 * (1 - handsToJustice))
    .lerp(v(-1.3, 1.33, -0.45), handsToJustice)
  const giveHandsRoom = index === 1 ? 4 * arc(t, [13.0, 13.34, 14.56, 15.3]) : 0
  frame(camera, {
    at,
    aim: threshold.lerp(close, 0.84 * pauses),
    fov: 48 - 12 * pauses + giveHandsRoom,
  })
  warningFrame(t, camera, stage)
}

function pageEdge(renderer: THREE.WebGLRenderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const make = () => new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType })
  const prior = make()
  const next = make()
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()
  const paper = new THREE.ShaderMaterial({
    uniforms: {
      before: { value: prior.texture },
      after: { value: next.texture },
      sweep: { value: 0 },
    },
    depthTest: false,
    vertexShader:
      'varying vec2 uvGate; void main(){ uvGate=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
    fragmentShader: `
      varying vec2 uvGate;
      uniform sampler2D before;
      uniform sampler2D after;
      uniform float sweep;
      void main() {
        float edge=uvGate.x - sweep * 1.34 + .17 - .12*(uvGate.y-.5);
        float split=smoothstep(-.006,.006,edge);
        vec3 room=mix(texture2D(after,uvGate).rgb,texture2D(before,uvGate).rgb,split);
        float fold=(1.0-smoothstep(.018,.036,abs(edge)));
        float grain=.025*sin(487.0*uvGate.y+348.0*uvGate.x)+.016*sin(524.0*uvGate.x+643.0*uvGate.y);
        vec3 fibre=vec3(.84,.66,.48)+grain;
        gl_FragColor=vec4(mix(room,fibre,fold),1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), paper))
  return { prior, next, scene, camera, paper }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const camera = source.clone()
  const edge = pageEdge(renderer)
  const stages = new Map<number, Stage>()
  function capture(t: number, index: number) {
    const stage = stages.get(index) ?? sources[index]!()
    if (!stages.has(index)) stages.set(index, stage)
    if ('prince' in stage) visit(t, camera, { stage, index })
    else office(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
  return (t: number) => {
    const index = changes.findLastIndex((mark) => t >= mark)
    const mark = changes[index]!
    if (!index || t > mark + 0.63) {
      capture(t, index)
      return
    }
    const slide = ease(mark, mark + 0.63, t)
    renderer.setRenderTarget(edge.prior)
    capture(mark - 1 / 24, index - 1)
    renderer.setRenderTarget(edge.next)
    capture(t, index)
    renderer.setRenderTarget(null)
    edge.paper.uniforms.sweep!.value = slide
    renderer.render(edge.scene, edge.camera)
  }
}
