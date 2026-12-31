import * as T from 'three'
import { flat } from '../../../src/lib/scenery/arena/set'
import { paintedTexture } from './setDecor'
import { makeSkullSpider } from './spiderEmblem'
import { arenaCentre, ease, rows, type FilmRoom357 } from './v6Sets'

export function closingMark(index: number, frame: number) {
  let slot = index
  let row = 0
  while (slot >= rows[row]) {
    slot -= rows[row]
    row++
  }
  const angular = ((slot + 0.42 * (row % 2)) * Math.PI * 2) / rows[row]
  const fallen = row === 0 && slot % 3 === 0
  const progress = ease(frame, 0, 500)
  const radius = fallen ? 1.73 : 2.49 + 0.72 * row - (0.61 + 0.07 * row) * progress
  const step = fallen ? 0 : Math.sin(frame * 0.3 + index * 2.7)
  return {
    x: arenaCentre[0] + radius * Math.sin(angular),
    z: arenaCentre[2] + radius * 0.85 * Math.cos(angular),
    step,
    angular,
    progress,
    fallen,
  }
}

export function emblem(): FilmRoom357 {
  const root = new T.Group()
  const front = new T.Mesh(
    new T.PlaneGeometry(7.2, 4.3),
    new T.MeshBasicMaterial({
      map: paintedTexture([1200, 680], (ctx) => {
        const glow = ctx.createRadialGradient(600, 351, 8, 600, 351, 630)
        glow.addColorStop(0, '#9e4853')
        glow.addColorStop(0.56, '#492735')
        glow.addColorStop(1, '#181320')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, 1200, 680)
        ctx.globalAlpha = 0.21
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = i % 3 ? '#301723' : '#d38876'
          ctx.fillRect((13 * i) % 1200, (55 * i) % 680, 0.6 + 2 * (i % 8), 29 + (i % 31))
        }
      }),
    }),
  )
  front.position.set(0, 1.43, -0.005)
  const sign = new T.Group()
  sign.position.set(0, 1.42, 0.013)
  const ink = flat(0x18151c)
  for (const [ry, rw, rh] of [
    [0.3, 0.29, 0.36],
    [-0.1, 0.4, 0.59],
  ]) {
    const mark = new T.Mesh(new T.SphereGeometry(1, 40, 18), ink)
    mark.position.y = ry
    mark.scale.set(rw, rh, 0.042)
    sign.add(mark)
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const y = 0.27 - i * 0.188
      const branch = new T.CatmullRomCurve3([
        new T.Vector3(side * 0.24, y, 0),
        new T.Vector3(side * (0.56 + i * 0.08), y + 0.19, 0),
        new T.Vector3(side * (0.94 + i * 0.07), y + 0.1 - i * 0.08, 0),
        new T.Vector3(side * (1.24 + i * 0.042), y + 0.24 - i * 0.16, 0),
      ])
      sign.add(new T.Mesh(new T.TubeGeometry(branch, 25, 0.02 - i * 0.002, 7, false), ink))
    }
  const skull = makeSkullSpider()
  root.add(front, sign, skull)
  return {
    root,
    move(shot, t) {
      skull.visible = shot.visualReference === '357-spider'
      front.visible = sign.visible = !skull.visible
      const scale = 0.94 + 0.09 * ease(t, 0, 0.74)
      sign.scale.setScalar(scale)
      skull.scale.setScalar(scale)
    },
  }
}
