import * as T from 'three'
import { makeFilmFigure } from './filmCast'
import { makeProp, placeProp } from './props'
import { flat, makeSet } from '../../src/lib/scenery/arena/set'
import { box, stage, type Build } from './tourArchitecture'
import { visitor } from './tourGallery'
import type { Point, PropKind, Role } from '../../src/lib/scenery/arena/types'

function item(set: Build, kind: PropKind, at: Point) {
  const prop = makeProp({ kind, at })
  placeProp(prop, [], 0)
  set.root.add(prop.object)
  return prop
}

function performer(set: Build, role: Role, options: { at: Point; turn: number; down?: boolean }) {
  const model = makeFilmFigure(role, 1)
  model.root.position.set(...options.at)
  model.root.rotation.set(options.down ? -Math.PI / 2 : 0, options.turn, 0)
  set.root.add(model.root)
  return model
}

function arenaDust(set: Build) {
  performer(set, 'referee', { at: [-0.77, 0.15, -0.54], turn: 0.21, down: true })
  const powder = item(set, 'dust', [-0.03, 0.015, 0.78])
  set.move.push((t) => {
    placeProp(powder, [], 0.45 + t * 0.55)
    powder.object.scale.set(0.35, 0.06, 0.3)
  })
}

function stamp(set: Build) {
  performer(set, 'referee', { at: [0.74, 0.16, -1.29], turn: -0.2, down: true })
  performer(set, 'chrollo', { at: [-0.56, 0, -0.72], turn: -0.52 }).rig.arms[1].rotation.x = -0.76
  const seal = item(set, 'stamp', [-0.25, 0.71, -0.73])
  seal.object.rotation.y = 0.14
  set.move.push((t) => {
    seal.object.rotation.y = 0.14 + t * 0.55
  })
}

function pageSpread(set: Build) {
  const prop = stage()
  const left = box(prop, [0.193, 0.024, 0.267], { at: [-0.092, 0, 0], color: 0x282731 })
  const right = box(prop, [0.193, 0.024, 0.267], { at: [0.092, 0, 0], color: 0x282731 })
  left.rotation.z = -0.17
  right.rotation.z = 0.17
  for (const side of [-1, 1]) {
    const page = box(prop, [0.166, 0.008, 0.239], { at: [side * 0.091, 0.02, 0], color: 0xd1c8b7 })
    page.rotation.z = side * 0.17
    for (let line = 0; line < 8; line++)
      box(prop, [0.112, 0.002, 0.002], {
        at: [side * 0.092, 0.027, -0.078 + line * 0.019],
        color: 0x776c81,
      })
  }
  box(prop, [0.028, 0.006, 0.17], { at: [0.062, 0.036, 0.103], color: 0xb39755 })
  prop.root.rotation.set(0.28, 0.22, 0.06)
  prop.root.position.set(0.02, 1.09, 0.12)
  set.root.add(prop.root)
  set.move.push((t) => {
    prop.root.rotation.y = 0.22 + t * 0.11
  })
}

function book(set: Build) {
  const reader = performer(set, 'chrollo', { at: [-0.17, 0, -0.35], turn: 0.12 })
  reader.rig.arms[1].rotation.x = -0.94
  reader.rig.arms[1].rotation.z = 0.4
  reader.rig.arms[0].rotation.x = -0.84
  reader.rig.arms[0].rotation.z = -0.2
  pageSpread(set)
}

function mark(set: Build) {
  const target = performer(set, 'referee', { at: [0.08, 0.17, -0.18], turn: -0.14, down: true })
  const seal = item(set, 'sun', [0.07, 0.22, -0.72])
  seal.object.rotation.set(-Math.PI / 2, 0.12, 0)
  target.rig.arms[0].rotation.z = -0.29
}

function duplicates(set: Build) {
  for (let i = 0; i < 3; i++) {
    const x = -0.33 + i * 0.56
    const y = i * 0.19
    box(set, [1.12, 0.24 + y, 0.45], { at: [x, -0.12 + y / 2, -0.29 - i * 0.49], color: 0x535357 })
    const witness = visitor(set, { at: [x, y, -0.22 - i * 0.48], turn: 0.32, variant: 2 })
    witness.rig.arms[0].rotation.z = -0.12
  }
}

function attachmentLine(set: Build) {
  performer(set, 'hisoka', { at: [-1.07, 0, 0.96], turn: 0.8 })
  for (let i = 0; i < 4; i++) {
    const copy = visitor(set, {
      at: [0.18 + i * 0.52, 0, -0.49 - i * 0.17],
      turn: 2.65,
      variant: i,
    })
    const tip: Point = [0.18 + i * 0.52, 0.95, -0.32 - i * 0.17]
    const line = makeProp({ kind: 'gum', at: [-0.93, 0.03, 0.83], tip })
    placeProp(line, [], 0)
    set.root.add(line.object)
    set.move.push((t) => {
      copy.rig.torso.rotation.x = 0.033 * Math.sin(t * 3.4 + i)
    })
  }
}

function antenna(set: Build) {
  const figure = visitor(set, { at: [-0.15, 0.16, -0.14], turn: 2.86, variant: 3 })
  figure.root.rotation.x = -Math.PI / 2
  const pin = item(set, 'antenna', [0.18, 0.24, -0.77])
  pin.object.rotation.set(-0.16, 0.56, -0.34)
  pin.object.scale.setScalar(0.58)
}

function keptHead(set: Build) {
  const head = item(set, 'head', [0.21, 0.125, -0.24])
  head.object.rotation.set(-0.55, 0.24, -0.38)
  const mark = item(set, 'moon', [0.207, 0.21, -0.15])
  mark.object.scale.setScalar(0.61)
  const shade = new T.Mesh(new T.CircleGeometry(0.23, 28), flat(0x646365, 0.4))
  shade.rotation.x = -Math.PI / 2
  shade.position.set(0.22, 0.019, -0.21)
  set.root.add(shade)
}

const detail: Record<number, (set: Build) => void> = {
  19: arenaDust,
  24: stamp,
  34: book,
  38: mark,
  46: duplicates,
  73: attachmentLine,
  80: antenna,
  81: keptHead,
}

export function tourDetail(set: Build, id: number) {
  set.root.add(makeSet(id < 22 ? 351 : id < 39 ? 352 : id < 63 ? 353 : 354).root)
  detail[id](set)
}
