import { recordBout } from './recordBout'
import { fromStore } from 'svelte/store'
import { directionalGuard } from '$lib/arena/duel/timing'
import { needsPreparation } from '$lib/combat/hatsuRules'
import { hatsuFeedback } from '$lib/arena/hatsu/feedback'
import { enterArenaSound } from '$lib/arena/soundtrack'
import { playArenaHatsu, playArenaImpact, playArenaTechnique } from '$lib/arena/audio'
import { recordEvent } from '$lib/arena/progression'
import { arenaFightingMove } from '$lib/arena/fighting'
import { handleArenaKey } from '$lib/arena/keyboard'
import { applyArenaMatchRules, countArenaAction } from '$lib/arena/match'
import { STRIKE_RANGE } from '$lib/combat/resolve'
import { combatReducer } from '$lib/combat/reducer'
import { type BodyZone, type CombatAction, type CombatEvent } from '$lib/combat/types'
import { activeHatsu, hatsuPanelOpen } from '$lib/nen/hatsuState'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { acceptedCommand } from '$lib/arena/walkSync'
import { facing, isMovement, solidCentre } from '$lib/arena/sceneGeometry'
import { locale } from '$lib/i18n'
import { isNenControlCode } from '$lib/nen/controls'
import type { NenTechniqueAction } from '@black-whale/nen-engine'
import type { MoveAction } from '@black-whale/clash/types'
import { controlKeyLabel, type ControlCommand } from '$lib/fighting/fightInputBindings'
import { arenaMoveSlot } from '$lib/arena/moveSlot'
import {
  enCommand,
  shuCommand,
  standardNenCommand,
  type CommandAnimation,
} from '$lib/arena/nenCommands'
import { advanceArenaLesson } from '$lib/arena/training'
import { arenaJumpAction } from '$lib/arena/jump'
import { arenaRushStep, RUSH_DURATION, RUSH_STOP_DISTANCE } from '$lib/arena/rush'
import type { ArenaSession } from './ArenaSession.svelte'

