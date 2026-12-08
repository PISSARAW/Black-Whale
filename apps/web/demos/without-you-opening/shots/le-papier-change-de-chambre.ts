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
const introduction = [[.35, 5.186]] as const
const thanks = [[8.35, 11.62]] as const
const benjaminLines = [[17.270, 20.101]] as const
const kaiserLines = [[20.480, 21.476], [21.650, 25.291]] as const
const greetings = [[35.230, 36.418], [45.440, 47.631]] as const
const luzurusLines = [[32.510, 34.530], [42.330, 44.819], [48.29, 50.267]] as const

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

const sources = [introductionStage, benjaminWarningStage, () => otherVisit(1005), () => otherVisit(1006), luzurusHandoverStage]

function luzurusHandoverStage() {
  const room = luzurusVisit()
  room.prince.root.position.set(.11, .075, .20)
  room.fugetsu.root.position.set(-.98, 0, .95)
  room.fugetsu.root.rotation.y = 2.08
  room.kaiser.root.position.set(-1.30, 0, 1.52)
  room.kaiser.root.rotation.y = 2.24
  room.basho.root.position.set(-1.38, 0, 2.32)
  return room
}

function guardianWarning(scene: THREE.Scene) {
  const spirits = shadowSpirits()
  const beast = buildBeast({ kind: 'benjamin-guardian', position: [-.71, .66, -.47],
    size: .40, heading: .54 }, 'tier-1-royal-residential-sector-room-1001-living', 0)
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
  beast.root.rotation.x = .12 + .26 * surges
  beast.root.position.z = -.47 + .055 * surges
  const blast = ease(11.84, 12.74, t)
  const shows = ease(8.20, 8.76, t) * (1 - blast)
  spirits.group.visible = shows > .001
  spirits.group.position.copy(room.fugetsu.root.position)
  spirits.haze.opacity = .73 * shows
  spirits.eyes.opacity = .60 * shows
  for (const [i, spirit] of spirits.shapes.entries()) {
    const side = i % 2 ? 1 : -1
    const distance = .28 + .044 * (i % 3)
    const angle = i * 1.37 + t * 1.38
    spirit.position.set(side * distance + .063 * Math.sin(angle) + .67 * blast,
      .63 + .104 * i + .04 * Math.cos(angle) + .21 * blast,
      .09 + .05 * (i % 4) + side * .10 * blast)
    spirit.scale.setScalar(.97 - .68 * blast)
    spirit.lookAt(camera.position)
  }
  if (t >= 11.30 && t < 12.12) {
    frame(camera, { at: v(-.16, 1.70, .58), aim: v(-.68, 1.59, -.43), fov: 43 - 2 * surges })
  } else if (t >= 12.12 && t < 13.04) {
    const view = head(room.fugetsu).lerp(head(room.prince), .37)
    frame(camera, { at: v(-.84, 1.55, 1.62), aim: view.add(v(0, -.15, 0)), fov: 45 })
  }
}

function grip(who: Performer, side: number, cue: { at: THREE.Vector3; weight: number; direction: number }) {
  const sign = side ? 1 : -1
  touch(who, side, { point: cue.at, amount: cue.weight,
    fingers: v(-.15, .04, .98 * cue.direction), palm: v(sign * .14, -.95, .19),
    pole: who.root.localToWorld(v(sign * .43, .82, .20)), pose: 'book' })
}

function office(t: number, camera: THREE.PerspectiveCamera, room: Office) {
  const { kacho, kaiser, melody, letter } = room
  for (const [i, actor] of [kacho, kaiser, melody].entries()) reset(actor, t + 36 + .39 * i)
  const decides = ease(2.04, 5.43, t)
  letter.position.copy(kacho.root.localToWorld(v(-.102, .954 + .046 * decides, .33 + .036 * decides)))
  letter.rotation.set(-.67 + .23 * decides, 2.68 + .21 * decides, -.05)
  grip(kacho, 0, { at: letter.localToWorld(v(-.082, -.026, .013)), weight: .96, direction: -1 })
  touch(kacho, 1, { point: letter.localToWorld(v(.084, -.041, .008)), amount: .94 * decides,
    fingers: v(-.72, .03, -.63), palm: v(.07, -.91, -.23),
    pole: kacho.root.localToWorld(v(.37, .80, .21)), pose: 'book' })
  kacho.head.rotation.x += .22 - .16 * decides
  face(kacho, { t: t + 42, look: .16 + .37 * decides, details: { brow: .35 + .12 * decides, mouthPress: .14 } })
  face(kaiser, { t: t + 47, mouth: speech(t, introduction), details: { brow: .34 } })
  face(melody, { t: t + 40, details: { brow: .39, mouthPress: .11 } })
  if (t < 4.22) frame(camera, { at: v(.95, 1.31, .74), aim: head(kacho).lerp(letter.position, .40), fov: 41 })
  else frame(camera, { at: letter.localToWorld(v(.18, .19, .44)),
    aim: letter.position.clone().add(v(.012, .003, 0)), fov: 37 })
}

