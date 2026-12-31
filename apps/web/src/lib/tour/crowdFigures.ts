import { socialMotion } from './passengerLife'
import type * as Three from 'three'
import { crowdVariant, passengerRig, type PassengerRig } from './crowdRig'
import { HUMAN_LOD_DISTANCE } from '@black-whale/scene-kit/tour/humanFigure'
import { WALK_STRIDE_SECONDS, WALK_STRIDE_METRES } from '@black-whale/scene-kit/tour/humanWalk'
import { PASSENGER_STRIDE_METRES, type Passenger } from './crowdFlow'

type Engine = typeof Three
type Actor = Three.SkinnedMesh<Three.BufferGeometry, Three.MeshBasicMaterial>

function walkTime(stride: number, calm: boolean) {
  return calm
    ? 0
    : (stride * PASSENGER_STRIDE_METRES * WALK_STRIDE_SECONDS) / (2 * Math.PI * WALK_STRIDE_METRES)
}

/** Only the pose matrices differ for two walkers wearing the same outfit. */
export class CrowdFigures {
  private readonly rigs = new Map<number, PassengerRig>()
  private readonly actors: Actor[] = []
  private readonly material: Three.MeshBasicMaterial
  private count = 0
  private readonly poses = new WeakMap<
    Actor,
    { seed: number; stride: number; brace: boolean; calm: boolean; geometry: Three.BufferGeometry }
  >()
  private prepared = false

  constructor(
    private THREE: Engine,
    private scene: Three.Scene,
    private limit: number,
  ) {
    this.material = new THREE.MeshBasicMaterial({ vertexColors: true })
  }
  clear() {
    this.prepared = false
    this.count = 0
    for (const actor of this.actors) actor.visible = false
  }
  private rig(seed: number) {
    const index = crowdVariant(seed)
    let rig = this.rigs.get(index)
    if (!rig) {
      if (this.prepared) return
      this.prepared = true
      rig = passengerRig(this.THREE, index)
      this.rigs.set(index, rig)
    }
    return rig
  }

  ready(people: Passenger[]) {
    return people.filter((person) => Boolean(this.rig(person.seed)))
  }

  private slot(body: PassengerRig['near']) {
    const T = this.THREE
    let actor = this.actors[this.count]
    if (!actor) {
      actor = new T.SkinnedMesh(body.geometry, this.material)
      actor.name = 'free-life-passenger'
      actor.bindMode = T.DetachedBindMode
      actor.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.6)
      this.scene.add(actor)
      this.actors.push(actor)
    }
    actor.geometry = body.geometry
    if (!actor.skeleton || actor.skeleton.bones.length < body.parts.length) {
      actor.skeleton?.dispose()
      const bones = Array.from(
        { length: Math.max(4, 2 ** Math.ceil(Math.log2(body.parts.length))) },
        () => new T.Bone(),
      )
      actor.bind(new T.Skeleton(bones), new T.Matrix4())
    }
    this.count++
    return actor
  }
  private pose(rig: PassengerRig, person: Passenger, flags: { brace: boolean; calm: boolean }) {
    const time = walkTime(person.stride, flags.calm)
    if (person.stop && !flags.calm && !flags.brace)
      rig.model.animate(time, 'idle', { motion: socialMotion(person.stop) })
    else rig.model.animate(time, flags.brace ? 'brace' : flags.calm ? 'idle' : 'walk')
    rig.model.root.updateMatrixWorld(true)
  }
  private needsPose(actor: Actor, person: Passenger, flags: { calm: boolean; brace: boolean }) {
    const previous = this.poses.get(actor)
    const stride = person.stride
    if (
      previous?.seed === person.seed &&
      previous.geometry === actor.geometry &&
      previous.brace === flags.brace &&
      previous.calm === flags.calm
    ) {
      if (flags.calm || person.distance > HUMAN_LOD_DISTANCE) return false
      if (person.distance > 9 && Math.abs(stride - previous.stride) < 0.2) return false
    }
    this.poses.set(actor, { seed: person.seed, stride, geometry: actor.geometry, ...flags })
    return true
  }
  draw(person: Passenger, calm: boolean, brace = false) {
    if (this.count >= this.limit) return false
    const rig = this.rig(person.seed)
    if (!rig) return false
    const close = person.distance <= HUMAN_LOD_DISTANCE
    const body = close ? rig.near : rig.far
    const actor = this.slot(body)
    actor.position.set(person.at[0], person.floor, person.at[1])
    actor.rotation.y = person.heading
    actor.scale.setScalar(0.96 + ((person.seed >>> 12) % 9) / 100)
    actor.visible = true
    if (person.stop && !calm) this.poses.delete(actor)
    else if (!this.needsPose(actor, person, { calm, brace })) return true
    if (close) this.pose(rig, person, { calm, brace })
    for (let i = 0; i < body.parts.length; i++) {
      actor.skeleton.bones[i].matrixWorld.copy(body.parts[i].matrixWorld)
    }
    return true
  }

  dispose() {
    for (const actor of this.actors) {
      this.scene.remove(actor)
      actor.skeleton.dispose()
    }
    this.actors.length = 0
    for (const rig of this.rigs.values()) rig.dispose()
    this.rigs.clear()
    this.material.dispose()
  }
}
