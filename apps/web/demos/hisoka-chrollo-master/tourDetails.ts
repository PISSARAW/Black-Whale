import * as T from 'three'
import { makeFilmFigure } from './filmCast'
import { makeProp, placeProp } from './props'
import { flat, makeSet } from './set'
import { box, stage, type Build } from './tourArchitecture'
import { visitor } from './tourGallery'
import type { Point, PropKind, Role } from './types'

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
  performer(set, 'referee', { at: [-.77, .15, -.54], turn: .21, down: true })
  const powder = item(set, 'dust', [-.03, .015, .78])
  set.move.push(t => {
    placeProp(powder, [], .45 + t * .55)
    powder.object.scale.set(.35, .06, .30)
  })
}

function stamp(set: Build) {
  performer(set, 'referee', { at: [.74,.16,-1.29], turn: -.2, down: true })
  performer(set, 'chrollo', { at: [-.56,0,-.72], turn: -.52 }).rig.arms[1].rotation.x = -.76
  const seal = item(set, 'stamp', [-.25,.71,-.73])
  seal.object.rotation.y = .14
  set.move.push(t => { seal.object.rotation.y = .14 + t * .55 })
}

function pageSpread(set: Build) {
  const prop = stage()
  const left = box(prop, [.193,.024,.267], [-.092,0,0], 0x282731)
  const right = box(prop, [.193,.024,.267], [.092,0,0], 0x282731)
  left.rotation.z = -.17
  right.rotation.z = .17
  for (const side of [-1,1]) {
    const page = box(prop, [.166,.008,.239], [side*.091,.020,0], 0xd1c8b7)
    page.rotation.z = side * .17
    for (let line = 0; line < 8; line++) box(prop, [.112,.002,.002], [side*.092,.027,-.078 + line*.019], 0x776c81)
  }
  box(prop, [.028,.006,.17], [.062,.036,.103], 0xb39755)
  prop.root.rotation.set(.28,.22,.06)
  prop.root.position.set(.02,1.09,.12)
  set.root.add(prop.root)
  set.move.push(t => { prop.root.rotation.y = .22 + t * .11 })
}

function book(set: Build) {
  const reader = performer(set, 'chrollo', { at: [-.17, 0, -.35], turn: .12 })
  reader.rig.arms[1].rotation.x = -.94
  reader.rig.arms[1].rotation.z = .40
  reader.rig.arms[0].rotation.x = -.84
  reader.rig.arms[0].rotation.z = -.20
  pageSpread(set)
}

function mark(set: Build) {
  const target = performer(set, 'referee', { at: [.08,.17,-.18], turn: -.14, down: true })
  const seal = item(set, 'sun', [.07,.22,-.72])
  seal.object.rotation.set(-Math.PI / 2, .12, 0)
  target.rig.arms[0].rotation.z = -.29
}

function duplicates(set: Build) {
  for (let i = 0; i < 3; i++) {
    const x = -.33 + i * .56
    const y = i * .19
    box(set, [1.12,.24 + y,.45], [x,-.12 + y / 2,-.29 - i * .49], 0x535357)
    const witness = visitor(set, { at: [x,y,-.22-i*.48], turn: .32, variant: 2 })
    witness.rig.arms[0].rotation.z = -.12
  }
}

function attachmentLine(set: Build) {
  performer(set, 'hisoka', { at: [-1.07, 0, .96], turn: .8 })
  for (let i = 0; i < 4; i++) {
    const copy = visitor(set, { at: [.18 + i * .52, 0, -.49 - i * .17], turn: 2.65, variant: i })
    const tip: Point = [.18 + i * .52, .95, -.32 - i * .17]
    const line = makeProp({ kind: 'gum', at: [-.93,.03,.83], tip })
    placeProp(line, [], 0)
    set.root.add(line.object)
    set.move.push(t => { copy.rig.torso.rotation.x = .033 * Math.sin(t * 3.4 + i) })
  }
}

function antenna(set: Build) {
  const figure = visitor(set, { at: [-.15,.16,-.14], turn: 2.86, variant: 3 })
  figure.root.rotation.x = -Math.PI / 2
  const pin = item(set, 'antenna', [.18,.24,-.77])
  pin.object.rotation.set(-.16,.56,-.34)
  pin.object.scale.setScalar(.58)
}

function keptHead(set: Build) {
  const head = item(set, 'head', [.21,.125,-.24])
  head.object.rotation.set(-.55,.24,-.38)
  const mark = item(set, 'moon', [.207,.21,-.15])
  mark.object.scale.setScalar(.61)
  const shade = new T.Mesh(new T.CircleGeometry(.23, 28), flat(0x646365, .4))
  shade.rotation.x = -Math.PI / 2
  shade.position.set(.22,.019,-.21)
  set.root.add(shade)
}

const detail: Record<number, (set: Build) => void> = {
  19: arenaDust, 24: stamp, 34: book, 38: mark, 46: duplicates,
  73: attachmentLine, 80: antenna, 81: keptHead,
}

export function tourDetail(set: Build, id: number) {
  set.root.add(makeSet(id < 22 ? 351 : id < 39 ? 352 : id < 63 ? 353 : 354).root)
  detail[id](set)
}