export function createArenaControls(session: ArenaSession) {
  const localeStore = fromStore(locale)
  const activeHatsuStore = fromStore(activeHatsu)
  function toggleArenaPanel(panel: NonNullable<ArenaSession['arenaPanel']>) {
    releaseControls()
    session.arenaPanel = session.arenaPanel === panel ? null : panel
    window.setTimeout(() => document.exitPointerLock?.(), 0)
  }
  function menusOpen() {
    return session.manualOpen || session.briefingOpen || Boolean(session.arenaPanel)
  }

  function send(action: CombatAction): boolean {
    if (session.view.problem || menusOpen() || session.game.outcome !== 'playing') return false
    const previousGame = session.game
    const previous = session.game.lastEvent
    const reduced = combatReducer(session.game, action)
    if (!acceptedCommand(previousGame, reduced, action)) return false
    recordCommand(action)
    session.game = applyArenaMatchRules(reduced, session.replayMatch(), session.actionCounts)
    session.lesson = advanceArenaLesson({
      lesson: session.lesson,
      action,
      before: previousGame,
      after: session.game,
    })
    if (session.game.lastEvent !== previous && session.game.lastEvent)
      animateExchange(session.game.lastEvent)
    finishRun()
    return true
  }

  function recordCommand(action: CombatAction) {
    if (!session.started && action.type !== 'FACE') {
      session.started = true
      if (session.data.quickPlay) enterArenaSound()
    }
    if (action.type === 'PURSUE') cancelRush()
    if (action.type !== 'TICK') {
      session.actionCounts = countArenaAction(session.actionCounts, action)
      session.recorder.record(action)
    }
  }

  function command(action: CombatAction, animation: CommandAnimation): boolean {
    const before = session.game
    send(action)
    const feedback = hatsuFeedback(before, action, session.game)
    if (feedback) session.hatsuNote = { feedback, until: session.game.clock + 2 }
    const accepted = session.game.player !== before.player
    if (accepted) {
      animateCommand(animation)
      playArenaTechnique(action)
    }
    return accepted
  }

  function useStandardNen(action: NenTechniqueAction) {
    const nen = standardNenCommand(action, session.game.player)
    if (nen === 'extended') return session.extendedNen.use(action)
    return nen ? command(nen.action, nen.animation) : undefined
  }

  function setZone(zone: BodyZone) {
    if (session.arenaPanel === 'ryu') session.arenaPanel = null
    command({ type: 'RYU', side: 'player', guard: zone }, `zone-${zone}`)
  }

  function strike() {
    fightingMove('light')
  }

  function fightingMove(action: MoveAction) {
    if (action === 'light' && (session.rushTime > 0 || beginAttackApproach())) {
      session.rushAttack = true
      return
    }
    cancelRush()
    const slot = arenaMoveSlot({
      fighterId: session.fighterId,
      action,
      direction: session.heldDirection.current(),
      aimed: session.aimedZone,
      airborne: session.game.player.height > 0,
    })
    command(
      arenaFightingMove({
        side: 'player',
        fighterId: session.fighterId,
        slot,
        position: session.game.player.position,
        heading:
          session.opponentVisible && !session.camera.free
            ? facing(session.playerAt, session.opponentAt)
            : session.heading,
        targetObject: session.aimedSolidAt
          ? { id: session.aimedSolidAt.id, position: solidCentre(session.aimedSolidAt) }
          : undefined,
      }),
      'strike',
    )
  }

  function jump() {
    cancelRush()
    send(arenaJumpAction(session.heldDirection.vector(session.heading)))
  }

  function gatherKo() {
    const zone = session.aimedZone === 'legs' ? 'legs' : 'arms'
    command({ type: 'KO', side: 'player', zone }, 'ko')
  }

  function guard() {
    cancelRush()
    directionalGuard(session.game.player, session.heldDirection.vector(0), setZone)
    send({ type: 'GUARD', side: 'player' })
  }

  function feint() {
    send({ type: 'FEINT', side: 'player', zone: session.game.player.guard })
  }

  function evade(side: -1 | 1) {
    const vector: Vec2 = [Math.cos(session.heading) * side, -Math.sin(session.heading) * side]
    send({ type: 'EVADE', side: 'player', vector })
  }

  function spatialEvade() {
    cancelRush()
    send({
      type: 'EVADE',
      side: 'player',
      vector: session.heldDirection.vector(session.heading, 'back'),
    })
  }

  function cancelRush() {
    session.rushTime = 0
    session.rushAttack = false
  }

  function rush(): boolean {
    if (session.view.problem || menusOpen() || !session.rushAvailable || session.rushTime > 0)
      return false
    if (session.game.outcome !== 'playing' || session.game.hitstop > 0) return false
    if (!session.started && session.data.quickPlay) enterArenaSound()
    session.rushTime = RUSH_DURATION
    session.started = true
    return true
  }

  function beginAttackApproach(): boolean {
    return (
      !session.camera.free &&
      session.opponentVisible &&
      !session.aimedSolidAt &&
      session.opponentGap > STRIKE_RANGE &&
      session.opponentGap <= 6 &&
      rush()
    )
  }

  function advanceRush() {
    if (session.rushTime <= 0) return
    if (session.opponentGap <= RUSH_STOP_DISTANCE + 0.001) {
      const attack = session.rushAttack
      cancelRush()
      if (attack) strike()
      return
    }
    const next = arenaRushStep(session.game, session.DT)
    if (!next || !send({ type: 'SYNC_POSITION', side: 'player', position: next })) {
      cancelRush()
      return
    }
    session.rushTime = Math.max(0, session.rushTime - session.DT)
    if (session.rushTime === 0) cancelRush()
  }

  function togglePause() {
    session.arenaPanel = null
    session.manualOpen = !session.manualOpen
    document.exitPointerLock?.()
  }

  function castHatsu() {
    if (!session.hatsuEffect) return hatsuPanelOpen.set(true)
    if (session.carriedHatsu && needsPreparation(session.game, session.carriedHatsu.id)) {
      command({ type: 'PREPARE_HATSU', side: 'player', hatsuId: session.carriedHatsu.id }, 'hatsu')
      return
    }
    const accepted = command(
      {
        type: 'HATSU',
        side: 'player',
        effect: session.hatsuEffect,
        zone: session.aimedZone,
        hatsuId: session.carriedHatsu?.id,
        cost: session.hatsuDefinition?.cost,
        anchorId: session.aimedSolidAt?.id,
        targetAt: hatsuTarget(),
      },
      'hatsu',
    )
    if (!accepted) return
    session.hatsuAnimationSeq += 1
    playArenaHatsu(session.hatsuEffect, activeHatsuStore.current, null)
  }

  function hatsuTarget() {
    return session.carriedHatsu?.id === 'bungee-gum' && session.aimedSolidAt
      ? solidCentre(session.aimedSolidAt)
      : undefined
  }

  function toggleOn() {
    useStandardNen({
      type: 'ON',
      on: !session.playerNen.on,
      distribution: { hands: 0.45, torso: 0.35, feet: 0.2 },
    })
  }

  const directActions: Record<string, () => void> = {
    'direct:playerGuard': () => {
      session.clashGuardHeld = true
      if (session.clashAuraHeld) gatherKo()
      else guard()
    },
    'direct:playerAura': () => {
      session.clashAuraHeld = true
      if (session.clashGuardHeld) gatherKo()
      else useStandardNen({ type: 'REN' })
    },
    'direct:playerLight': () => fightingMove('light'),
    'direct:playerHeavy': () => fightingMove('heavy'),
    'direct:playerSpecial': () => fightingMove('special'),
    'direct:playerThrow': () => fightingMove('throw'),
    'direct:playerFinisher': () => fightingMove('finisher'),
    'direct:playerContext': castHatsu,
    'direct:playerOn': toggleOn,
    'direct:nen:playerLight': () => command(enCommand(session.game.player.en).action, 'en'),
    'direct:nen:playerHeavy': () => useStandardNen({ type: 'IN', on: !session.game.player.in }),
    'direct:nen:playerSpecial': () => {
      const shu = shuCommand(session.game.player.shuObjectId, session.aimedSolidAt?.id ?? null)
      if (shu) command(shu.action, shu.animation)
    },
    'direct:nen:playerFinisher': () =>
      useStandardNen({ type: 'GYO', on: !session.game.player.gyo }),
    'direct:nen:playerContext': () => useStandardNen({ type: 'KEN', on: !session.game.player.ken }),
    'direct:nen:playerAura': () => useStandardNen({ type: 'ZETSU' }),
    'direct:nen:playerKameo': () => setZone('head'),
    'direct:nen:playerProjectile': () => setZone('torso'),
    'direct:nen:playerThrow': () => setZone('arms'),
    'direct:nen:playerBurst': () => setZone('legs'),
  }

  function releaseCommand(control: string) {
    if (control === 'direct:playerAura') {
      session.clashAuraHeld = false
      useStandardNen({ type: 'TEN' })
    } else if (control === 'direct:playerGuard') session.clashGuardHeld = false
  }

  function activateCommand(control: string, event: KeyboardEvent) {
    if (menusOpen() || session.game.outcome !== 'playing' || event.repeat) return
    directActions[control]?.()
  }

  function useClashCommand(event: KeyboardEvent, active: boolean): boolean {
    const control = session.clashKeyboard.key(event, active, session.clashBindings)
    if (control === 'p') {
      if (active && !event.repeat && !session.briefingOpen) togglePause()
      return true
    }
    if (!control?.startsWith('direct:')) return false
    if (
      [
        'direct:playerLeft',
        'direct:playerRight',
        'direct:playerJump',
        'direct:playerDown',
      ].includes(control)
    )
      return false

    if (active) activateCommand(control, event)
    else releaseCommand(control)
    return true
  }

  function useArenaSpatialCommand(event: KeyboardEvent, active: boolean): boolean {
    if (!['KeyX', 'KeyR', 'KeyF'].includes(event.code)) return false
    if (!active || event.repeat) return true
    if (menusOpen() || session.game.outcome !== 'playing') return true
    if (event.code === 'KeyX') jump()
    else if (event.code === 'KeyR') spatialEvade()
    else rush()
    return true
  }

  function clashKey(command: ControlCommand): string {
    return controlKeyLabel(session.clashBindings[command], localeStore.current)
  }

  function recenter() {
    releaseControls()
    session.camera.free = false
    session.position = session.agreed = session.game.player.position
    session.jumpAt = session.position
    session.jumpHeading = facing(session.position, session.game.opponent.position)
    session.jumpPitch = 0
    session.jumpTo = session.terrain.pursuit ? session.playerSpaceId : session.terrain.id
    session.view.recover()
    session.last = session.owed = 0
    document.exitPointerLock?.()
  }

  function inSiteMenu(event: KeyboardEvent) {
    return (
      event.target instanceof Element && event.target.closest('dialog:modal, .spoiler-filter[open]')
    )
  }

  function onKeyDown(event: KeyboardEvent) {
    if (session.view.problem || inSiteMenu(event)) return
    if (event.key === 'Escape' && !menusOpen() && session.game.outcome === 'playing') {
      releaseControls()
      session.view.problem = 'pause'
      document.exitPointerLock?.()
      return
    }
    if (session.arenaPanel === 'camera') return
    session.heldDirection.down(event.code)
    session.moveDirection = session.heldDirection.current()
    if (useArenaSpatialCommand(event, true) || useClashCommand(event, true)) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    handleArenaKey(event, {
      blocked: () => session.manualOpen || session.briefingOpen || Boolean(session.arenaPanel),
      panelOpen: () => Boolean(session.arenaPanel),
      closePanel: () => (session.arenaPanel = null),
      toggleManual: () => {
        session.arenaPanel = null
        session.manualOpen = !session.manualOpen
      },
      start: () => (session.started = true),
      nenKey: isNenControlCode,
      movementKey: isMovement,
    })
  }

  function releaseControls() {
    session.heldDirection.clear()
    session.moveDirection = null
    session.clashKeyboard.clear()
    session.clashAuraHeld = false
    session.clashGuardHeld = false
    session.touchGuardHeld = false
  }

  function onKeyUp(event: KeyboardEvent | FocusEvent) {
    if ('code' in event) {
      session.heldDirection.up(event.code)
      if (inSiteMenu(event)) return releaseControls()
      if (useArenaSpatialCommand(event, false) || useClashCommand(event, false)) {
        event.preventDefault()
        event.stopPropagation()
      }
    } else {
      releaseControls()
    }
    session.moveDirection = session.heldDirection.current()
  }

  function animateExchange(event: CombatEvent) {
    session.stats = recordEvent(session.stats, event)
    playArenaImpact(event.impact, session.audibleOpponent)
  }

  function finishRun() {
    return recordBout(session, localeStore.current === 'fr')
  }

  function animateCommand(animation: CommandAnimation) {
    const sequence = ++session.commandAnimationSeq
    session.commandAnimation = animation
    window.clearTimeout(session.commandTimer)
    session.commandTimer = window.setTimeout(
      () => {
        if (sequence === session.commandAnimationSeq) session.commandAnimation = null
      },
      animation === 'ko' ? 850 : 620,
    )
  }

  return {
    toggleArenaPanel,
    clashKey,
    useStandardNen,
    strike,
    castHatsu,
    send,
    command,
    guard,
    toggleOn,
    recenter,
    rush,
    spatialEvade,
    fightingMove,
    jump,
    setZone,
    feint,
    evade,
    gatherKo,
    releaseControls,
    cancelRush,
    advanceRush,
    animateExchange,
    finishRun,
    onKeyDown,
    onKeyUp,
  }
}
export type ArenaControls = ReturnType<typeof createArenaControls>
