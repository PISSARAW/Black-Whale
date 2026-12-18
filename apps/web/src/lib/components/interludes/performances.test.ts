import { Vector3, Mesh, MeshBasicMaterial, OrthographicCamera, Scene } from 'three'
import { describe, expect, it } from 'vitest'
import { createPerformance } from './performances'

function stage(id: string) {
  const scene = new Scene()
  const camera = new OrthographicCamera()
  const animate = createPerformance(scene, id)
  const seek = (time: number) => animate(time, camera)
  seek(0)
  return { scene, seek }
}

describe('page interludes', () => {
  it('lights the actual pupils and returns to the initial colour', () => {
    const { scene, seek } = stage('kurapika')
    const eye = scene.getObjectByName('eye-pupil') as Mesh
    const color = (eye.material as MeshBasicMaterial).color
    const initial = color.getHex()
    seek(1)
    expect(color.getHex()).toBe(0xff0022)
    seek(2.4)
    expect(color.getHex()).toBe(initial)
  })

  it.each(['hisoka', 'bonolenov-ndongo'])('reveals the second model across %s', (id) => {
    const { scene, seek } = stage(id)
    const [before, after] = scene.children
    expect([before.visible, after.visible]).toEqual([true, false])
    seek(0.5)
    expect([before.visible, after.visible]).toEqual([true, true])
    seek(1)
    expect([before.visible, after.visible]).toEqual([false, true])
  })

  it('reveals Illumi and restores the disguise on the next loop', () => {
    const { scene, seek } = stage('illumi')
    const [face, disguise] = scene.children
    expect(disguise.visible).toBe(true)
    seek(1)
    expect([face.visible, disguise.visible]).toEqual([true, false])
    seek(2.4)
    expect([face.visible, disguise.visible]).toEqual([false, true])
  })

  it('closes Woble’s eyes with each sob', () => {
    const { scene, seek } = stage('prince-woble')
    const eye = scene.getObjectByName('face-eye-left')!
    seek(0.4)
    expect(eye.scale.y).toBeLessThan(0.1)
    seek(0.8)
    expect(eye.scale.y).toBe(1)
  })
})

describe('second interlude series', () => {
  it.each([
    ['melody', 'signature-flute'],
    ['prince-kacho', 'face-eye-left'],
    ['without-you', 'hand-left'],
    ['feitan-portor', 'hand-left'],
    ['shizuku-murasaki', 'open-mouth'],
  ])('moves %s and resets its pose at the loop boundary', (id, part) => {
    const { scene, seek } = stage(id)
    const node = scene.getObjectByName(part)!
    const matrix = () => {
      node.updateWorldMatrix(true, false)
      return node.matrixWorld.toArray()
    }
    const start = matrix()
    seek(0.52)
    expect(matrix()).not.toEqual(start)
    seek(2.4)
    expect(matrix()).toEqual(start)
  })
})

it('keeps the flute against Melody’s lower lip through the full phrase', () => {
  const { scene, seek } = stage('melody')
  const lip = scene.getObjectByName('melody-mouth')!
  const ring = scene.getObjectByName('signature-flute-embouchure')!
  for (let i = 0; i <= 72; i++) {
    seek(i / 30)
    const mouth = lip.localToWorld(new Vector3(0, -0.018, 0))
    const contact = ring.localToWorld(new Vector3(0.0132, -0.0176, 0))
    expect(mouth.distanceTo(contact)).toBeLessThan(0.0001)
  }
})

