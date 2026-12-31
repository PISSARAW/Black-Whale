import { fromStore } from 'svelte/store'
import { bindNenLoadout } from '$lib/nen/loadout'
import { clearCheckpoint, readCheckpoint, saveCheckpoint } from '$lib/hunt/checkpoint'
import { modeShortcut, runModeCommand } from '$lib/components/game/modeKeyboard'
import { onDestroy, onMount } from 'svelte'
import { locale } from '$lib/i18n'
import { HUNT_DT, huntIsOver } from '$lib/hunt/loop'
import { type HuntAction } from '$lib/hunt/state'
import { HUNT_PAGE_KEYS } from '$lib/hunt/manualControls'
import { duelRyuKey } from '$lib/hunt/duel/controllerRyu'
import { STRIKE_THRESHOLD } from '$lib/hunt/duel/ryu'
import { ryuFromController } from '$lib/hunt/duel/controllerRyu'
import { isNenControlCode } from '$lib/nen/controls'
import type { NenTechniqueAction } from '@black-whale/nen-engine'
import { prefersReducedMotion } from '$lib/tour/comfort'
import { closeHuntAudio, playHuntCue, playHuntTick } from '$lib/hunt/audio'
import { safeFrameDebt } from '$lib/hunt/lifecycle'
import * as huntSession from '$lib/hunt/session'
import { completeCampaignRun, loadCampaign, saveCampaign } from '$lib/hunt/campaign'
import { createReplay, decodeReplay, writeLastReplay } from '$lib/hunt/replay'
import { identifySharedContract, decodeContract } from '$lib/hunt/contracts/share'
import { readLegacyCheckpoint } from '$lib/hunt/legacyCheckpoint'
import type { HuntSession } from './HuntSession.svelte'

