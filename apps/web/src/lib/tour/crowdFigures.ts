import type * as Three from 'three'
import { crowdVariant, passengerRig, type PassengerRig } from './crowdRig'
import { HUMAN_LOD_DISTANCE } from './humanFigure'
import { WALK_STRIDE_SECONDS, WALK_STRIDE_METRES } from './humanWalk'
import { PASSENGER_STRIDE_METRES, type Passenger } from './crowdFlow'

type Engine = typeof Three
type Actor = Three.SkinnedMesh<Three.BufferGeometry, Three.MeshBasicMaterial>

/** Only the pose matrices differ for two walkers wearing the same outfit. */
export class CrowdFigures {
  private readonly rigs = new Map<number, PassengerRig>()
  private readonly actors: Actor[] = []
  private readonly material: Three.MeshBasicMaterial
  private count = 0

  constructor(
    private THREE: Engine,
    private scene: Three.Scene,
    private limit: number,
  ) {
    this.material = new THREE.MeshBasicMaterial({ vertexColors: true })
  }
  clear() {
    this.count = 0
    for (const actor of this.actors) actor.visible = false
  }
  private rig(seed: number) {
    const index = crowdVariant(seed)
    let rig = this.rigs.get(index)
    if (!rig) {
      rig = passengerRig(this.THREE, index)
      this.rigs.set(index, rig)
    }
    return rig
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
  draw(person: Passenger, calm: boolean, brace = false) {
    if (this.count >= this.limit) return
    const rig = this.rig(person.seed)
    const close = person.distance <= HUMAN_LOD_DISTANCE
    const body = close ? rig.near : rig.far
    const actor = this.slot(body)
    const time = calm
      ? 0
      : (person.stride * PASSENGER_STRIDE_METRES * WALK_STRIDE_SECONDS) /
        (2 * Math.PI * WALK_STRIDE_METRES)
    if (close) {
      rig.model.animate(time, brace ? 'brace' : calm ? 'idle' : 'walk')
      rig.model.root.updateMatrixWorld(true)
    }
    for (let i = 0; i < body.parts.length; i++) {
      actor.skeleton.bones[i].matrixWorld.copy(body.parts[i].matrixWorld)
    }
    actor.position.set(person.at[0], person.floor, person.at[1])
    actor.rotation.y = person.heading
    actor.scale.setScalar(0.96 + ((person.seed >>> 12) % 9) / 100)
    actor.visible = true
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