function handover(t: number, scene: Visit, index: number) {
  const { fugetsu, prince, kaiser, letter } = scene
  const local = t - changes[index]!
  const starts = [0, 5.6, .48, .39, 3.6][index]!
  const run = index === 1 ? 2.25 : index === 4 ? 1.8 : 1.06
  const approach = ease(.04, starts + .29, local)
  const offer = ease(starts - .38, starts + run * .73, local)
  const taken = ease(starts + run * .34, starts + run + .27, local)
  const origin = fugetsu.root.userData.secondWaveOrigin ??= fugetsu.root.position.clone()
  fugetsu.root.position.copy(origin as THREE.Vector3)
  const offset = prince.root.position.clone().sub(fugetsu.root.position).setY(0).normalize()
  fugetsu.root.position.addScaledVector(offset, (index === 4 ? .14 : index === 1 ? .64 : .40) * approach)
  const returns = index === 4 ? ease(48.57, 50.75, t) : 0
  if (index === 4 && kaiser) {
    const clears = ease(47.4, 49.2, t)
    fugetsu.root.position.x -= .42 * clears
    fugetsu.root.position.z -= .75 * clears
    kaiser.root.position.set(-1.3 + .41 * returns, 0, 1.52 - .69 * returns)
  }
  for (const [i, actor] of [fugetsu, prince, ...(kaiser ? [kaiser] : [])].entries()) reset(actor, t + 44 + .61 * i)
  if (index === 4 && kaiser) walk(kaiser, returns * .80, arc(t, [48.50, 48.91, 49.5, 50.6]))
  walk(fugetsu, approach * .65, arc(local, [0, .42, starts - .29, starts + .44]))
  if (index === 4 && t >= 47.4) {
    walk(fugetsu, .86 * ease(47.4, 49.2, t), arc(t, [47.4, 47.91, 48.84, 49.2]))
  }
  const ready = fugetsu.root.localToWorld(v(-.137, .925, .225))
  const reading = prince.root.localToWorld(index === 4 ? v(.22, 1.011, .31) : v(.12, 1.026, .26))
  const bridge = ready.clone().lerp(reading, .42)
  letter.position.copy(ready.clone().lerp(bridge, offer).lerp(reading, taken))
  letter.rotation.set(-1.01 + .65 * taken, -.14 + .48 * offer + .14 * index, .20 - .1 * taken)
  const joins = ease(starts + run * .19, starts + run * .56, local)
  const leaves = ease(starts + run * .63, starts + run * .99, local)
  grip(fugetsu, 0, { at: letter.localToWorld(v(-.101, -.039, .014)), weight: .98 * (1 - leaves), direction: -1 })
  grip(prince, 1, { at: letter.localToWorld(v(.102, -.036, -.013)), weight: joins * .99, direction: 1 })
  if (kaiser && returns > 0) {
    letter.position.lerp(kaiser.root.localToWorld(v(-.22, 1.05, .22)), returns)
    grip(prince, 1, { at: letter.localToWorld(v(.049, -.028, .013)), weight: .98 * (1 - returns), direction: 1 })
    grip(kaiser, 0, { at: letter.localToWorld(v(-.068, -.044, .004)), weight: .99 * returns, direction: -1 })
  }
  const holdsSmile = arc(local, [.24, .79, starts + .81, starts + 1.79])
  fugetsu.head.rotation.x += .09 + .16 * offer * (1 - taken)
  fugetsu.head.rotation.z += .072 * arc(local, [starts + .04, starts + .94, starts + run + .51, starts + run + .85])
  prince.head.rotation.x += .24 * taken - .13 * returns
  prince.head.rotation.y += index === 4 ? .49 * ease(.37, 5.21, local) : .08 * taken
  face(fugetsu, { t: t + 79, mouth: speech(t, index === 1 ? thanks : greetings),
    smile: .10 * holdsSmile, details: { brow: .32 + .16 * holdsSmile, mouthPress: .14, eye: .87 } })
  face(prince, { t: t + 87, mouth: speech(t, index === 1 ? benjaminLines : luzurusLines),
    details: { brow: .31 + .18 * taken, mouthPress: .14 } })
  if (kaiser) face(kaiser, { t: t + 90, mouth: speech(t, kaiserLines), details: { brow: .32, mouthPress: .13 } })
  return local
}

function visit(t: number, camera: THREE.PerspectiveCamera, shot: { stage: Visit; index: number }) {
  const { stage, index } = shot
  const local = handover(t, stage, index)
  const pauses = index === 1 ? arc(local, [4.5, 5.7, 8.3, 10.0])
    : index === 4 ? arc(local, [2.0, 3.49, 4.98, 6.98]) + ease(17.02, 19.12, local)
    : .18 + .75 * arc(local, [.15, .72, 1.62, 2.38])
  const threshold = head(stage.fugetsu).lerp(head(stage.prince), .38 + .20 * ease(5.4, 10.9, local))
  const close = stage.letter.position.clone().add(v(.03, .034, 0))
  const position = index === 4 ? v(-1.63, 1.49, -.88) : index === 1 ? v(-.73, 1.49, 1.84) : v(.65, 1.56, 1.66)
  const near = index === 4 ? v(-.20, .29, -.69) : v(.23 + .05 * index, .24, .43)
  const handsToJustice = index === 4 ? ease(16.91, 18.92, local) : 0
  const at = position.lerp(close.clone().add(near), pauses * .93 * (1 - handsToJustice))
    .lerp(v(-1.30, 1.33, -.45), handsToJustice)
  const giveHandsRoom = index === 1 ? 4 * arc(t, [13.0, 13.34, 14.56, 15.3]) : 0
  frame(camera, { at, aim: threshold.lerp(close, .84 * pauses), fov: 48 - 12 * pauses + giveHandsRoom })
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
    uniforms: { before: { value: prior.texture }, after: { value: next.texture }, sweep: { value: 0 } },
    depthTest: false,
    vertexShader: 'varying vec2 uvGate; void main(){ uvGate=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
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
    if (!index || t > mark + .63) {
      capture(t, index)
      return
    }
    const slide = ease(mark, mark + .63, t)
    renderer.setRenderTarget(edge.prior)
    capture(mark - 1 / 24, index - 1)
    renderer.setRenderTarget(edge.next)
    capture(t, index)
    renderer.setRenderTarget(null)
    edge.paper.uniforms.sweep!.value = slide
    renderer.render(edge.scene, edge.camera)
  }
}
