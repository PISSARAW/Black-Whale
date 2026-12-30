import * as T from 'three'
import { group, mesh, ring, oval, line, type P } from './model'
import type { Deck, Drink, Pin } from '../dialogue'

const unit = 0.0032
export function projection(scene: T.Scene, decks: Deck[]) {
  const base = group(scene, [0, 1.055, 0.622])
  const glow = new T.MeshBasicMaterial({ color: 0x5bffe9, transparent: true, opacity: 0.68 })
  const pad = mesh(base, new T.CylinderGeometry(0.569, 0.601, 0.028, 72), { color: 0x0a2737 })
  pad.scale.z = 0.53
  for (const d of [0.45, 0.53, 0.555]) {
    const rim = ring(base, [0, 0.019, 0], { r: d, width: 0.002, color: glow })
    rim.scale.y = 0.51
    rim.rotation.x = Math.PI / 2
  }
  const beams = group(base)
  const planes = decks.map((deck) => {
    const shape = new T.Shape(deck.hull.map(([x, z]) => new T.Vector2(x * unit, -z * unit)))
    const floor = mesh(beams, new T.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false }), {
      color: new T.MeshBasicMaterial({
        color: 0x14e4ff,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: T.DoubleSide,
      }),
      at: [0, 0.104 + deck.elevation * 0.003, 0],
    })
    floor.rotation.x = -Math.PI / 2
    floor.userData.deck = deck.id
    const edges = new T.LineSegments(
      new T.EdgesGeometry(floor.geometry),
      new T.LineBasicMaterial({ color: 0x85ecff, transparent: true, opacity: 0.88 }),
    )
    floor.add(edges)
    return floor
  })
  const pin = group(beams)
  const light = new T.MeshBasicMaterial({ color: 0xffdc7d })
  oval(pin, [0, 0.083, 0], { size: [0.015, 0.015, 0.015], color: light })
  line(
    pin,
    [
      [0, 0, 0],
      [0, 0.078, 0],
    ],
    { r: 0.0018, color: light },
  )
  const halo = ring(pin, [0, 0.001, 0], { r: 0.025, width: 0.002, color: light })
  halo.rotation.x = Math.PI / 2
  const projector = new T.PointLight(0x49eafb, 0.4, 1.6)
  projector.position.set(0, 0.29, 0.12)
  base.add(projector)
  function show(selected: string, point?: Pin) {
    for (const plane of planes) {
      const on = plane.userData.deck === selected
      const mat = plane.material as T.MeshBasicMaterial
      mat.color.set(on ? 0xe7b950 : 0x2cdcec)
      mat.opacity = on ? 0.68 : 0.17
    }
    const deck = planes.find((f) => f.userData.deck === point?.deck)
    pin.visible = false
    if (!deck || point?.x === undefined || point.z === undefined) return
    pin.visible = true
    pin.position.set(point.x * unit, deck.position.y + 0.016, point.z * unit)
  }
  return {
    base,
    planes,
    show,
    animate(t: number) {
      halo.scale.setScalar(0.9 + Math.sin(4 * t) * 0.28)
      beams.position.y = Math.sin(t * 1.6) * 0.006
    },
    dispose() {
      for (const f of planes) {
        const edge = f.children[0] as T.LineSegments<T.EdgesGeometry, T.LineBasicMaterial>
        edge.geometry.dispose()
        edge.material.dispose()
      }
    },
  }
}
export function glass(scene: T.Scene) {
  const cup = group(scene, [-0.11, 1.057, 0.54])
  const clear = new T.MeshStandardMaterial({
    color: 0xc2ecf6,
    transparent: true,
    opacity: 0.23,
    roughness: 0.08,
    side: T.DoubleSide,
    depthWrite: false,
  })
  mesh(cup, new T.CylinderGeometry(0.051, 0.042, 0.148, 32), { color: clear, at: [0, 0.074, 0] })
  const juice = new T.MeshStandardMaterial({ color: 0xd47314, roughness: 0.18 })
  mesh(cup, new T.CylinderGeometry(0.046, 0.04, 0.109, 32), { color: juice, at: [0, 0.063, 0] })
  for (const y of [0.006, 0.145])
    ring(cup, [0, y, 0], {
      r: y > 0.1 ? 0.051 : 0.042,
      width: 0.0025,
      color: 0xffdb9c,
    }).rotation.x = Math.PI / 2
  for (const s of [-1, 1])
    mesh(cup, new T.BoxGeometry(0.033, 0.023, 0.025), {
      color: clear,
      at: [s * 0.018, 0.12, 0],
    }).rotation.y = 0.3 * s
  const slice = mesh(cup, new T.CylinderGeometry(0.031, 0.031, 0.009, 30), {
    color: 0xeaae45,
    at: [0.044, 0.145, 0.007],
  })
  slice.rotation.x = Math.PI * 0.43
  const straw: P[] = [
    [-0.01, 0.108, 0.015],
    [-0.037, 0.2, 0.011],
    [-0.078, 0.225, 0.011],
  ]
  line(cup, straw, { r: 0.003, color: 0x347771 })
  return {
    cup,
    serve(id: Drink) {
      juice.color.set({ mint: 0x12a387, berry: 0xde365d, amber: 0xe98719 }[id])
    },
  }
}
