import { directEnding } from './v3-direction-directEnding.js'
import { directCast } from './v3-direction-directCast.js'
import { directShots } from './v3-direction-directShots.js'
import { room521 } from './ajouts-v521.js'
import { buildForest } from './foret-v520.js'
import { buildMarket } from './marche-v517.js'
import { buildRide } from './route-v516.js'
import { hideout, family, exam } from './lukso.ts'
import { elder } from './returnCast.ts'
import { nanchaRetake } from './sequences.ts'
import { place } from '/places.ts'
import { castGroup } from '/crowd.ts'
import { actor } from '/cast.ts'
import { bindSpine } from '/spine.ts'
import { speak } from '/articulation.ts'
import { bend, terrain } from '/terrain.ts'
import { reach, pos } from '/returnCast.ts'
const bank =
  'bank bet leaves pick tease current listen eddy win rest question answer crack turn approach'.split(
    ' ',
  )
const { sin, cos, PI } = Math
const clamp = (x) => Math.min(1, Math.max(0, x))
function ease(t, a, b) {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const beat = (u, c, w) => Math.exp(-(((u - c) / w) ** 2))
function stride(...[o, t, pace, effort]) {
  const phase = t * pace * PI * 2
  for (const side of ['left', 'right']) {
    const a = phase + (side === 'left' ? 0 : PI),
      lift = Math.max(0, sin(a)),
      swing = 0.48 * cos(a)
    const set = (name, x) => (o.getObjectByName(name + '-' + side).rotation.x = x)
    set('hip', (-swing - 0.34 * lift) * effort)
    set('knee', 0.04 + 0.76 * lift * effort)
    set('foot', (swing - 0.4 * lift) * effort)
    set('shoulder', -0.07 + swing * 0.83 * effort)
    set('elbow', -0.22 - 0.37 * effort)
  }
}
export function director({ T, world, cam, scene, sun, record, flash, current }) {
  const { ref: id, base, n, caption: _caption } = record,
    secs = n / 24
  const v = (...q) => new T.Vector3(...q)
  const lens = (eye, at, fov) => {
    cam.position.copy(eye)
    current.at.copy(at)
    cam.near = 0.025
    cam.fov = fov
  }
  if (record.retour === 'retour' && record.start < 68 * 24) {
    for (const o of [...world.children]) if (!o.isLight && !o.isCamera) world.remove(o)
    const t = record.start / 24
    record.backdrop = t < 15 ? 139 : t < 20 ? 112 : t < 25 ? 81 : t < 30 ? 49 : 8
    buildMarket(T, world, scene, sun, record)
    return { custom: true }
  }
  if (record.retour === 'marche') {
    for (const o of [...world.children]) if (!o.isLight && !o.isCamera) world.remove(o)
    buildMarket(T, world, scene, sun, record)
    return { custom: true }
  }
  if (['livre', 'memoire'].includes(record.restore)) {
    for (const o of [...world.children]) if (!o.isLight && !o.isCamera) world.remove(o)
    room521(T, world, record, sun)
    return { custom: true }
  }
  if (record.retour === 'foret') {
    for (const o of [...world.children]) if (!o.isLight && !o.isCamera) world.remove(o)
    buildForest(T, world, scene, sun, record)
    return { custom: true }
  }
  if (record.retour === 'route') {
    for (const o of [...world.children]) if (!o.isLight && !o.isCamera) world.remove(o)
    buildRide(T, world, scene, sun, record)
    return { custom: true }
  }
  if (record.retour === 'aube') {
    for (const o of [...world.children]) if (!o.isLight && !o.isCamera) world.remove(o)
    const t = record.start / 24
    if (t < 80) {
      place(world, 0, true)
      for (const o of world.children) {
        if (o.userData.role === 'candidat-clair') o.position.set(0.98, 0, -1.65)
        if (o.userData.role === 'candidat-brun') o.position.set(3.78, 0, -1.64)
        if (o.userData.role === 'examinateur') o.position.set(3.69, 0, -3.58)
      }
    } else if (t < 115) {
      terrain(world, false)
      actor(world, 0, 0, 0)
      actor(world, 1, 1, 0)
    } else {
      place(world, 1, true)
      for (const o of [...world.children]) if (o.userData.role === 'sheila') world.remove(o)
    }
    sun.color.setHex(t < 80 ? 0xffdda6 : 0xffe6c6)
    return { custom: true }
  }
  if (record.retour === 'grotte') {
    for (const child of [...world.children])
      if (!child.isLight && !child.isCamera) world.remove(child)
    const t = record.start / 24
    if (t < 120 || (t >= 145 && t < 155) || t >= 411) {
      place(world, t < 120 ? 1 : 0)
      for (const o of [...world.children]) if (o.userData.role) world.remove(o)
    } else hideout(world, false, true)
    if (t < 145 || (t >= 155 && t < 370)) actor(world, 2, 0, 0, 0)
    if (t >= 15) {
      actor(world, 0, 0, 0, 0)
      actor(world, 1, 1, 0, 0)
    }
    return { custom: true }
  }
  if (record.retour === 'examen') {
    for (const child of [...world.children])
      if (!child.isLight && !child.isCamera) world.remove(child)
    const t = record.start / 24
    if (t < 67 || (t >= 78 && t < 98)) family(world, true)
    else if (t < 117) {
      place(world, 0)
      for (const o of [...world.children]) if (o.userData.role) world.remove(o)
      actor(world, 0, 0, 1, 0)
      actor(world, 1, 1, 1, 0)
      castGroup(world, 0, [
        [4, -2.36, 2.4, 1.35],
        [5, -1.69, 2.53, -1.4],
        [8, 2.38, 0.22, -1.35],
      ])
    } else if (t < 222) {
      exam(world, true)
      elder(world, -0.63, -2.37, 0.46)
      const sheet = world.getObjectByName('Feuille')
      if (sheet) sheet.parent.visible = false
    } else place(world, 2)
    return { custom: true }
  }
  if (record.retour === 'magasin') {
    for (const child of [...world.children])
      if (!child.isLight && !child.isCamera) world.remove(child)
    nanchaRetake(world)
    return { custom: true }
  }
  if (window.repair) {
    const keep = (roles) =>
      world.traverse((o) => {
        if (roles.includes(o.userData.role)) o.visible = true
      })
    if (record.retour === 'elder') keep(['lukso-elder', 'pairo', 'kurapika'])
    if (record.fight != null || ['P42.05', 'P42.06', 'P44.01', 'P45.02', 'P46.01'].includes(id))
      keep(['bretelles', 'fourrure', 'meneur'])
    if (['P18.02', 'P18.03', 'P18.06'].includes(id)) keep(['lukso-elder'])
    if (['P58.02', 'P58.03'].includes(id)) keep(['pere', 'mere', 'pairo', 'kurapika'])
    if (id === 'P23.06') {
      castGroup(world, 0, [
        [0, -1.14, -1.96, 0.4, 0.08],
        [1, 2.2, -1.52, -1.3, 0.08],
        [2, 2.27, -0.55, -1.51, 0.08],
        [3, 2.22, 0.47, -1.85, 0.08],
        [6, -2.2, -0.77, 1.24, 0.08],
        [11, -2.09, 0.14, 1.5, 0.08],
      ])
      actor(world, 4, -1.51, 1.17, 2.56, 0.08)
      actor(world, 5, -0.88, 1.63, 2.86, 0.08)
    }
  }
  if (record.retour === 'depart') return { custom: true }
  const players = []
  world.traverseVisible((o) => {
    if (o.userData.role) players.push(o)
  })
  if (flash || base === 'P63.03-A') return {}
  if (window.v32) {
    const revised = continuity({ T, id, secs, players, world, lens, v })
    if (revised) return revised
  }
  const quiet = id === 'empty'
  if (['dawn', 'square', 'race', 'marketTalk', 'door'].includes(id))
    for (const o of players)
      if (['kurapika', 'pairo'].includes(o.userData.role)) o.removeFromParent()
  if (quiet) for (const o of players) o.removeFromParent()
  const dust = []
  if (
    bank.includes(id) ||
    ['dawn', 'square', 'race', 'empty', 'woods', 'returnBank'].includes(id)
  ) {
    const points = new T.BufferGeometry(),
      pts = []
    for (let j = 0; j < 175; j++)
      pts.push(9 * sin(j * 734.3), 2.6 + 2.55 * cos(j * 316), 9 * cos(j * 617.23))
    points.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    const pollen = new T.Points(
      points,
      new T.PointsMaterial({
        color: 0xffe6ab,
        size: 0.015,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      }),
    )
    world.add(pollen)
    dust.push(pollen)
    sun.color.setHex(quiet ? 0xb7c9d2 : 0xffdfae)
    if (quiet) {
      sun.intensity = 0.42
      if (scene.fog) scene.fog.color.setHex(0x899498)
    }
  }
  const float = (t) =>
    dust.forEach((g) => {
      g.position.set(0.13 * t, 0.15 * sin(t * 0.71), 0.14 * cos(t))
    })
  const directShotsResult = directShots({
    id,
    players,
    actor,
    world,
    bindSpine,
    secs,
    sin,
    cos,
    beat,
    stride,
    float,
    lens,
    v,
    bank,
    T,
    PI,
    speak,
    record,
    ease,
    bend,
    clamp,
  })
  if (directShotsResult) return directShotsResult.value
  const phase2Result = directCast({
    players,
    base,
    T,
    world,
    id,
    secs,
    float,
    beat,
    cos,
    sin,
    ease,
    v,
    reach,
    pos,
    lens,
    cam,
    current,
  })
  if (phase2Result) return phase2Result.value
}

function continuity({ T, id, secs, players, world, lens, v }) {
  const who = (role) => players.find((o) => o.userData.role === role)
  const head = (o) => o.getObjectByName('manga-face').parent
  const bind = (arr) =>
    bindSpine({
      traverseVisible(f) {
        arr.forEach(f)
      },
    })
  if (['P09.01', 'P09.03'].includes(id)) {
    const intro = id === 'P09.01'
    function voice(o, code, cues) {
      if (window.dubbed) return () => {}
      const h = head(o)
      const mouth =
        h.children.find((n) => n.name.startsWith('Expression ·')) || h.getObjectByName('face-mouth')
      const tracks = cues.map(([index, num]) => {
        const update = speak(h, mouth, 'P90.0' + num, code, secs / 3, true, false, false)
        return { index, update, pivot: h.children.at(-1) }
      })
      return (u) => {
        const line = Math.min(2, Math.floor(u * 3))
        const track = tracks.find((t) => t.index === line) || tracks[0]
        for (const c of h.children)
          if (c.name === 'Articulation Tour') c.visible = c === track.pivot
        track.update(line === track.index ? 3 * u - line : 0, u * secs, 0.3)
      }
    }
    const speakK = voice(
      who('kurapika'),
      'K',
      intro
        ? [[1, 1]]
        : [
            [0, 2],
            [2, 3],
          ],
    )
    const speakS =
      intro &&
      voice(who('sheila'), 'S', [
        [0, 4],
        [2, 5],
      ])
    return {
      lens(u) {
        speakK(u)
        if (speakS) speakS(u)
        if (!intro) {
          const focus = head(who('kurapika')).getWorldPosition(v())
          const center = head(who('pairo'))
            .getWorldPosition(v())
            .lerp(focus, 0.5 + 0.5 * ease(u, 0.46, 0.7))
          center.y -= 0.088
          const eye = focus.clone().sub(head(who('pairo')).getWorldPosition(v()))
          eye.set(-eye.z, 0, eye.x).normalize().multiplyScalar(1.72)
          lens(
            center
              .clone()
              .add(eye)
              .add(v(0, -0.12, 0)),
            center,
            32 - 13 * ease(u, 0.46, 0.7),
          )
        }
      },
    }
  }
  if (id === 'P09.07' || id === 'P13.02' || id === 'P16.08' || id === 'P02.06') {
    players.forEach((o) => (o.visible = false))
    if (id === 'P09.07') {
      const bottle = world.getObjectByName('Gourde de Sheila')
      if (bottle) bottle.visible = false
      return {
        custom: true,
        lens(u) {
          lens(v(-1.6 - u, 2.4 - 0.8 * u, 1.8 - u), v(-4.83, 1, -5.7), 39)
        },
      }
    }
    if (id === 'P13.02')
      return {
        custom: true,
        lens(u) {
          const t = ease(u, 0, 1)
          lens(v(-2.2 + t, 3.8 + 2 * t, 5), v(0, 2.7 + 6 * t, -4), 46)
        },
      }
    const k = actor(world, 0, 0, 0),
      solve = bind([k]),
      arrive = id === 'P02.06'
    const floor = k.position.y
    return {
      custom: true,
      act(u) {
        const f = 1 - ease(u, 0.67, 0.91)
        const d =
          6.2 *
          (u < 0.67
            ? u
            : 0.67 + 0.24 * ((x) => x - x ** 3 + 0.5 * x ** 4)(clamp((u - 0.67) / 0.24)))
        k.position.set(
          0.13 * sin(d),
          floor + 0.023 * f * sin(d * 6.28) ** 2,
          arrive ? 4.22 - d : -0.54 + d,
        )
        k.rotation.y = arrive ? PI : 0
        stride(k, d, 1, f * (arrive ? 0.85 : 0.58))
        head(k).rotation.set(-0.18 * ease(u, 0.69, 0.98), 0.17 * sin(u * 5), 0)
        k.getObjectByName('torso').rotation.x = 0.1 * f
        solve()
      },
      lens(u) {
        const z = k.position.z
        if (arrive) lens(v(-1.18, 1.42, z + 3.18 - 0.54 * u), v(0, 1.14, z - 0.64), 37)
        else lens(v(1.82 - u, 1.09, z + 3.15), v(0.05, 1.05, z), 34 - 6 * u)
      },
    }
  }

  if (id === 'P10.02') {
    const scenery = new T.Group()
    place(scenery, 1)
    scenery.children.filter((o) => o.userData.role).forEach((o) => o.removeFromParent())
    for (const o of world.children)
      if (!o.userData.role && o.name !== 'Gourde de Sheila' && !o.isLight) o.visible = false
    scenery.rotation.y = PI - 0.57
    scenery.position.copy(v(4.61, 0, 3.37).applyQuaternion(scenery.quaternion)).add(v(0, 0, -0.4))
    world.add(scenery)
    return {}
  }
  const phase3Result = directEnding({ id, who, ease, head, v, lens, bind, beat, sin, cos, stride })
  if (phase3Result) return phase3Result.value
}
