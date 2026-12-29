import * as T from 'three'
import { traveller } from './walker'
import { paint } from './art'

export type Guest = { id: string; alias: string; x: number; z: number; heading: number }
// Visitors often walk to exactly the same point in front of a counter.
// Keep their network coordinates intact and spread their models along the deck.
function standingRoom(guest: Guest, occupied: T.Vector3[], aim: T.Vector3) {
  const bearing = Math.atan2(guest.x, guest.z)
  const radius = Math.hypot(guest.x, guest.z)
  aim.set(guest.x, 0.01, guest.z)
  for (let i = 0; i < 12; i++) {
    if (occupied.every((p) => p.distanceToSquared(aim) > 1.21)) break
    const side = (i % 2 ? -1 : 1) * (1 + Math.floor(i / 2)) * 1.58
    const angle = bearing + side / Math.max(radius, 3.8)
    if (radius > 3.8) aim.set(Math.sin(angle) * radius, 0.01, Math.cos(angle) * radius)
    else aim.set(guest.x + side, 0.01, guest.z).clampLength(0, 7.88)
  }
  occupied.push(aim)
}
function arrive(guest: Guest, slot: number) {
  const model = traveller(1 + slot)
  const { root } = model
  const badge = paint(512, 96, (c) => {
    c.fillStyle = '#0c2434e0'
    c.beginPath()
    c.roundRect(2, 2, 508, 92, 42)
    c.fill()
    c.fillStyle = '#80e5c4'
    c.beginPath()
    c.arc(40, 48, 10, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = 'white'
    c.font = '500 43px system-ui'
    c.textAlign = 'center'
    c.fillText(guest.alias, 269, 64, 395)
  })
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ map: badge, transparent: true, depthWrite: false }),
  )
  sprite.position.y = 2.26
  sprite.scale.set(1.5, 0.285, 1)
  root.add(sprite)
  root.position.set(guest.x, 0.01, guest.z)
  root.rotation.y = guest.heading
  const aim = new T.Vector3()
  const delta = new T.Vector3()
  let metres = 0
  let placed = false
  function animate(dt: number, time: number, occupied: T.Vector3[]) {
    standingRoom(guest, occupied, aim)
    if (!placed) {
      root.position.copy(aim)
      placed = true
    }
    delta.subVectors(aim, root.position)
    const distance = delta.length()
    const moved = Math.min(distance, dt * 4.8)
    const walk = distance > 0.025
    if (walk) root.position.addScaledVector(delta, moved / distance)
    root.rotation.y = walk ? Math.atan2(delta.x, delta.z) : guest.heading
    metres += moved
    model.pose(time, metres, walk)
    return walk
  }
  function dispose() {
    badge.dispose()
    sprite.material.dispose()
    model.dispose()
  }
  return { root, animate, dispose, sync: (next: Guest) => (guest = next) }
}

export function crowd(scene: T.Scene) {
  const people = new Map<string, ReturnType<typeof arrive>>()
  function update(guests: Guest[]) {
    for (const [id, avatar] of people) {
      if (guests.some((g) => g.id === id)) continue
      avatar.dispose()
      people.delete(id)
    }
    for (const [i, guest] of guests.entries()) {
      if (!people.has(guest.id)) {
        const avatar = arrive(guest, i)
        scene.add(avatar.root)
        people.set(guest.id, avatar)
      }
      people.get(guest.id)!.sync(guest)
    }
  }
  function advance(dt: number, time: number, local: T.Vector3) {
    const occupied = [local]
    let moving = false
    for (const p of people.values()) if (p.animate(dt, time, occupied)) moving = true
    return moving
  }
  return { advance, update }
}
