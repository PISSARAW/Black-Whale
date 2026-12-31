import type { WardrobeEdition } from '../expeditionWardrobe'
import * as THREE from 'three'
import type { CyclopsRecoil } from '../remotePunch'
import { poseCyclopsRecoil } from './remotePunchView'
import {
  day,
  gameTime,
  activeCondition,
  type FieldProp,
  type FieldState,
} from '../cards/effects/state'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import { distance, type Point } from '../terrain'
import { appearanceParts } from './materialAvatar'
import { wearableModels } from './materialEquipment'
import { makeCardModel, part } from './cardModels'
import { createCreatureModel } from '../bestiary/models'
import { fieldCreatures, type CreatureCue, type CreatureId } from '../bestiary/creatures'
import { createCreatureMotion } from '../bestiary/motion'
import { islandActorModel } from './islandActorModels'
import type { IslandActorPose } from './islandActors'

type ArtifactModel = {
  mesh: THREE.Group
  signature: string
  movement: THREE.Object3D[]
  react?: (time: number, near: boolean) => void
  move?: ReturnType<typeof islandActorModel>['move']
}

function wildReaction(
  model: THREE.Group,
  id: CreatureId,
  cue: Pick<CreatureCue, 'motion' | 'action'>,
) {
  const { idle, react, duration } = createCreatureMotion(model, id)
  const play = react(cue)
  let approach: number | undefined
  return (time: number, near: boolean) => {
    if (!near) {
      approach = undefined
      idle(time)
    } else {
      approach ??= time
      const progress = (time - approach) / (duration / 1000)
      if (progress < 1) play(progress)
      else idle(time)
    }
  }
}

type ArtifactAppearance = Pick<ArtifactModel, 'mesh' | 'react' | 'move'> & { animateParts: boolean }

const concealedCreatureParts: Partial<Record<string, string>> = {
  'rat-armure': 'rat',
  'rat-cachette': 'decoy',
}

function horseBubbles(prop: FieldProp) {
  const mesh = new THREE.Group()
  mesh.name = prop.name
  const color = prop.source === 'horse-white' ? 0xf6fdff : 0xec493e
  for (let index = 0; index < 5; index++) {
    const bubble = part(mesh, new THREE.SphereGeometry(0.19, 16, 10), {
      color,
      at: [(index - 2) * 0.39, 0.28 + (index % 2) * 0.19, 0],
      glow: true,
    })
    bubble.material.transparent = true
    bubble.material.opacity = 0.62
    bubble.material.depthWrite = false
    bubble.name = 'bubble'
  }
  return mesh
}

function artifactAppearance(
  prop: FieldProp,
  actor: IslandActorPose | undefined,
): ArtifactAppearance {
  if (actor) return { ...islandActorModel(prop, actor.kind), animateParts: false }
  if (prop.source === 'horse-white' || prop.source === 'horse-red')
    return { mesh: horseBubbles(prop), animateParts: true }
  const creature = prop.wild && prop.id ? fieldCreatures[prop.id] : undefined
  if (!creature) return { mesh: makeCardModel(prop), animateParts: true }

  const mesh = new THREE.Group()
  mesh.name = prop.name
  const body = createCreatureModel(creature.id)
  const hidden = concealedCreatureParts[prop.source ?? '']
  const concealed = hidden && body.getObjectByName(hidden)
  if (concealed) concealed.visible = false
  mesh.add(body)
  return { mesh, react: wildReaction(body, creature.id, creature), animateParts: false }
}

const animateModel: Record<
  string,
  (model: THREE.Object3D, time: number, facing?: THREE.Camera) => void
