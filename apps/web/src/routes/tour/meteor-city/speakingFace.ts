import { CircleGeometry, Mesh, MeshBasicMaterial, type Object3D } from 'three'

export type Expression = 'question' | 'excited' | 'soft' | 'neutral'
export function expression(text: string): Expression {
  if (
    /doucement|peur|brume|chuchot|reste avec|douce|silence|quiet|scared|mist|whisper|stay with|gently|afraid/i.test(
      text,
    )
  )
    return 'soft'
  if (text.endsWith('?')) return 'question'
  if (text.endsWith('!')) return 'excited'
  return 'neutral'
}
function features(root: Object3D, side: string) {
  const eye = root.getObjectByName('face-eye-' + side)
  const brow = root.getObjectByName('face-brow-' + side)
  const y = brow?.position.y ?? 0,
    tilt = brow?.rotation.z ?? 0,
    scale = eye?.scale.y ?? 1
  const sign = side === 'left' ? -1 : 1
  return (mood: Expression, strength: number, blink: number) => {
    const curious = mood === 'question',
      soft = mood === 'soft'
    if (brow) {
      const lift = curious && sign < 0 ? 0.021 : soft ? -0.005 : 0.009
      brow.position.y = y + strength * lift
      brow.rotation.z = tilt + strength * sign * (soft ? -0.19 : curious ? 0.12 : 0.07)
    }
    if (eye) eye.scale.y = scale * (1 + strength * (curious ? 0.17 : -0.17)) * (1 - 0.94 * blink)
  }
}

function lips(root: Object3D) {
  const mouth = root.getObjectByName('face-mouth')
  if (!mouth?.parent || !mouth.visible) return () => {}
  const opening = new Mesh(new CircleGeometry(1, 20), new MeshBasicMaterial({ color: 0x451c23 }))
  opening.name = 'speech-opening'
  opening.position.copy(mouth.position)
  opening.position.z += 0.002
  const tongue = new Mesh(opening.geometry, new MeshBasicMaterial({ color: 0xb95d62 }))
  tongue.position.set(0, -0.56, 0.0004)
  tongue.scale.set(0.65, 0.27, 1)
  opening.add(tongue)
  const teeth = new Mesh(opening.geometry, new MeshBasicMaterial({ color: 0xffe6d6 }))
  teeth.position.set(0, 0.59, 0.0004)
  teeth.scale.set(0.7, 0.23, 1)
  opening.add(teeth)
  mouth.parent.add(opening)
  return (open: number, round: number, mood: Expression) => {
    opening.visible = open > 0.065
    mouth.visible = !opening.visible
    opening.scale.set(
      (mood === 'excited' ? 0.047 : 0.037) * (1 - round * 0.37),
      0.004 + open * 0.026,
      1,
    )
    opening.position.y = mouth.position.y - open * 0.009
    teeth.visible = open > 0.42 && round < 0.7
    tongue.visible = open > 0.32
  }
}

export function speakingFace(root: Object3D) {
  const left = features(root, 'left'),
    right = features(root, 'right')
  const speak = lips(root)
  return (mood: Expression, shape: { open: number; round: number; time: number } | null) => {
    const open = shape?.open ?? 0
    const strength = shape ? 0.64 + 0.36 * open : 0
    const blink = shape ? Math.max(0, 1 - Math.abs((shape.time % 3.1) - 1.42) / 0.095) : 0
    left(mood, strength, blink)
    right(mood, strength, blink)
    speak(open, shape?.round ?? 0, mood)
  }
}