describe('Hatsu interludes', () => {
  it.each([
    ['chrollo-lucilfer', 'leaf-4'],
    ['franklin-bordeau', 'finger-barrels-0'],
    ['kalluto-zoldyck', 'paper-fan'],
    ['hanzo', 'hanzo-projection'],
    ['mizaistom-nana', 'cross-game-restraint'],
    ['biscuit-krueger', 'biscuit-burst'],
    ['prince-halkenburg', 'grimmel-shaft'],
    ['prince-fugetsu', 'magical-worm-door-leaf'],
    ['hinrigh-biganduffno', 'pigeon-wing-1'],
    ['basho', 'haiku'],
    ['gel', 'gel-snake-head'],
    ['zakuro-custard', 'scout'],
    ['prince-zhanglei', 'guardian-coin'],
    ['prince-benjamin', 'baton-star'],
    ['morena-prudo', 'contagion-node'],
    ['saiyu', 'extensible-staff'],
    ['theta', 'aura-shot'],
    ['rihan', 'maw-cavity'],
    ['luini', 'transit'],
    ['padaille', 'padaille-drill-right-hand'],
    ['prince-tyson', 'eyewog-limbs'],
    ['beyond-netero', 'curse-mark'],
    ['cluck', 'bird-wing-1'],
    ['musse', 'watcher'],
    ['sayird', 'little-eye'],
    ['longhi', 'moonlight-act'],
    ['prince-momoze', 'mouse-head'],
    ['prince-luzurus', 'segments'],
    ['prince-salesale', 'mouths'],
    ['lynch-fullbokko', 'soul-voice'],
    ['furykov', 'combo-master'],
    ['prince-tubeppa', 'synthesis'],
    ['yokotani', 'lsdf-numbered-guard-formation'],
    ['terebellum', 'damage-transfer'],
    ['voconte', 'door-frame'],
    ['kurton', 'kurton-car'],
    ['prince-marayam', 'jaws'],
    ['nobunaga-hazama', 'iai'],
    ['queen-oito', 'spy-eye'],
    ['dogman', 'scent'],
    ['shikaku', 'culdcept'],
    ['vincent', 'air-blow'],
    ['tokarine', 'relay-crate'],
    ['nasubi-hui-guo-rou', 'elongated-human-mask'],
    ['babimyna', 'en-sweep'],
    ['borksen', 'answer-card'],
    ['izunavi', 'eyewog-limbs'],
    ['balsamilco-might', 'grimmel-shaft'],
    ['sarahell', 'curse-thread'],
    ['coventoba', 'guardian-coin'],
    ['belerainte', 'barrier-contact'],
    ['salkov', 'stopwatch-hand'],
    ['cheadle-yorkshire', 'pulse-trace'],
    ['kanzai', 'cell-lock'],
    ['kaiser', 'steady-beat'],
    ['danjin', 'dolphin-body'],
    ['myuhan', 'tsuchibokko-eye-1'],
    ['keni-wang', 'warehouse-rift'],
    ['hanal', 'truth-echo'],
    ['botobai-gigante', 'gavel'],
    ['keeney', 'escape-helm'],
    ['unma-hui-guo-rou', 'elongated-beetle-head'],
    ['duazul-hui-guo-rou', 'camilla-eye-canopy'],
    ['tang-zhao-li-hui-guo-rou', 'royal-wheel'],
    ['katrono-hui-guo-rou', 'heart-shaped-guardian'],
    ['swinko-swinko-hui-guo-rou', 'mouths'],
    ['seiko-hui-guo-rou', 'magical-worm-door-leaf'],
    ['sevanti-hui-guo-rou', 'jaws'],
    ['shimanu', 'handset-body'],
    ['misha-hao', 'undertaker-shroud'],
    ['ginta', 'paper-watcher'],
    ['saccho-kobayakawa', 'guard-rotation'],
    ['sanbica-norton', 'microscope'],
    ['onior-longbao', 'guardian-coin'],
    ['brocco-li', 'segments'],
    ['otocin', 'missing-contact'],
    ['tsudonke', 'autograph-board'],
    ['loberry', 'masked-puppet'],
    ['barrigen', 'tsuchibokko-eye-1'],
    ['shedule', 'pinion'],
    ['tenftory', 'guardian-coin'],
    ['maor', 'tubeppa-tail'],
    ['vergei', 'sealed-room'],
    ['gelato', 'level-up'],
    ['kakin-announcer', 'centenary'],
    ['phinks-magcub', 'ripper-cyclotron'],
    ['prince-camilla', 'cat-head'],
    ['bill', 'leaf-0'],
    ['rising-sun', 'rising-sun'],
    ['prince-tserriednich', 'parallel-future'],
    ['machi-komacine', 'hand-left'],
    ['leorio-paradinight', 'fist'],
  ])('animates %s and restores the initial pose', (slug, name) => {
    const { scene, seek } = stage(slug)
    const target = scene.getObjectByName(name)!
    function sample(t: number) {
      seek(t)
      target.updateWorldMatrix(true, false)
      return target.matrixWorld.toArray()
    }
    const start = sample(0)
    const active = sample(1)
    expect(active.every(Number.isFinite)).toBe(true)
    expect(active).not.toEqual(start)
    expect(sample(2.4)).toEqual(start)
  })
})

it('only ignites Rising Sun inside Pain Packer and keeps the sword scene separate', () => {
  const { scene, seek } = stage('rising-sun')
  const sun = scene.getObjectByName('rising-sun')!
  const armour = scene.getObjectByName('pain-packer')!
  expect(sun.visible).toBe(false)
  seek(1)
  expect(sun.visible).toBe(true)
  expect(armour.getObjectByName('pain-packer-dentate-grille')?.visible).toBe(true)
  expect(armour.getObjectByName('pain-packer-burgundy-glove')?.visible).toBe(true)
  armour.visible = false
  seek(1.2)
  expect(sun.visible).toBe(false)
  expect(stage('feitan-portor').scene.getObjectByName('rising-sun')).toBeUndefined()
})