> = {
  card(model, time) {
    model.rotation.y = time * 1.15
    model.position.y = 0.85 + Math.sin(time * 2.4) * 0.13
  },
  gem(model, time) {
    model.rotation.y = time * 1.5
  },
  bounce(model, time) {
    model.position.y = 0.42 + Math.abs(Math.sin(time * 3.6)) * 0.61
  },
  bubble(model, time) {
    model.scale.setScalar(0.78 + Math.sin(time * 4 + model.position.y * 6) * 0.25)
  },
  fish(model, time) {
    model.rotation.y = Math.sin(time * 2 + model.position.x * 5) * 0.8
  },
  ripple(model, time) {
    model.scale.setScalar(1 + Math.sin(time * 3) * 0.11)
  },
  inscription(model, _, facing) {
    if (facing) model.quaternion.copy(facing.quaternion)
  },
  'flutter-left': (model, time) => {
    model.rotation.y = Math.sin(time * 16) * 0.95
  },
  'flutter-right': (model, time) => {
    model.rotation.y = -Math.sin(time * 16) * 0.95
  },
  'worker-insect': (model, time) => {
    model.rotation.y += Math.sin(time * 9 + model.position.x * 17) * 0.09
  },
  'egg-warmth': (model, time) => {
    model.rotation.z = Math.sin(time * 5) * 0.055
  },
  spring(model, time) {
    model.scale.y = 0.45 + Math.sin(time * 8) * 0.22
  },
}

