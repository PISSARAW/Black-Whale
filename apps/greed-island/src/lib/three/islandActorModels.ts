import * as THREE from 'three'
import { fieldCreatures, type CreatureId } from '../bestiary/creatures'
import { createCreatureModel } from '../bestiary/models'
import { createCreatureMotion } from '../bestiary/motion'
import type { WardrobeEdition } from '../expeditionWardrobe'
import type { FieldProp } from '../cards/effects/state'
import { townResident } from '../townResidents'
import { part } from './cardMesh'
import { inscription } from './cardStations'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import type { IslandActorPose } from './islandActors'
import { aiaiRivalLooks } from './aiaiPedestrianLooks'
import {
  antokibaArtisanLooks,
  antokibaResidentLooks,
  antokibaRivalLooks,
} from './antokibaPedestrianLooks'
import { banditRivalLooks } from './banditPedestrianLooks'
import { bunzenRivalLooks } from './bunzenPedestrianLooks'
import { lakeRivalLooks } from './lakePedestrianLooks'
import { limeiroRivalLooks } from './limeiroPedestrianLooks'
import {
  masadoraBinderLooks,
  masadoraResidentLooks,
  masadoraRivalLooks,
} from './masadoraPedestrianLooks'
import { portRivalLooks } from './portPedestrianLooks'
import { rockyCampRivalLooks } from './rockyCampPedestrianLooks'
import { soufrabiRivalLooks } from './soufrabiPedestrianLooks'
import { easeHeading } from './streetPerson'
import { fieldPedestrian } from './tourPedestrian'

const rivalLooks = {
  ...rockyCampRivalLooks,
  ...banditRivalLooks,
  ...portRivalLooks,
  ...limeiroRivalLooks,
  ...bunzenRivalLooks,
  ...aiaiRivalLooks,
  ...soufrabiRivalLooks,
  ...antokibaRivalLooks,
  ...masadoraRivalLooks,
  ...lakeRivalLooks,
}

function rivalModel(prop: FieldProp) {
  const colors: Record<string, number> = {
    lat: 0x947b63,
    mot: 0x51677b,
    gor: 0x676650,
    his: 0x87768c,
    nara: 0x805660,
    soren: 0x4d637d,
    tsz: 0x738a5b,
    barry: 0x8e6959,
    rod: 0x79618b,
    kess: 0x427977,
    mael: 0x71694b,
    alix: 0x496b66,
    noe: 0x4a697c,
    lise: 0x92674e,
    nils: 0x5e7184,
    iris: 0x795973,
    remi: 0x526554,
  }
  const id = prop.actor ?? ''
  const actor = fieldPedestrian(colors[id] ?? 0x9b7290, Math.abs(prop.key), rivalLooks[id])
  if (prop.display === 'tracked' || prop.display === 'watched')
    part(actor.root, new THREE.OctahedronGeometry(0.13), {
      color: 0x83dbc7,
      at: [0, 1.91, 0],
      glow: true,
    })
  inscription(actor.root, prop)
  return {
    mesh: actor.root,
    animate: actor.animate,
    setWardrobe: actor.setWardrobe,
  }
}

function scoutModel() {
  const root = createCreatureModel('wolfPack')
  const body = root.getObjectByName('body')!
  const [member, ...unused] = body.children
  member.position.set(0, 0, 0)
  member.rotation.y = 0
  member.name = 'wolf-scout'
  for (const other of unused) {
    body.remove(other)
    disposeMeshes(other)
  }
  return root
}

function residentModel(prop: FieldProp) {
  const resident = townResident(prop.id)
  const wardrobes =
    resident?.town === 'antokiba'
      ? [antokibaResidentLooks, antokibaArtisanLooks]
      : [masadoraResidentLooks, masadoraBinderLooks]
  const wardrobe = wardrobes[Number(Boolean(resident?.ward))]
  const look = wardrobe[(resident?.look ?? 0) % wardrobe.length]
  const actor = fieldPedestrian(0x9b7290, Math.abs(prop.key), avenueWardrobe(look, resident))
  return { mesh: actor.root, animate: actor.animate, setWardrobe: actor.setWardrobe }
}

const avenueCoats = {
  antokiba: [0x9b644a, 0x6a7449, 0x624f6e, 0x946756, 0x576b74],
  masadora: [0x576c8e, 0x8c5a79, 0x567c73, 0x857347, 0x6a5a86],
}

function avenueWardrobe(
  look: Parameters<typeof fieldPedestrian>[2],
  resident: ReturnType<typeof townResident>,
) {
  if (!look || !('profile' in look) || resident?.phase === undefined) return look
  const palette = avenueCoats[resident.town]
  return {
    ...look,
    profile: { ...look.profile, jacket: palette[Math.abs(resident.key) % palette.length] },
  }
}

function creatureModel(prop: FieldProp, kind: CreatureId) {
  const mesh = new THREE.Group()
  const body = kind === 'wolfPack' ? scoutModel() : createCreatureModel(kind)
  if (prop.source === 'rat-armure') {
    const hidden = body.getObjectByName('rat')
    if (hidden) hidden.visible = false
  }
  mesh.add(body)
  const motion = createCreatureMotion(body, kind)
  const cue = prop.id ? fieldCreatures[prop.id] : undefined
  const react = cue && kind !== 'wolfChief' ? motion.react(cue) : undefined
  let noticedAt: number | undefined
  return {
    mesh,
    setWardrobe: undefined,
    animate(pose: IslandActorPose, time: number) {
      noticedAt = pose.alert ? (noticedAt ?? time) : undefined
      const phase = noticedAt === undefined ? 1 : (time - noticedAt) / (motion.duration / 1000)
      if (react && phase > 0 && phase < 1) react(phase)
      else motion.fieldStride(pose)
    },
  }
}

export function islandActorModel(prop: FieldProp, kind: IslandActorPose['kind']) {
  const { mesh, animate, setWardrobe } =
    kind === 'resident'
      ? residentModel(prop)
      : kind === 'rival'
        ? rivalModel(prop)
        : creatureModel(prop, kind)
  let lastTime: number | undefined
  mesh.name = prop.name
  return {
    mesh,
    move(pose: IslandActorPose, time: number, view: { gap?: number; wardrobe?: WardrobeEdition }) {
      mesh.rotation.y =
        lastTime === undefined ? pose.yaw : easeHeading(mesh.rotation.y, pose.yaw, time - lastTime)
      lastTime = time
      setWardrobe?.(view.wardrobe ?? 1)
      animate(pose, time, view.gap)
    },
  }
}
