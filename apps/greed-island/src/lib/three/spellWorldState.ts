import * as THREE from 'three'
import type { Book } from '../cards/book'
import { participants } from '../cards/locations'
import { part } from './cardMesh'
import { cardBook } from './cardModels'

type Frame = { book?: Book; actor: THREE.Vector3; now: number; camera: THREE.Camera }

export function ongoingSpellProps(scene: THREE.Scene) {
  const layer = new THREE.Group()
  layer.name = 'Sorts actifs'
  scene.add(layer)

  const call = new THREE.Group()
  const signals = new THREE.Group()
  cardBook(call, false)
  call.add(signals)
  layer.add(call)

  for (let index = 0; index < 3; index++) {
    const arc = part(
      signals,
      new THREE.TorusGeometry(0.145 + index * 0.1, 0.013, 6, 25, Math.PI * 0.66),
      {
        color: 0x9beee8,
        at: [0.36, 0.22, 0.11],
        glow: true,
      },
    )
    arc.rotation.z = -0.84
  }
  const holy = new THREE.Group()
  holy.name = 'Charges d’Eau bénite'
  layer.add(holy)
  for (let index = 0; index < 10; index++) {
    part(holy, new THREE.OctahedronGeometry(0.039), {
      color: 0x8dd9fa,
      at: [0, 0, 0],
      glow: true,
    })
  }
  function drawContact({ book, actor, now, camera }: Frame) {
    const active = book?.contact
    call.visible = Boolean(active && active.until > Date.now() && !book?.outside)
    const angle = Math.atan2(camera.position.x - actor.x, camera.position.z - actor.z)
    if (call.visible) {
      call.position
        .copy(actor)
        .add(new THREE.Vector3(Math.cos(angle) * 0.95, 1.18, -Math.sin(angle) * 0.95))
      call.rotation.y = angle
      call.scale.setScalar(0.68)
      signals.scale.setScalar(1 + Math.sin(now / 240) * 0.12)
      call.name = `Contact · ${participants.find(({ id }) => id === active?.rival)?.name ?? ''}`
    }
  }

  return (frame: Frame) => {
    drawContact(frame)
    const { book, actor, now } = frame
    const charges = book?.guards.holy ?? 0
    holy.visible = charges > 0 && !book?.outside
    if (!holy.visible) return
    holy.position.copy(actor).y += 0.27
    holy.children.forEach((bead, index) => {
      const turn = index * Math.PI * 0.2 + now / 2600
      bead.visible = index < charges
      bead.position.set(Math.cos(turn) * 0.68, Math.sin(turn * 2) * 0.06, Math.sin(turn) * 0.68)
    })
  }
}