export function fieldProps(scene: THREE.Scene, readWardrobe?: () => WardrobeEdition) {
  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const cache = new Map<number, ArtifactModel>()
  const layer = new THREE.Group()
  const marker = part(layer, new THREE.TorusGeometry(0.54, 0.024, 6, 32), {
    color: 0xf9dda2,
    at: [0, 0, 0],
    glow: true,
  })
  marker.rotation.x = Math.PI / 2
  scene.add(layer)

  type Frame = {
    position: (point: Point, height?: number) => THREE.Vector3
    time: number
    nearby?: FieldProp
    camera?: THREE.Camera
    xray?: boolean
    actors?: ReadonlyMap<number, IslandActorPose>
    recoil?: CyclopsRecoil
  }

  function tie(prop: FieldProp, position: Frame['position'], group: THREE.Group) {
    if (!prop.link) return
    const a = position(prop.link[0]).sub(group.position)
    const b = position(prop.link[1]).sub(group.position)
    a.y += 0.32
    b.y += 0.32
    const between = a.clone().lerp(b, 0.5)
    between.y -= Math.min(0.35, a.distanceTo(b) * 0.09)
    const curve = new THREE.QuadraticBezierCurve3(a, between, b)
    const colors: Record<string, number> = {
      'rat-armure': 0x9fe5ca,
      'rivaux:duel': 0xe9a375,
      'rivaux:trade': 0x9ad8ef,
    }
    const color = colors[prop.source ?? '']
    part(group, new THREE.TubeGeometry(curve, 18, 0.028, 6), {
      color: color ?? 0xc49b64,
      at: [0, 0, 0],
      glow: Boolean(color),
    })
  }

  function modelParts(mesh: THREE.Group, prop: FieldProp, animateParts: boolean) {
    const movement: THREE.Object3D[] = []
    const xray = prop.id && !prop.actor && !prop.wild
    mesh.traverse((object) => {
      if (
        xray &&
        object instanceof THREE.Mesh &&
        object.material instanceof THREE.MeshStandardMaterial
      )
        xrayMaterials.add(object.material)
      if (
        object.name === 'inscription' ||
        (animateParts && Object.hasOwn(animateModel, object.name))
      )
        movement.push(object)
    })
    return movement
  }

  function create(prop: FieldProp, frame: Frame, signature: string) {
    const actor = frame.actors?.get(prop.key)
    const { mesh, react, move, animateParts } = artifactAppearance(prop, actor)
    mesh.position.copy(frame.position(prop.point, prop.placement?.height))
    mesh.userData.passiveActor = actor?.kind === 'wolfPack'
    tie(prop, frame.position, mesh)
    const movement = modelParts(mesh, prop, animateParts)
    layer.add(mesh)
    const model = { mesh, signature, movement, react, move }
    cache.set(prop.key, model)
    return model
  }

  function remove(key: number, mesh: THREE.Group) {
    layer.remove(mesh)
    mesh.traverse((object) => {
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial)
        xrayMaterials.delete(object.material)
    })
    disposeMeshes(mesh)
    cache.delete(key)
  }

  function updateModel(prop: FieldProp, frame: Frame) {
    const signature = JSON.stringify([
      prop.form,
      frame.actors?.get(prop.key)?.kind,
      prop.id,
      prop.name,
      prop.broken,
      prop.source,
      prop.display,
      prop.wild,
      prop.inscription,
      prop.link,
    ])
    const entry = cache.get(prop.key)
    if (!entry) return create(prop, frame, signature)
    if (signature === entry.signature) return entry
    remove(prop.key, entry.mesh)
    return create(prop, frame, signature)
  }

  function locate(prop: FieldProp, frame: Frame, at: number) {
    const position = frame.position(prop.point, prop.placement?.height)
    if (!prop.motion) return position
    const progress = THREE.MathUtils.clamp((at - prop.motion.at) / prop.motion.duration, 0, 1)
    if (progress === 1) return position
    position.lerp(frame.position(prop.motion.from), 1 - progress)
    position.y += prop.motion.fall
      ? prop.motion.height * (1 - progress ** 2)
      : prop.motion.height * Math.sin(progress * Math.PI)
    return position
  }

  const xrayMaterials = new Set<THREE.MeshStandardMaterial>()

  function renderXray(enabled: boolean) {
    for (const material of xrayMaterials) {
      material.depthTest = !enabled
      material.wireframe = enabled
      material.emissive.setHex(enabled ? 0x3e95a9 : 0x000000)
    }
  }

  function animateProp(prop: FieldProp, entry: ArtifactModel, frame: Frame) {
    for (const object of entry.movement)
      animateModel[object.name]?.(object, frame.time, frame.camera)
    const actor = frame.actors?.get(prop.key)
    if (actor)
      entry.move?.(actor, frame.time, {
        gap: frame.camera?.position.distanceTo(entry.mesh.position),
        wardrobe: readWardrobe?.(),
      })
  }

  function drawProp(prop: FieldProp, frame: Frame, at: number) {
    const entry = updateModel(prop, frame)
    entry.mesh.position.copy(locate(prop, frame, at))
    entry.mesh.scale.setScalar(prop.link ? 1 : prop.size)
    animateProp(prop, entry, frame)
    entry.react?.(frame.time, frame.nearby?.key === prop.key)
    if (prop.wild && prop.id === '527')
      poseCyclopsRecoil(entry.mesh, frame.recoil?.key === prop.key ? frame.recoil : undefined)
  }

  function draw(props: FieldProp[], frame: Frame) {
    const { nearby, position, time, xray } = frame
    const active = new Set(props.map(({ key }) => key))
    for (const [key, { mesh }] of cache) if (!active.has(key)) remove(key, mesh)
    const at = Date.now()
    for (const prop of props) drawProp(prop, frame, at)
    renderXray(Boolean(xray))
    marker.visible = Boolean(nearby)
    if (nearby) {
      marker.position.copy(position(nearby.point, nearby.placement?.height)).y += 0.085
      marker.scale.setScalar(1 + Math.min(2, nearby.size) * 0.42 + Math.sin(time * 5) * 0.09)
    }
  }

  function pick(canvas: HTMLCanvasElement, camera: THREE.Camera, { x, y }: Point) {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    pointer.set(((x - rect.left) / rect.width) * 2 - 1, 1 - ((y - rect.top) / rect.height) * 2)
    ray.setFromCamera(pointer, camera)
    const result = ray.intersectObjects(
      [...cache.values()].filter(({ mesh }) => !mesh.userData.passiveActor).map(({ mesh }) => mesh),
      true,
    )[0]
    if (!result) return
    for (const [key, { mesh }] of cache) {
      let parent: THREE.Object3D | null = result.object
      while (parent && parent !== layer) {
        if (parent === mesh) return key
        parent = parent.parent
      }
    }
  }

  return { draw, pick }
}

export function effectMotion(field: FieldState, indoors = false) {
  const time = gameTime(field, Date.now())
  const vehicle = activeCondition(field, 'conduite', time)
  const vigor = Boolean(activeCondition(field, 'vigueur', time))
  const spirit = Boolean(activeCondition(field, 'astral', time) || field.fields.forme === 'Fantôme')
  const levitating = !indoors && Boolean(activeCondition(field, 'levitation', time))
  const speed = vehicle ? (field.fields['talent:pilotage'] ? 2.2 : 1.7) : groundSpeed(field, vigor)
  return {
    speed: field.fields.santé === 'K.-O.' ? 0 : speed,
    altitude: levitating ? 1.4 : Number(spirit) * 0.3,
    lamp: Boolean(activeCondition(field, 'lampe', time)),
    scale: THREE.MathUtils.clamp(Number(field.fields.height ?? 165) / 165, 0.55, 1.9),
    spirit,
    vigor,
    vehicle: vehicle?.value,
    ...appearanceState(field, time),
  }
}

