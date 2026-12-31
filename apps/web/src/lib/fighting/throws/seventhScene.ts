import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { comboMasterMonitoring } from '@black-whale/clash/comboMasterAvailability'
import { secretWindowVisibleTo } from '@black-whale/clash/secretWindow'
import { voluntaryNenAvailable } from '@black-whale/clash/nenAccess'
import { chainAbilitySealed } from '@black-whale/clash/kurapika'
import { entitiesFor } from '@black-whale/clash/preparationWorld'
import { moonlightPartiesVisible } from '@black-whale/clash/moonlightParties'
import type { EffectSceneOptions } from '@black-whale/clash/fighterEffectScene'
import type { ThrowCinematicFrame } from '@black-whale/clash/throwCinematic'
import type { FightSide, FightState } from '@black-whale/clash/types'

/** Witness existing preparation; never summon, sign, reveal or move an ability for a throw. */
export function createThrowSeventhScene(options: EffectSceneOptions) {
  const markers = ['analyst', 'aviary', 'agreement', 'spy'].map((effect) => {
    const marker = new options.THREE.Object3D()
    marker.name = `throw-signature:${effect}`
    options.scene.add(marker)
    return marker
  })
  const hide = () =>
    markers.forEach((marker) => {
      marker.visible = false
    })
  hide()
  return {
    hide,
    sync(state: FightState, frame: ThrowCinematicFrame) {
      const props = [
        existingConsole(options, state, frame),
        controlledBird(options, state, frame),
        actualAgreement(options, state, frame),
        privateOwl(options, state, frame),
      ]
      props.forEach((prop, index) => {
        if (!prop || !visible(prop)) return
        markers[index].visible = true
        prop.getWorldPosition(markers[index].position)
      })
    },
    dispose() {
      markers.forEach((marker) => marker.removeFromParent())
    },
  }
}
function visible(node: import('three').Object3D): boolean {
  return node.visible && (!node.parent || visible(node.parent))
}
function existingConsole(
  options: EffectSceneOptions,
  state: FightState,
  frame: ThrowCinematicFrame,
) {
  if (!frame.performance?.startsWith('furykov')) return
  if (
    frame.attacker !== (options.viewer?.() ?? 'player') ||
    !comboMasterMonitoring(state[frame.attacker])
  )
    return
  return consoleAtHand(options, frame)
}
function controlledBird(
  options: EffectSceneOptions,
  state: FightState,
  frame: ThrowCinematicFrame,
) {
  if (!frame.performance?.startsWith('cluck')) return
  const actor = state[frame.attacker]
  if (!voluntaryNenAvailable(actor) || chainAbilitySealed(actor, 'cluck:birdManipulation')) return
  const bird = entitiesFor(state, frame.attacker, 'bird').find(
    (entry) =>
      entry.controller?.side === frame.attacker &&
      entry.controller.source === 'cluck' &&
      Math.abs(entry.x - actor.x) < 15,
  )
  return bird ? options.scene.getObjectByName(`prepared:${bird.id}`) : undefined
}
function actualAgreement(
  options: EffectSceneOptions,
  state: FightState,
  frame: ThrowCinematicFrame,
) {
  if (!frame.performance?.startsWith('longhi')) return
  const moonlight = state.moonlight
  if (!moonlight) return
  const agreement = moonlight.offer ?? moonlight.active
  if (
    !agreement ||
    agreement.issuer !== frame.attacker ||
    !moonlightPartiesVisible(state, agreement)
  )
    return
  return options.scene.getObjectByName(
    `moonlight-contract:${moonlight.active ? 'signed' : 'offer'}`,
  )
}
function privateOwl(options: EffectSceneOptions, state: FightState, frame: ThrowCinematicFrame) {
  if (!frame.performance?.startsWith('musse')) return
  const { attacker } = frame
  const viewer = options.viewer?.() ?? 'player'
  if (state[attacker].secretWindowListening)
    return viewer === attacker ? listeningOwl(options, state, attacker) : undefined
  if (!secretWindowVisibleTo(state, attacker, viewer)) return
  const feed = state[attacker].secretWindow!
  const side = feed.mode === 'listening' ? attacker : feed.target
  return owlOnBody(options, side, `secret-window-${attacker}`)
}

function listeningOwl(options: EffectSceneOptions, state: FightState, side: FightSide) {
  const member = state.teamMatch?.seats[side].active ?? 0
  return owlOnBody(options, side, `secret-window-listening-${side}-${member}`)
}

function consoleAtHand(options: EffectSceneOptions, frame: ThrowCinematicFrame) {
  const console = options.scene.getObjectByName(`combo-master:${frame.attacker}`)
  const hand = options.figureOf?.(frame.attacker)?.getObjectByName('hand-left')
  if (!console || !hand) return
  hand.getWorldPosition(console.position)
  // Keep the real monitor beside the shoulder so it does not cover the gripping hands.
  console.position.x -= frame.facing * 0.42
  console.position.y -= 0.08
  console.position.z += 0.15
  console.rotation.y += frame.facing * 0.35
  return console
}
function owlOnBody(options: EffectSceneOptions, side: FightSide, name: string) {
  const figure = options.figureOf?.(side)
  const human = figure && humanAnimationRig(figure)
  const owl = options.scene.getObjectByName(name)
  if (!owl || !human) return
  human.head.getWorldPosition(owl.position)
  owl.position.x -= 0.2
  owl.position.y -= 0.18
  owl.position.z += 0.25
  return owl
}