export function createHuntPlay(session: HuntSession) {
  const localeStore = fromStore(locale)
  $effect(() => {
    if (session.game.duel && !session.duelSeat) {
      session.duelSeat = {
        at: [...session.game.player.position],
        heading: session.game.player.heading,
        eye: 1.7,
      }
    } else if (!session.game.duel && session.duelSeat) {
      session.duelSeat = null
    }
  })

  function onKeyDown(event: KeyboardEvent) {
    if (!session.briefed || session.finished) return
    const code = modeShortcut(event)
    if (code === '?')
      return runModeCommand(event, () =>
        session.manualOpen ? (session.manualOpen = false) : openManual(),
      )
    if (!code || session.manualOpen) return
    if (code === HUNT_PAGE_KEYS.divert)
      return runModeCommand(event, () => session.send({ type: 'DIVERT' }))
    if (code === 'KeyF') return runModeCommand(event, huntContext)
    if (['KeyL', 'KeyH'].includes(code)) return runModeCommand(event, useHuntHatsu)
    handleActionKey(event, code)
  }

  function handleActionKey(event: KeyboardEvent, code: string) {
    const setting = session.game.duel && duelRyuKey(code, session.game.duel.player.attack)
    if (setting) return runModeCommand(event, () => duel({ type: 'RYU', side: 'player', setting }))
    if (isNenControlCode(code)) return
    const handled = session.game.duel ? duelKey(code) : huntKey(code)
    if (handled) event.preventDefault()
  }

  function openManual() {
    session.manualOpen = true
    if (document.pointerLockElement) document.exitPointerLock()
  }

  function huntContext() {
    if (session.game.duel) return strike()
    if (session.canTake) session.send({ type: 'TAKE' })
    else if (session.canLay && session.game.hatsu.id === 'bungee-gum') session.send({ type: 'LAY' })
  }

  function useHuntHatsu() {
    if (session.game.duel) return
    if (session.game.hatsu.id === 'bungee-gum') {
      if (session.canLay) session.send({ type: 'LAY' })
    } else if (session.canUseHuntHatsu) session.send({ type: 'HATSU' })
  }

  function huntKey(code: string): boolean {
    if (code === HUNT_PAGE_KEYS.lay) session.send({ type: 'LAY' })
    else if (code === HUNT_PAGE_KEYS.take) session.send({ type: 'TAKE' })
    else return false
    return true
  }

  function duelKey(code: string): boolean {
    if (code === 'Space' || code === 'KeyJ') {
      strike()
      return true
    }
    if (code !== HUNT_PAGE_KEYS.take) return false
    session.send({ type: 'TAKE_IN_DUEL' })
    return true
  }

  function duel(action: Extract<HuntAction, { type: 'DUEL' }>['action']): boolean {
    session.send({ type: 'DUEL', action })
    return true
  }

  function strike(): boolean {
    const player = session.game.duel!.player
    if (player.attack < STRIKE_THRESHOLD || !session.capabilities.canUseTwoHands) {
      session.strikeNotice =
        localeStore.current === 'fr'
          ? 'Ko exige plus de Ryu vers l’attaque et l’usage des deux bras.'
          : 'Ko needs more Ryu in attack and the use of both arms.'
      return false
    }
    session.strikeNotice = ''
    return duel({ type: 'KO', side: 'player', zone: player.guard })
  }

  let frame = 0

  let owed = 0

  let last = 0

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = last === 0 ? 0 : (now - last) / 1000
    last = now

    owed = safeFrameDebt(owed, elapsed)

    if (
      !session.briefed ||
      session.jumpTo ||
      session.manualOpen ||
      session.unavailable ||
      !session.pose
    ) {
      owed = 0
      return
    }

    reportWalk()
    advanceHunt()
  }

  function advanceHunt() {
    while (owed >= HUNT_DT && !huntIsOver(session.game.outcome)) {
      owed -= HUNT_DT
      const beforeTick = session.game
      session.game = huntSession.advanceContract(session.game, {
        contract: session.activeContract,
        stage: session.contractStage,
        world: session.world,
      })
      if (session.game.outcome === 'reached' && session.advanceContractZone()) {
        playHuntCue('nen')
        break
      }
      playHuntTick(beforeTick, session.game)
      if (huntIsOver(session.game.outcome) && !session.campaignRecorded) recordCampaignRun()
    }
    if (!session.finished && session.game.clock - session.checkpointClock >= 2) persistRun()
  }

  function movementChanged({
    position,
    heading,
    spaceId,
    running,
  }: NonNullable<HuntSession['pose']>) {
    const player = session.game.player
    return (
      position[0] !== player.position[0] ||
      position[1] !== player.position[1] ||
      heading !== player.heading ||
      spaceId !== player.spaceId ||
      player.atRest !== !session.moving ||
      player.running !== (running && session.moving)
    )
  }

  function reportWalk() {
    if (!session.pose || session.game.duel || session.finished) return
    const { position, heading, spaceId, running } = session.pose
    if (!movementChanged(session.pose)) return
    session.send({
      type: 'WALKED',
      player: {
        position,
        heading,
        spaceId,
        atRest: !session.moving,
        running: running && session.moving,
      },
    })
  }

  $effect(() =>
    bindNenLoadout(
      session.briefed ? [] : session.availableHatsuProfiles.map(({ id }) => id),
      localeStore.current === 'fr'
        ? 'Choisissez une technique autorisée par le contrat avant la traque.'
        : 'Choose a technique allowed by the contract before the hunt.',
      (id) => {
        session.selectedHatsu = id
        session.game = session.freshGame()
      },
    ),
  )

  onMount(() => {
    session.calm = prefersReducedMotion()
    session.campaign = loadCampaign(localStorage)
    const sharedValue = new URLSearchParams(window.location.search).get('contract')
    const sharedContract = sharedValue ? decodeContract(sharedValue) : null
    session.importError = Boolean(sharedValue && !sharedContract)
    if (sharedContract) {
      session.customContract = identifySharedContract(sharedContract)
      session.selectContract(session.customContract.id)
    }
    session.checkpoint =
      readCheckpoint(sessionStorage, session.selectedContract) ??
      readLegacyCheckpoint(sessionStorage, session.activeContract)
    const storedReplay = localStorage.getItem(session.replayKey)
    session.lastReplay = storedReplay ? decodeReplay(storedReplay) : null
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', resetFrameClock)
    window.addEventListener('pagehide', leavingHunt)
    frame = requestAnimationFrame(tick)
    session.briefingReady = true
  })

  onDestroy(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('keydown', onKeyDown)
    document.removeEventListener('visibilitychange', resetFrameClock)
    window.removeEventListener('pagehide', leavingHunt)
    leavingHunt()
    cancelAnimationFrame(frame)
  })

  function resetFrameClock() {
    last = 0
    owed = 0
  }

  function leavingHunt() {
    persistRun()
    closeHuntAudio()
  }

  function persistRun() {
    if (!session.briefed || session.finished || !session.runId) return
    session.checkpointClock = session.game.clock
    saveCheckpoint(sessionStorage, {
      id: session.runId,
      contract: session.activeContract,
      stage: session.contractStage,
      seed: session.runSeed,
      game: session.game,
      replay: session.replay,
    })
  }

  function resume() {
    if (!session.checkpoint) return
    const saved = session.checkpoint
    session.resumedContract = saved.contract
    session.runId = saved.id
    session.runSeed = saved.seed
    session.contractStage = saved.stage
    session.selectedHatsu = saved.game.hatsu.id
    session.selectedHunter = saved.game.hunter.profileId
    session.selectedVow = saved.game.advancedNen.vow
    session.selectTerrain(saved.contract.terrainSequence[session.contractStage])
    session.game = saved.game
    session.replay = saved.replay
    session.placeScene()
    session.checkpointClock = session.game.clock
    session.briefed = true
    if (session.finished) recordCampaignRun()
    else persistRun()
  }

  function recordCampaignRun() {
    session.campaignRecorded = true
    if (session.selectedContract.startsWith('practice-')) {
      clearCheckpoint(sessionStorage)
      session.checkpoint = null
      return
    }
    session.campaign = completeCampaignRun(session.campaign, {
      id: session.runId || undefined,
      contractId: session.selectedContract,
      hatsu: session.game.hatsu.id,
      outcome: session.game.outcome,
      seconds: session.game.clock,
      wounds: session.game.advancedNen.wounds,
    })
    if (saveCampaign(localStorage, session.campaign)) clearCheckpoint(sessionStorage)
    session.checkpoint = null
    if (session.replay)
      writeLastReplay(localStorage, session.replayKey, {
        ...session.replay,
        duration: session.game.clock,
      })
  }

  function useStandardNen(action: NenTechniqueAction) {
    if (!session.game.duel) return explorationNenCommand(action)
    if (action.type === 'TEN' || action.type === 'ZETSU') {
      const on = action.type === 'ZETSU'
      if (on !== session.game.duel.player.zetsu) return duel({ type: 'ZETSU', on })
      return
    }
    return duelTechnique(action, session.game.duel.player.attack)
  }

  function duelTechnique(action: NenTechniqueAction, attack: number) {
    if (action.type === 'GYO' || action.type === 'IN' || action.type === 'KEN')
      return duel({ type: action.type, side: 'player', on: action.on })
    if (action.type === 'KO' && action.zone) return strike()
    if (action.type === 'RYU') {
      const setting = ryuFromController(action.distribution, attack)
      return duel({ type: 'RYU', side: 'player', setting })
    }
  }

  function explorationNenCommand(action: NenTechniqueAction) {
    if (action.type === 'TEN' || action.type === 'ZETSU') {
      if ((action.type === 'ZETSU') !== (session.game.player.nen === 'zetsu'))
        session.send({ type: 'ZETSU' })
      return
    }
    if (action.type === 'REN') session.send({ type: 'REN' })
    if (action.type === 'GYO') session.send({ type: 'GYO', on: action.on })
    if (action.type === 'EN' && action.radius !== null)
      session.send({ type: 'SWEEP', radius: action.radius })
    if (action.type === 'SHU' && action.objectId)
      session.send({ type: 'SHU', itemId: action.objectId, on: action.on })
  }
  function again() {
    session.resumedContract = null
    session.campaignRecorded = false
    session.runId = crypto.randomUUID()
    session.checkpointClock = -1
    if (session.replay) session.lastReplay = { ...session.replay, duration: session.game.clock }
    session.contractStage = 0
    session.runSeed = huntSession.seedForAttempt(
      session.activeContract.seed,
      session.campaign.contracts[session.selectedContract]?.attempts ?? 0,
    )
    session.selectTerrain(session.activeContract.terrainSequence[0])
    session.replay = newReplay()
    session.lastReplayMovementAt = -Infinity
    owed = 0
    last = 0
  }

  function begin() {
    session.resumedContract = null
    session.contractStage = 0
    session.runId = crypto.randomUUID()
    session.checkpointClock = -1
    session.checkpoint = null
    clearCheckpoint(sessionStorage)
    session.runSeed = huntSession.seedForAttempt(
      session.activeContract.seed,
      session.campaign.contracts[session.selectedContract]?.attempts ?? 0,
    )
    session.selectTerrain(session.activeContract.terrainSequence[0])
    session.replay = newReplay()
    session.lastReplayMovementAt = -Infinity
    session.briefed = true
    persistRun()
  }

  function newReplay() {
    return createReplay({
      schemaVersion: 3,
      contractId: session.selectedContract,
      seed: session.runSeed,
      terrain: session.selectedTerrain,
      hatsu: session.selectedHatsu,
      hunter: session.selectedHunter,
      actions: [],
    })
  }

  return {
    useStandardNen,
    huntContext,
    useHuntHatsu,
    openManual,
    duel,
    strike,
    again,
    begin,
    resume,
  }
}
export type HuntPlay = ReturnType<typeof createHuntPlay>