function appearanceState(field: FieldState, time: number) {
  return {
    breadth:
      THREE.MathUtils.clamp(Number(field.fields.weight ?? 60) / 60, 0.68, 1.4) +
      (field.fields.musculature ? 0.12 : 0),
    hair: Math.min(7, Number(field.fields.hair ?? 0)),
    handHair: Boolean(field.fields.mains),
    mask: activeCondition(field, 'masque', time),
    disguised: Boolean(
      activeCondition(field, 'identité', time) || activeCondition(field, 'sexe', time),
    ),
    changedFace: Boolean(field.fields.visage),
    voice: Boolean(activeCondition(field, 'voix', time)),
    style: field.fields.style,
    heavyStone: field.jobs.find((job) => job.event === 'grossesse' && job.due - time > 7 * day)
      ?.value,
    badge: Boolean(field.fields.badge),
  }
}

function groundSpeed(field: FieldState, vigor: boolean) {
  return field.fields['talent:athlétisme'] || vigor ? 1.22 : 1
}

export function fieldAvatar(root: THREE.Object3D) {
  const group = new THREE.Group()
  root.add(group)
  const necklace = part(group, new THREE.TorusGeometry(0.135, 0.014, 5, 18), {
    color: 0xebbf67,
    at: [0, 1.37, 0.109],
  })
  necklace.scale.y = 1.25
  const amulet = part(group, new THREE.OctahedronGeometry(0.045), {
    color: 0x59d0eb,
    at: [0, 1.2, 0.109],
    glow: true,
  })
  const spirit = part(group, new THREE.TorusGeometry(0.61, 0.024, 6, 28), {
    color: 0xa1e6fa,
    at: [0, 0.21, 0],
    glow: true,
  })
  spirit.rotation.x = Math.PI / 2
  const dress = wearableModels(group)
  const appearance = appearanceParts(group)
  const vehicles = ['Automobile', 'Motocyclette', 'Petit bateau'].map((name) => {
    const model = makeCardModel({ key: -1, form: 'vehicle', name, size: 1, point: { x: 0, y: 0 } })
    model.position.set(0, -0.24, 0.04)
    model.scale.set(1.3, 0.9, 1.6)
    group.add(model)
    return { name, model }
  })
  const boundary = part(group, new THREE.TorusGeometry(20, 0.045, 5, 96), {
    color: 0x9bd5df,
    at: [0, 0.12, 0],
    glow: true,
  })
  boundary.rotation.x = Math.PI / 2
  boundary.material.transparent = true
  boundary.material.opacity = 0.52
  return (motion: ReturnType<typeof effectMotion>, equipped: string[], time: number) => {
    necklace.visible = amulet.visible = equipped.includes('084')
    dress(equipped)
    boundary.visible = equipped.includes('087')
    boundary.scale.setScalar(1 / (motion.scale * motion.breadth))
    spirit.visible = motion.spirit || motion.vigor
    spirit.material.color.setHex(motion.vigor ? 0xffd767 : 0x85e2ff)
    spirit.position.y = 0.28 + Math.sin(time * 3.5) * 0.11
    appearance(motion, time)
    for (const { name, model } of vehicles) model.visible = motion.vehicle === name
  }
}

const solid = new Set(['rock', 'building', 'hideout', 'tree', 'stone'])
export function propRouteClearance(props: FieldProp[]) {
  const obstacles = props.filter(({ form }) => solid.has(form))
  if (!obstacles.length) return undefined
  return (from: Point, next: Point) => canApproachProp(obstacles, { from, next })
}

export function canApproachProp(
  props: FieldProp[],
  { from, next }: { from: Point; next: Point },
  gapBetween = distance,
) {
  return !props.some((prop) => {
    if (!solid.has(prop.form)) return false
    const radius = Math.max(0.35, prop.size * 0.6)
    const gap = gapBetween(prop.point, next)
    return gap < radius && gap < gapBetween(prop.point, from)
  })
}