it('opens one illustrated cover and leaves two distinct Skill Hunter pages visible', () => {
  const { scene, seek } = stage('chrollo-lucilfer')
  expect(scene.getObjectByName('chrollo-white-headband')?.visible).toBe(false)
  expect(scene.getObjectByName('forehead-tattoo')?.visible).toBe(true)
  expect(scene.getObjectsByProperty('name', 'skill-hunter-cover')).toHaveLength(1)
  seek(1.75)
  const left = scene.getObjectByName('leaf-7')!
  const right = scene.getObjectByName('leaf-8')!
  expect(left.rotation.y).toBeLessThan(-2.8)
  expect(right.rotation.y).toBeGreaterThan(-0.1)
  expect((left.children[2] as Mesh).material).not.toBe((right.children[1] as Mesh).material)
  expect(scene.getObjectByName('double-face')?.visible).toBe(true)
})

it('keeps the top of the mouse mouth fixed beneath its teeth as it asks twice', () => {
  const { scene, seek } = stage('prince-momoze')
  const mouth = scene.getObjectByName('rectangular-mouth')! as Mesh
  mouth.geometry.computeBoundingBox()
  const top = mouth.geometry.boundingBox!.max.y
  function edge(t: number) {
    seek(t)
    return mouth.position.y + top * mouth.scale.y
  }
  const start = edge(0)
  expect(edge(0.69)).toBeCloseTo(start, 5)
  expect(edge(1.36)).toBeCloseTo(start, 5)
})

it('keeps the guardian pupils within the eyes throughout the blink', () => {
  const { scene, seek } = stage('nasubi-hui-guo-rou')
  const pupil = scene.getObjectByName('round-eye-pupil-1')!
  const white = scene.getObjectByName('round-eye-white-1')!
  seek(1)
  const height = pupil.scale.y
  expect(height).toBeLessThan(white.scale.y)
  seek(1.395)
  expect(pupil.scale.y).toBeLessThan(height * 0.15)
  seek(1.6)
  expect(pupil.scale.y).toBeCloseTo(height)
})

it('centres the inspection lens over Zhang Lei’s coin', () => {
  const { scene, seek } = stage('coventoba')
  seek(1.48)
  const coin = scene.getObjectByName('guardian-coin')!
  const lens = scene.getObjectByName('inspection-lens')!
  expect(lens.position.x).toBeCloseTo(coin.position.x)
  expect(lens.position.y).toBeCloseTo(coin.position.y)
  expect(lens.position.z).toBeGreaterThan(coin.position.z)
})

it('lands Botobai’s gavel on the block at the impact cue', () => {
  const { scene, seek } = stage('botobai-gigante')
  seek(0.91)
  const face = scene.getObjectByName('gavel-head')!.localToWorld(new Vector3(0, 0.093, 0))
  const top = scene.getObjectByName('sounding-block')!.localToWorld(new Vector3(0, 0.0315, 0))
  expect(face.y).toBeCloseTo(top.y, 5)
  expect(Math.abs(face.x - top.x)).toBeLessThan(0.05)
})

it('keeps Shimanu’s receiver against her ear after pickup', () => {
  const { scene, seek } = stage('shimanu')
  const phone = scene.getObjectByName('royal-line')!
  const ear = scene.getObjectByName('shimanu-ear')!
  for (const time of [1.46, 1.63, 1.84]) {
    seek(time)
    expect(
      phone.localToWorld(new Vector3(0, 0.086, 0)).distanceTo(ear.getWorldPosition(new Vector3())),
    ).toBeLessThan(0.0001)
  }
})

it('keeps Sanbica aligned with the eyepiece while focusing', () => {
  const { scene, seek } = stage('sanbica-norton')
  const eyepiece = scene.getObjectByName('scope-eyepiece')!
  const eye = scene.getObjectByName('face-eye-left')!
  for (const time of [0.84, 1.21, 1.73]) {
    seek(time)
    const target = eye.getWorldPosition(new Vector3())
    target.z += 0.028
    expect(eyepiece.getWorldPosition(new Vector3()).distanceTo(target)).toBeLessThan(0.0001)
  }
})

it('keeps the coin on a level pan as the balance rocks', () => {
  const { scene, seek } = stage('tenftory')
  const pan = scene.getObjectByName('coin-pan')!
  const coin = scene.getObjectByName('guardian-coin')!
  for (const time of [1.12, 1.3, 1.6, 1.8]) {
    seek(time)
    const top = pan.localToWorld(new Vector3(0, 0.016, 0))
    const edge = pan.localToWorld(new Vector3(0.075, 0.016, 0))
    expect(top.y).toBeCloseTo(edge.y, 5)
    expect(coin.position.y - 0.1 * coin.scale.y).toBeCloseTo(top.y, 5)
  }
})
