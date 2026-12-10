import * as THREE from 'three'
import { cardGold } from './cardMesh'
import { faceted, iron, ivory, loop, oval } from './materialGeometry'
import type { effectMotion } from './cardEffects'

export function appearanceParts(root: THREE.Group) {
  const hair = new THREE.Group()
  root.add(hair)
  for (let i = 0; i < 7; i++) {
    const angle = i * 0.87
    oval(hair, {
      at: [Math.sin(angle) * 0.117, 1.78 + (i % 3) * 0.017, Math.cos(angle) * 0.115],
      size: [0.072, 0.1, 0.073],
      color: 0x4a372c,
    }).rotation.z = Math.sin(angle) * 0.29
  }
  const hands = [-0.32, 0.32].map((x) =>
    oval(root, { at: [x, 0.96, 0.015], size: [0.069, 0.1, 0.062], color: 0x584735 }),
  )
  const mask = oval(root, { at: [0, 1.565, 0.167], size: [0.131, 0.075, 0.035], color: ivory })
  const badge = faceted(root, { at: [-0.12, 1.38, 0.214], size: 0.058, color: cardGold })
  const style = loop(root, { at: [0, 1.37, 0.1], radius: 0.164, color: cardGold })
  style.rotation.x = Math.PI / 2
  const disguise = oval(root, {
    at: [0, 1.62, 0.121],
    size: [0.143, 0.169, 0.084],
    color: 0xaf9079,
  })
  const voice = loop(root, { at: [0, 1.49, 0.23], radius: 0.093, color: iron })
  const heavyStone = faceted(root, { at: [-0.29, 0.81, 0.12], size: 0.153, color: 0xa59a8a })
  heavyStone.scale.set(0.9, 0.75, 0.69)
  return (motion: ReturnType<typeof effectMotion>, time: number) => {
    hair.children.forEach((strand, index) => {
      strand.visible = index < motion.hair
    })
    hands.forEach((hand) => {
      hand.visible = motion.handHair
    })
    mask.visible = Boolean(motion.mask)
    badge.visible = motion.badge
    style.visible = Boolean(motion.style)
    disguise.visible = motion.disguised || motion.changedFace
    heavyStone.visible = Boolean(motion.heavyStone)
    heavyStone.material.color.setHex(motion.heavyStone?.includes('Fille') ? 0xb48e87 : 0x829da1)
    voice.visible = motion.voice
    voice.scale.setScalar(1 + Math.sin(time * 5.3) * 0.23)
  }
}
