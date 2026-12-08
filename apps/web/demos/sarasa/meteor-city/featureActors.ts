import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { createExpressionFace } from '../../../src/lib/tour/expressions/faceRig'
import { buildFounder, buildSupporting, type CastModel } from './cast/castModel'
import { ensembleSupporting } from './cast/ensembleSupporting'
import { foundersKuroro } from './cast/foundersKuroro'
import { foundersMachi } from './cast/foundersMachi'
import { foundersUvo } from './cast/foundersUvo'
import { namedSupporting } from './cast/namedSupporting'
import { pacePaku } from './openingInvitationMotion'
import { addInvitationActor } from './openingInvitationStreet'
import { express, stillFeet } from './openingScreeningDay'

export type Vec = readonly [number, number, number]
export type Line = readonly [string, number, number, string]
export type Actor = ReturnType<typeof addInvitationActor>
export type Route = Parameters<typeof pacePaku>[2]['route']
export type Mark = readonly [string, number, number, number, Route?]
export const { clamp, lerp, smoothstep } = THREE.MathUtils

const names: Record<string, string> = {
  Kuroro: 'chrollo-lucilfer', Paku: 'pakunoda', Uvô: 'uvogin', Sharl: 'shalnark',
  Franklin: 'franklin-bordeau', Nobunaga: 'nobunaga-hazama', Salassa: 'sarasa',
  Sheera: 'sheila', Machi: 'machi-komacine', Phinks: 'phinks-magcub', Feitan: 'feitan-portor',
  Guardian: 'nurses-neighbor', AudienceChild: 'first-auditorium-volunteer',
  SecondSpectator: 'young-auditorium-spectator',
}
const founders = [...foundersKuroro, ...foundersUvo, ...foundersMachi]
const supporting = [...namedSupporting, ...ensembleSupporting]

export function actorAt(scene: THREE.Scene, mark: Mark) {
  const id = names[mark[0]]
  const child = founders.find((actor) => actor.id === id)
  const extra = supporting.find((actor) => actor.id === id)
    ?? ensembleSupporting.find((actor) => actor.id === 'older-auditorium-spectator')!
  return addInvitationActor(scene, child ? buildFounder(child, 'child') : buildSupporting(extra))
}

export function faceOn(cast: CastModel): Actor {
  return { cast, face: createExpressionFace({
    THREE, head: cast.rig.head, skin: cast.profile.skin,
    mouth: cast.rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  }) }
}

export function walk(a: [number, number, number], b: [number, number, number], cadence = .52): Route {
  const [start, x, z] = a
  const [end, targetX, targetZ] = b
  const yaw = Math.atan2(targetX - x, targetZ - z)
  return {
    keys: [[start, x, z, 0, 0], [end, targetX, targetZ, 0, 0]],
    contacts: Array.from({ length: Math.floor((end - start) / cadence) + 1 }, (_, step) => start + step * cadence),
    heading: [yaw, yaw], rush: [300, 301, 302, 303],
  }
}

function looking(actor: Actor, target: Actor) {
  const from = actor.cast.model.root
  const to = target.cast.model.root.position
  const bearing = Math.atan2(to.x - from.position.x, to.z - from.position.z) - from.rotation.y
  return clamp(Math.atan2(Math.sin(bearing), Math.cos(bearing)), -.57, .57)
}

export function playCast(actors: Actor[], marks: Mark[], options: {
  lines: readonly Line[]; t: number; mouth: readonly number[]; solemn: boolean;
}) {
  const { lines, t, mouth, solemn } = options
  const voices = [...new Set(lines.map(([role]) => role))]
  const focus = lines.find(([, start, end]) => t >= start - .4 && t <= end + .66)
  const target = focus ? actors[marks.findIndex(([who]) => who === focus[0])] : undefined
  actors.forEach((actor, index) => {
    const { cast } = actor
    const { model, rig } = cast
    const [name, x, z, yaw, route] = marks[index]
    const jaw = mouth[voices.indexOf(name)] ?? 0
    const reacting = target && target !== actor && focus
      ? smoothstep(t, focus[1] - .12 + .10 * index, focus[1] + .58 + .14 * index)
        * (1 - smoothstep(t, focus[2], focus[2] + .63))
      : 0
    const speaking = focus?.[0] === name ? smoothstep(jaw, .10, .60) : 0
    const walking = route && t >= route.keys[0][0] && t <= route.keys.at(-1)![0]
    if (walking && route) {
      pacePaku(cast, t, { route, glance: 0, relaxedWalk: true })
      const last = route.keys.at(-1)![0]
      model.root.rotation.y = lerp(model.root.rotation.y, yaw, smoothstep(t, last - .62, last))
    } else {
      const first = route?.keys[0]
      const before = first && t < first[0]
      model.root.position.set(before ? first[1] : x, 0, before ? first[2] : z)
      model.root.rotation.y = before ? route!.heading[0] : yaw
      model.animate(t + index * .43, 'idle')
      settleOn(model.root, model.joints.feet)
      stillFeet(cast, model.root.rotation.y)
    }
    const turn = target && reacting ? looking(actor, target) : 0
    const breath = Math.sin(t * (1.66 + .034 * index) + index * 1.29)
    rig.head.rotation.y += turn * reacting * .82
    rig.head.rotation.x += (solemn ? .14 : .035) + .022 * breath - .095 * speaking
    rig.torso.rotation.x += .018 * breath + (solemn ? .044 : .015)
    if (!walking) {
      rig.arms[0].rotation.x -= speaking * .12
      model.joints.elbows[0].rotation.x -= .16 * speaking
    }
    express(actor, t + index * .49, {
      jaw, eye: solemn ? .87 - .07 * breath : .92 + .11 * reacting,
      brow: solemn ? -.47 : -.14 + .19 * speaking,
      frown: solemn ? .36 : .05, smile: solemn ? 0 : .08 + .08 * reacting,
      gazeY: solemn ? -.25 : -.10, gaze: turn * .35,
    })
  })
}
