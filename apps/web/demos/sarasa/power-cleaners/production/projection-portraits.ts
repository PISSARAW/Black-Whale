import * as T from 'three'
import { addInvitationActor } from '../../meteor-city/openingInvitationStreet'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { fittedSmile } from './projection-smile'

const { smoothstep, lerp } = T.MathUtils
type Actor = ReturnType<typeof addInvitationActor>

export function portraitSeat(head: T.Object3D) {
  const left = head.getObjectByName('face-eye-left')
  const right = head.getObjectByName('face-eye-right')
  const from = (side: number) => head.localToWorld(new T.Vector3(side * 0.075, 0.014, 0.141))
  const a = left?.getWorldPosition(new T.Vector3()) ?? from(-1)
  const b = right?.getWorldPosition(new T.Vector3()) ?? from(1)
  return { eyes: a.clone().lerp(b, 0.5), span: a.distanceTo(b) }
}

export function portraitCamera(
  camera: T.PerspectiveCamera,
  seat: ReturnType<typeof portraitSeat>,
  progress: number,
) {
  const push = smoothstep(progress, 0, 1)
  const distance = seat.span * lerp(9.7, 5.85, push)
  const pan = lerp(-0.17, -0.07, push)
  const target = seat.eyes.clone()
  target.y -= seat.span * lerp(0.42, 0.25, push)
  camera.position.copy(seat.eyes).add(new T.Vector3(distance * pan, 0.02, -distance))
  camera.lookAt(target)
  camera.fov = lerp(35, 29, push)
}

export function filmSkin(root: T.Object3D, skin: number) {
  const material = new T.MeshLambertMaterial({ color: skin })
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    const old = node.material
    if (Array.isArray(old) || !('color' in old)) return
    if (old.color instanceof T.Color && old.color.getHex() === skin) node.material = material
  })
  return material
}

function mouthLayer(shape: T.Shape, color: number) {
  return new T.Mesh(
    new T.ShapeGeometry(shape, 24),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
  )
}

function paintedSmile(head: T.Object3D, origin: T.Vector3) {
  const open = new T.Shape()
  open.moveTo(-0.049, 0.013)
  open.quadraticCurveTo(0, -0.01, 0.049, 0.014)
  open.bezierCurveTo(0.037, -0.019, 0.02, -0.026, 0, -0.026)
  open.bezierCurveTo(-0.025, -0.025, -0.043, -0.012, -0.049, 0.013)
  const teeth = new T.Shape()
  teeth.moveTo(-0.041, 0.009)
  teeth.quadraticCurveTo(0, -0.01, 0.041, 0.01)
  teeth.quadraticCurveTo(0.026, -0.009, 0, -0.01)
  teeth.quadraticCurveTo(-0.029, -0.009, -0.041, 0.009)
  const grin = mouthLayer(open, 0x4c2634)
  const enamel = mouthLayer(teeth, 0xf6e2ce)
  grin.add(enamel)
  enamel.position.z = 0.001
  grin.position.copy(origin).add(new T.Vector3(0, 0.004, 0.014))
  head.add(grin)
  grin.visible = false
  return {
    play({
      joy,
      ready,
      laugh,
      flutter,
    }: {
      joy: number
      ready: number
      laugh: number
      flutter: number
    }) {
      grin.visible = true
      grin.scale.set(
        0.6 + 0.42 * joy,
        0.41 + 0.54 * joy + 0.11 * laugh + 0.12 * flutter - 0.25 * ready,
        1,
      )
    },
    reset() {
      grin.visible = false
    },
  }
}

export function childPortrait(child: Actor) {
  const { head } = child.cast.rig
  const rest = head.getObjectByName('face-mouth')!
  const origin = head.worldToLocal(new T.Box3().setFromObject(rest).getCenter(new T.Vector3()))
  const shade = filmSkin(child.cast.model.root, child.cast.profile.skin)
  const natural = child.cast.identity === 'chrollo-lucilfer'
  const smile = natural ? fittedSmile(head, origin) : paintedSmile(head, origin)
  const contours = natural ? head.getObjectByName('clash-face-contours') : undefined
  return {
    play(progress: number, flutter = 0) {
      const joy = smoothstep(progress, 0.05, 0.56)
      const blink = smoothstep(progress, 0.94, 1)
      const ready = smoothstep(progress, 0.55, 0.93)
      const laugh = Math.sin(progress * 21) * (1 - ready) * joy
      head.rotation.set(
        -0.11 + 0.16 * joy - 0.081 * ready + 0.036 * laugh + 0.036 * flutter,
        -0.1 + 0.07 * ready,
        0.074 * (1 - ready) + 0.028 * laugh,
      )
      drawExpressionFace(
        child.face,
        {
          ...EXPRESSION_REST,
          eye:
            (natural ? 0.96 - 0.22 * joy + 0.04 * flutter : 1.01 + 0.08 * joy) * (1 - 0.94 * blink),
          smile: 0.54 + 0.43 * joy,
          cheekRaise: 0.49 + 0.36 * joy,
          brow: natural ? 0.075 - 0.095 * joy : 0.08 + 0.14 * joy,
          eyeAsymmetry: natural ? 0.04 * joy : 0,
          gazeY: 0.1,
        },
        progress * 2.92,
      )
      rest.visible = false
      if (contours) contours.visible = false
      smile.play({ joy, ready, laugh, flutter })
      shade.color.setHex(child.cast.profile.skin).lerp(new T.Color(0xf4cbb2), 0.28 * joy)
    },
    reset() {
      if (contours) contours.visible = true
      smile.reset()
      rest.visible = true
    },
  }
}
