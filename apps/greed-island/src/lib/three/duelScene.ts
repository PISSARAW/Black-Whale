import * as THREE from 'three'
import { duelCentre, type Duel } from '../duel'
import { offset } from '../placeLayout'
import type { IslandNen } from '../islandNen'
import { type FightPose, type makeAdventurer } from './adventurer'
import { clashAura } from './clashAura'
import { worldPoint } from './landscape'
import { guideSign } from './props'

type Actor = Awaited<ReturnType<typeof makeAdventurer>>
type DuelPose = ReturnType<Duel['pose']>

function enemyPose(view: DuelPose['view']): FightPose | undefined {
  if (view.phase === 'won') return 'fallen'
  if (view.phase !== 'active') return undefined
  if (view.stance === 'strike') return 'attack'
  if (view.stance === 'guard' || view.stance === 'windup') return 'guard'
}

function practiceGround(scene: THREE.Scene) {
  const marker = guideSign({
    label: 'DUEL · HANZO',
    arrow: '↗',
    width: 1.94,
    color: '#624052',
  })
  marker.position.copy(worldPoint(offset(duelCentre, -1.7, 0.9)))
  const shell = new THREE.MeshStandardMaterial({
    color: '#9e9276',
    roughness: 0.88,
  })
  const stones = new THREE.CylinderGeometry(0.18, 0.24, 0.14, 6)
  scene.add(marker)
  for (let index = 0; index < 17; index++) {
    const yaw = (index / 17) * Math.PI * 2
    const stone = new THREE.Mesh(stones, shell)
    stone.position.copy(
      worldPoint({
        x: duelCentre.x + Math.cos(yaw) * 3.1,
        y: duelCentre.y + Math.sin(yaw) * 4.65,
      }),
    )
    stone.position.y += 0.08
    scene.add(stone)
  }
}

function contact(scene: THREE.Scene, colour: string) {
  const material = new THREE.MeshBasicMaterial({
    color: colour,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const slash = new THREE.Group()
  for (const [index, angle] of [-0.62, 0.05, 0.66].entries()) {
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), material)
    mesh.scale.set(0.38, 2.4, 0.38)
    mesh.rotation.z = angle
    mesh.position.x = (index - 1) * 0.27
    slash.add(mesh)
  }
  scene.add(slash)
  return (position: THREE.Vector3, age: number, yaw: number) => {
    slash.visible = age >= 0 && age < 0.28
    slash.position.copy(position)
    slash.position.y += 1.12
    slash.rotation.y = yaw
    slash.scale.setScalar(0.55 + age * 3.2)
    material.opacity = 0.9 * (1 - age / 0.28)
  }
}

function drawPlayer(player: Actor, pose: DuelPose) {
  const { view, attack, time, playerHitAt } = pose
  if (view.phase === 'lost' && time - playerHitAt < 1) return player.pose('fallen', 0.95)
  if (view.guarding) return player.pose('guard')
  if (attack) {
    const age = time - attack.started
    const windup = {
      light: 0.14,
      heavy: 0.28,
      chain: 0.24,
      strike: 0.37,
      song: 0.42,
    }[attack.kind]
    return player.pose(age < windup ? 'guard' : 'attack', 0.86)
  }
  if (time - playerHitAt < 0.22) return player.pose('guard', 0.65)
  player.pose(undefined)
}

export function makeDuelScene(
  scene: THREE.Scene,
  models: { enemy: Actor; genthru: Actor; player: Actor },
) {
  const { enemy, genthru, player } = models
  const hanzoAura = clashAura(enemy.root, enemy.body, 'hanzo')
  const genthruAura = clashAura(genthru.root, genthru.body, 'genthru')
  const playerImpact = contact(scene, '#ffc8a7')
  const enemyImpact = contact(scene, '#fff0bd')
  scene.add(enemy.root, genthru.root)
  practiceGround(scene)
  let lastTime: number | undefined

  function enemyAuraFrame(view: DuelPose['view'], time: number, gyo: boolean) {
    const fallen = view.phase === 'won'
    const fighting = view.phase === 'active'
    return {
      time,
      mode: fallen ? ('zetsu' as const) : fighting ? ('ren' as const) : ('ten' as const),
      aura: view.opponentHealth,
      concealed: view.hiddenAura && !gyo,
      intent: view.stance === 'windup' ? 0.8 : 0.27,
    }
  }

  function drawEnemy(pose: DuelPose, gyo: boolean) {
    const { view, time, enemyYaw } = pose
    const bomber = view.opponent === 'Genthru'
    genthru.root.visible = bomber && (view.phase === 'active' || view.phase === 'won')
    const actor = bomber ? genthru : enemy
    const paintAura = bomber ? genthruAura : hanzoAura
    const target = worldPoint(pose.enemy)
    if (view.trapped) target.y -= 0.9
    const elapsed = lastTime === undefined ? 0 : time - lastTime
    const travel = actor.root.position.distanceTo(target)
    actor.root.position.copy(target)
    actor.root.rotation.y = enemyYaw
    actor.pose(view.trapped ? 'fallen' : enemyPose(view))
    actor.animate(time, elapsed && travel < 1 ? travel : 0, elapsed)
    paintAura(enemyAuraFrame(view, time, gyo))
    lastTime = time
    return actor
  }

  return (pose: DuelPose, nen: IslandNen) => {
    const actor = drawEnemy(pose, nen.technique.gyo)
    drawPlayer(player, pose)
    playerImpact(player.root.position, pose.time - pose.playerHitAt, player.root.rotation.y)
    enemyImpact(actor.root.position, pose.time - pose.enemyHitAt, pose.enemyYaw)
  }
}
